import { Button } from 'antd';
import { ArrowLeft, Menu, PanelLeftOpen } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';

import { useIsMobile } from '@/lib/use-media-query';
import { useUiStore } from '@/stores/ui-store';

import { AccountMenuButton } from './AccountMenu';

const PAGE_TITLES: Record<string, string> = {
  '/learn': '教材精读',
  '/memory': '学习记忆',
  '/knowledge': '知识库',
  '/questions': '随堂答题',
  '/stats': '学习统计',
};

function resolveTitle(pathname: string): string {
  if (pathname.startsWith('/learn/')) {
    return '教材精读';
  }
  if (pathname.startsWith('/questions/')) {
    return '答题详情';
  }
  return PAGE_TITLES[pathname] ?? '页面';
}

export function AppHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUiStore((state) => state.setSidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  const pageTitle = resolveTitle(location.pathname);
  const isLearn = location.pathname.startsWith('/learn');
  const showSidebarToggle = !isLearn && (isMobile || sidebarCollapsed);

  const openSidebar = () => {
    if (isMobile) {
      toggleSidebar();
      return;
    }
    setSidebarCollapsed(false);
  };

  return (
    <header className="sticky top-0 z-10 shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-[60px] w-full max-w-content items-center gap-2 px-6 max-[767px]:px-3">
        {showSidebarToggle ? (
          <Button
            className="-ml-1 shrink-0 text-ink-muted"
            type="text"
            icon={isMobile ? <Menu className="size-4" /> : <PanelLeftOpen className="size-4" />}
            onClick={openSidebar}
            aria-label={isMobile ? '打开导航' : '展开侧边栏'}
          />
        ) : null}
        <h1 className="min-w-0 truncate text-[20px] leading-tight font-semibold tracking-[-0.012em] text-ink">
          {pageTitle}
        </h1>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {isLearn ? (
            <Button
              className="text-ink-muted"
              type="text"
              size="small"
              icon={<ArrowLeft className="size-3.5" />}
              onClick={() => navigate('/chat')}
            >
              返回对话
            </Button>
          ) : null}
          <AccountMenuButton className="shrink-0 text-ink-muted" />
        </div>
      </div>
    </header>
  );
}
