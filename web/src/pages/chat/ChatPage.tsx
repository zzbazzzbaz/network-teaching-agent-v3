import { useQuery } from '@tanstack/react-query';
import { Button, Segmented } from 'antd';
import {
  BookOpen,
  Brain,
  ExternalLink,
  ImagePlus,
  ListChecks,
  MessageCircle,
  PenLine,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { ApiError } from '@/api/client';
import { createSession, getSession } from '@/api/sessions';
import type { AgentKind } from '@/api/types';
import { ErrorState, PageLoading, StatePage } from '@/components/common';
import { ChatActionsProvider } from '@/features/chat/chat-actions';
import { ChatComposer } from '@/features/chat/ChatComposer';
import { ComposerCard } from '@/features/chat/ComposerCard';
import { MessageList } from '@/features/chat/MessageList';
import { setOutbox, takeOutbox } from '@/features/chat/outbox';
import { useChatSession } from '@/features/chat/use-chat-session';
import { KnowledgePicker } from '@/features/knowledge';
import { AttachmentThumbs } from '@/features/upload/AttachmentThumbs';
import { selectFiles } from '@/features/upload/file-rules';
import { useUploads } from '@/features/upload/use-uploads';
import { useAuthStore } from '@/stores/auth-store';
import { useChatStore } from '@/stores/chat-store';

type StudyMode = Extract<AgentKind, 'teach_agent' | 'exam_agent'>;

const STUDY_MODES = [
  { label: '课程学习', value: 'teach_agent' },
  { label: '升学备考', value: 'exam_agent' },
] satisfies { label: string; value: StudyMode }[];

const MAX_PROMPT_LENGTH = 20000;

const MODE_PARAM_MAP: Record<string, StudyMode> = {
  course: 'teach_agent',
  exam: 'exam_agent',
};

interface Prefill {
  key: string;
  mode: StudyMode | null;
  prompt: string;
}

function readPrefill(params: URLSearchParams): Prefill {
  const rawMode = params.get('mode');
  const rawPrompt = params.get('prompt');
  const mode = rawMode ? (MODE_PARAM_MAP[rawMode] ?? null) : null;
  const prompt = rawPrompt ? rawPrompt.slice(0, MAX_PROMPT_LENGTH) : '';
  const key = rawMode || rawPrompt ? `${rawMode ?? ''}\u0000${rawPrompt ?? ''}` : '';
  return { key, mode, prompt };
}

export function ChatPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const initialPrefill = readPrefill(searchParams);
  const [draft, setDraft] = useState(initialPrefill.prompt);
  const [stickSignal, setStickSignal] = useState(0);
  const [knowledgeIds, setKnowledgeIds] = useState<string[] | null>(null);
  const [mode, setMode] = useState<StudyMode>(initialPrefill.mode ?? 'teach_agent');
  const appliedPrefill = useRef(initialPrefill.key);
  const outboxHandled = useRef<string | null>(null);

  useEffect(() => {
    const prefill = readPrefill(searchParams);
    if (!prefill.key) {
      appliedPrefill.current = '';
      return;
    }
    if (appliedPrefill.current === prefill.key) {
      return;
    }
    appliedPrefill.current = prefill.key;
    if (prefill.mode && !sessionId) {
      setMode(prefill.mode);
    }
    if (prefill.prompt) {
      setDraft(prefill.prompt);
    }
  }, [searchParams, sessionId]);

  const sessionQuery = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => getSession(sessionId as string),
    enabled: Boolean(sessionId),
    retry: false,
  });

  const chat = useChatSession(sessionId ?? null, user?.username ?? '我');
  const uploads = useUploads(sessionId ?? null);
  const phase = useChatStore((state) => state.runtime?.phase ?? 'idle');
  const handleSend = async (text: string, fileIds: string[], previewUrls: string[]) => {
    setStickSignal((value) => value + 1);
    return chat.send(text, fileIds, previewUrls);
  };
  const addFilesRef = useRef(uploads.addFiles);
  addFilesRef.current = uploads.addFiles;
  const pendingSendRef = useRef<{ text: string } | null>(null);

  useEffect(() => {
    pendingSendRef.current = null;
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || chat.loading || outboxHandled.current === sessionId) {
      return;
    }
    if (!useChatStore.getState().runtime) {
      return;
    }
    const outbox = takeOutbox();
    if (!outbox) {
      return;
    }
    outboxHandled.current = sessionId;
    if (outbox.files.length > 0) {
      addFilesRef.current(outbox.files);
      setDraft(outbox.text);
      if (outbox.autoSend) {
        pendingSendRef.current = { text: outbox.text };
      }
      return;
    }
    if (outbox.text) {
      setDraft(outbox.text);
      if (outbox.autoSend) {
        void chat.send(outbox.text, []);
        setDraft('');
      }
    }
  }, [chat, sessionId]);

  useEffect(() => {
    const pending = pendingSendRef.current;
    if (!pending || !sessionId || chat.loading) {
      return;
    }
    if (uploads.items.some((item) => item.status === 'error')) {
      pendingSendRef.current = null;
      return;
    }
    if (uploads.items.length === 0 || !uploads.canSend) {
      return;
    }
    pendingSendRef.current = null;
    setStickSignal((value) => value + 1);
    void chat.send(
      pending.text,
      uploads.readyIds,
      uploads.items.map((item) => item.previewUrl),
    );
    setDraft('');
    uploads.detach();
  }, [chat, sessionId, uploads]);

  const handleNewChatSubmit = async (text: string, files: File[]): Promise<boolean> => {
    if (!text.trim() && files.length === 0) {
      return false;
    }
    const created = await createSession({
      knowledgeBaseIds: knowledgeIds ?? undefined,
      agentKind: mode,
    });
    if (!created) {
      return false;
    }
    setOutbox({ text: text.trim(), files, autoSend: true });
    navigate(`/chat/${created.id}`);
    return true;
  };

  const sessionKind = sessionQuery.data?.agent_kind;
  const startMode: StudyMode =
    sessionKind === 'exam_agent'
      ? 'exam_agent'
      : sessionKind === 'teach_agent'
        ? 'teach_agent'
        : mode;

  const notFound = sessionQuery.error instanceof ApiError && sessionQuery.error.status === 404;

  if (sessionId && notFound) {
    return (
      <StatePage
        code="404 · SESSION"
        title="学习对话不存在"
        description="它可能已被删除，或不属于当前账号。回到对话重新开始即可。"
        action={
          <Button type="primary" onClick={() => navigate('/chat')}>
            返回对话
          </Button>
        }
      />
    );
  }

  if (sessionId && chat.loadError) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[560px]">
          <ErrorState
            title="对话加载失败"
            message={chat.loadError}
            onRetry={() => window.location.reload()}
          />
        </div>
      </div>
    );
  }

  const actions = {
    stop: () => void chat.stop(),
    retry: () => void chat.retry(),
    resend: (messageId: string, text: string) => void chat.resend(messageId, text),
    resync: chat.resync,
  };

  return (
    <ChatActionsProvider value={actions}>
      <div className="flex min-h-0 flex-1 justify-center overflow-hidden bg-surface">
        <div className="flex min-h-0 w-full max-w-[1080px] flex-col">
          <div className="flex min-h-0 flex-1 flex-col">
            {sessionId && chat.loading ? (
              <PageLoading text="正在加载对话" />
            ) : chat.messages.length === 0 ? (
              <EmptyChat
                mode={startMode}
                locked={Boolean(sessionId)}
                onModeChange={setMode}
                onPickPrompt={setDraft}
              />
            ) : (
              <MessageList
                messages={chat.messages}
                hasMore={chat.hasMore}
                loadingOlder={chat.loadingOlder}
                stickSignal={stickSignal}
                onLoadOlder={chat.loadOlder}
              />
            )}
          </div>

          <div className="shrink-0">
            {sessionId ? (
              <ChatComposer
                value={draft}
                onChange={setDraft}
                onSubmit={handleSend}
                uploads={uploads}
                phase={phase}
                onStop={actions.stop}
                knowledgeBaseIds={sessionQuery.data?.knowledge_base_ids}
                disabled={chat.loading}
              />
            ) : (
              <PendingComposer
                draft={draft}
                onDraftChange={setDraft}
                onSubmit={handleNewChatSubmit}
                knowledgePicker={
                  <KnowledgePicker value={knowledgeIds} onChange={setKnowledgeIds} />
                }
              />
            )}
          </div>
        </div>
      </div>
    </ChatActionsProvider>
  );
}

const COURSE_STEPS = [
  {
    icon: MessageCircle,
    title: '提出问题',
    description: '把卡住的地方直接说出来，不必先组织成标准答案。',
  },
  {
    icon: BookOpen,
    title: '教材精读',
    description: '从结构化教材目录进入，带着原文与问题一起追问。',
  },
  {
    icon: ListChecks,
    title: '随堂检测',
    description: '讲完一个知识点，用一道题检验是否真的理解。',
  },
  {
    icon: Brain,
    title: '沉淀记忆',
    description: '薄弱点与讲解偏好写进学习记忆，下次不用重讲。',
  },
];

const EXAM_STEPS = [
  {
    icon: ImagePlus,
    title: '上传题目',
    description: '拍照或截图，从输入框左下角添加。',
  },
  {
    icon: PenLine,
    title: '先写思路',
    description: '先说说你打算怎么做，再一起看哪里卡住。',
  },
  {
    icon: MessageCircle,
    title: '开始讲评',
    description: '围绕你的思路追问，而不是直接给标准答案。',
  },
  {
    icon: Brain,
    title: '复盘错因',
    description: '把错因与考点沉淀下来，下一题不再重复。',
  },
];

const COURSE_PROMPTS = [
  '三次握手为什么不能改成两次？',
  'OSI 七层模型怎么记才不混？',
  '我背下了结论，但不会用，怎么办？',
];

const EXAM_PROMPTS = [
  '这道题我选了 B，但不知道为什么错。',
  '这道真题应该从哪里入手？',
  '帮我把这个考点串成一条线。',
];

function StepCards({ steps }: { steps: typeof COURSE_STEPS | typeof EXAM_STEPS }) {
  return (
    <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <div key={step.title} className="rounded-card border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <span className="flex size-8 items-center justify-center rounded-md bg-brand-soft text-brand">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="font-code text-[10px] text-ink-subtle">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <h3 className="mt-4 mb-0 text-[13.5px] font-medium text-ink">{step.title}</h3>
            <p className="mt-1.5 mb-0 text-[12px] leading-5 text-ink-muted">{step.description}</p>
          </div>
        );
      })}
    </div>
  );
}

function EmptyChat({
  mode,
  locked,
  onModeChange,
  onPickPrompt,
}: {
  mode: StudyMode;
  locked: boolean;
  onModeChange: (mode: StudyMode) => void;
  onPickPrompt: (prompt: string) => void;
}) {
  const courseMode = mode === 'teach_agent';
  const prompts = courseMode ? COURSE_PROMPTS : EXAM_PROMPTS;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-8 lg:px-8 lg:py-10">
      <div className="mx-auto w-full max-w-[980px]">
        <header className="border-b border-line pb-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 max-w-[640px]">
              <p className="m-0 eyebrow">{courseMode ? 'SOCRATIC LEARNING' : 'EXAM PRACTICE'}</p>
              <h2 className="mt-2 mb-0 font-display text-[30px] leading-[1.25] font-semibold tracking-[-0.01em] text-ink max-[767px]:text-[25px]">
                {courseMode ? '先别急着要答案' : '上传一道题，先说说你的思路'}
              </h2>
              <p className="mt-2 mb-0 text-[13px] leading-6 text-ink-muted">
                {courseMode
                  ? '我会先追问，再和你一起把结论推出来。'
                  : '我会围绕你的思路追问，而不是直接给标准答案。'}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {locked ? (
                <span className="rounded-chip bg-surface-sunken px-2.5 py-1 text-[12px] font-medium text-ink-muted">
                  {courseMode ? '课程学习' : '升学备考'}
                </span>
              ) : (
                <Segmented
                  value={mode}
                  onChange={(value) => onModeChange(value as StudyMode)}
                  options={STUDY_MODES}
                />
              )}
              <Button
                href="/learn"
                target="_blank"
                rel="noopener noreferrer"
                icon={<ExternalLink className="size-3.5" aria-hidden="true" />}
              >
                教材精读
              </Button>
            </div>
          </div>
        </header>

        <StepCards steps={courseMode ? COURSE_STEPS : EXAM_STEPS} />

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="font-code text-[9.5px] tracking-[0.1em] text-ink-subtle">
            TRY ASKING
          </span>
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPickPrompt(prompt)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] text-ink-muted transition-colors hover:border-brand-line hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface StagedFile {
  uid: string;
  file: File;
  previewUrl: string;
}

function PendingComposer({
  draft,
  onDraftChange,
  onSubmit,
  knowledgePicker,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: (text: string, files: File[]) => Promise<boolean>;
  knowledgePicker?: ReactNode;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState<StagedFile[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const filesRef = useRef<StagedFile[]>([]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => {
        window.setTimeout(() => URL.revokeObjectURL(item.previewUrl), 10 * 60 * 1000);
      });
    };
  }, []);

  const addFiles = (incoming: File[]) => {
    const { accepted, rejection } = selectFiles(incoming, files.length);
    setFileError(rejection);
    if (accepted.length === 0) {
      return;
    }
    setFiles((current) => [
      ...current,
      ...accepted.map((file) => ({
        uid: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ]);
  };

  const removeFile = (uid: string) => {
    setFileError(null);
    setFiles((current) => {
      const target = current.find((item) => item.uid === uid);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return current.filter((item) => item.uid !== uid);
    });
  };

  const canSubmit = !submitting && (draft.trim().length > 0 || files.length > 0);

  const handleSubmit = async () => {
    if (!canSubmit) {
      return;
    }
    setSubmitting(true);
    await onSubmit(
      draft,
      files.map((item) => item.file),
    );
    setSubmitting(false);
  };

  const attachments = files.map((item) => ({
    uid: item.uid,
    previewUrl: item.previewUrl,
    status: 'ready' as const,
  }));

  return (
    <div className="shrink-0 bg-surface px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))] lg:px-8">
      <div className="w-full">
        <ComposerCard
          value={draft}
          onChange={onDraftChange}
          onSubmit={() => void handleSubmit()}
          canSubmit={canSubmit}
          submitting={submitting}
          onPickFiles={addFiles}
          leading={knowledgePicker}
          attachments={
            <AttachmentThumbs items={attachments} disabled={submitting} onRemove={removeFile} />
          }
          notice={
            fileError ? <p className="px-3.5 pt-2 text-[11.5px] text-danger">{fileError}</p> : null
          }
        />
      </div>
    </div>
  );
}
