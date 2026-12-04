import { Segmented } from 'antd';
import { useSearchParams } from 'react-router';

import { PageShell } from '@/components/common';
import { KnowledgePanel } from '@/features/knowledge';

export function KnowledgePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const visibility = searchParams.get('tab') === 'public' ? 'public' : 'private';

  const changeTab = (value: string | number) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'public') {
      next.set('tab', 'public');
    } else {
      next.delete('tab');
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <PageShell>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[680px]">
          <p className="m-0 eyebrow">KNOWLEDGE BASE</p>
          <p className="mt-1.5 mb-0 text-[13px] leading-6 text-ink-muted">
            上传 PDF、Word、PPT、Markdown、TXT 或 HTML，让回答有据可查。私人知识库最多 5
            个，单次对话最多绑定 3 个，由智能体按需检索。
          </p>
        </div>
        <Segmented
          value={visibility}
          onChange={changeTab}
          options={[
            { label: '我的知识库', value: 'private' },
            { label: '公共知识库', value: 'public' },
          ]}
        />
      </div>
      <KnowledgePanel
        scope="mine"
        visibility={visibility}
        canCreate={visibility === 'private'}
        canEdit={visibility === 'private'}
        canUpload={visibility === 'private'}
      />
    </PageShell>
  );
}
