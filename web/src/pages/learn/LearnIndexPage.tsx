import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BookOpen, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router';

import { toErrorMessage } from '@/api/client';
import { getMaterialTree } from '@/api/materials';
import type { MaterialCollectionTree, MaterialNodeSummary } from '@/api/types';
import { EmptyState, ErrorState, PageShell } from '@/components/common';

function countDocuments(nodes: MaterialNodeSummary[]): number {
  return nodes.reduce(
    (total, node) => total + (node.kind === 'document' ? 1 : countDocuments(node.children)),
    0,
  );
}

function firstDocument(nodes: MaterialNodeSummary[]): MaterialNodeSummary | null {
  for (const node of nodes) {
    if (node.kind === 'document') {
      return node;
    }
    const nested = firstDocument(node.children);
    if (nested) {
      return nested;
    }
  }
  return null;
}

function CollectionCard({ collection }: { collection: MaterialCollectionTree }) {
  const navigate = useNavigate();
  const first = firstDocument(collection.children);
  const documents = countDocuments(collection.children);
  const isQuestionBank = collection.kind === 'question_bank';
  const Icon = isQuestionBank ? GraduationCap : BookOpen;

  return (
    <button
      type="button"
      disabled={!first}
      onClick={() => {
        if (first) {
          navigate(`/learn/${first.id}`);
        }
      }}
      className="group flex h-full flex-col rounded-panel border border-line bg-surface p-5 text-left transition-colors hover:border-brand-line disabled:cursor-not-allowed disabled:opacity-60"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-brand-soft text-brand">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
        <span className="rounded-full border border-line px-2 py-0.5 text-[10.5px] text-ink-subtle">
          {isQuestionBank ? '题库' : '教材'}
        </span>
      </div>
      <span className="mt-5 block font-display text-[20px] font-semibold tracking-[-0.01em] text-ink">
        {collection.title}
      </span>
      <span className="mt-2 block flex-1 text-[12.5px] leading-6 text-ink-muted">
        {collection.description || '从目录选择一篇文档开始阅读。'}
      </span>
      <span className="mt-5 flex items-center justify-between border-t border-line pt-3">
        <span className="text-[11.5px] text-ink-subtle">{documents} 篇文档</span>
        <span className="flex items-center gap-1 text-[12px] font-medium text-brand">
          {isQuestionBank ? '查看题库' : '开始精读'}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

export function LearnIndexPage() {
  const treeQuery = useQuery({
    queryKey: ['materials', 'tree'],
    queryFn: getMaterialTree,
    retry: false,
  });

  return (
    <PageShell>
      <header className="border-b border-line pb-5">
        <p className="m-0 eyebrow">TEXTBOOK LIBRARY</p>
        <h1 className="mt-1.5 mb-0 text-[26px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          教材精读
        </h1>
        <p className="mt-2 mb-0 max-w-[680px] text-[13px] leading-6 text-ink-muted">
          按结构化教材目录逐节精读，选中正文即可追问；回答只依据教材与知识库，资料未覆盖会明确说明。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {['教材树', '划词追问', '精确溯源'].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {treeQuery.isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="h-[200px] animate-pulse rounded-panel border border-line bg-surface-sunken"
            />
          ))}
        </div>
      ) : treeQuery.isError ? (
        <div className="mt-6">
          <ErrorState
            title="教材加载失败"
            message={toErrorMessage(treeQuery.error, '内容服务暂不可用')}
            onRetry={() => void treeQuery.refetch()}
          />
        </div>
      ) : (treeQuery.data?.items.length ?? 0) === 0 ? (
        <div className="mt-6">
          <EmptyState title="还没有教材" description="导入教材或题库后，这里会出现可精读的目录。" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {treeQuery.data?.items.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
          <p className="mt-6 border-t border-line pt-4 text-[11.5px] leading-6 text-ink-subtle">
            同一套引擎支持任意学科：替换教材树与技能包即可扩展，无需修改核心代码。
          </p>
        </>
      )}
    </PageShell>
  );
}
