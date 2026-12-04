import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, Card, Skeleton, Space, Tabs, Typography } from 'antd';
import { ArrowLeft, KeyRound, Lock, Unlock } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { getUser, updateUserStatus } from '@/api/admin';
import { toErrorMessage } from '@/api/client';
import { ErrorState, PageShell } from '@/components/common';
import {
  UserKnowledgeTab,
  UserMemoryTab,
  UserOverviewTab,
  UserQuestionsTab,
  UserRoleTag,
  UserSessionsTab,
  UserStatusTag,
  useResetPassword,
} from '@/features/admin';
import { formatDateTime } from '@/lib/format';
import { useAuthStore } from '@/stores/auth-store';

type TabKey = 'overview' | 'sessions' | 'questions' | 'memory' | 'knowledge';

function parseTab(value: string | null): TabKey {
  return value === 'sessions' ||
    value === 'questions' ||
    value === 'memory' ||
    value === 'knowledge'
    ? value
    : 'overview';
}

export function AdminUserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message, modal } = App.useApp();
  const currentUser = useAuthStore((state) => state.user);
  const confirmResetPassword = useResetPassword();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseTab(searchParams.get('tab'));

  const userQuery = useQuery({
    queryKey: ['admin-user', userId],
    queryFn: () => getUser(userId as string),
    enabled: Boolean(userId),
    retry: false,
  });

  const user = userQuery.data;
  const isSelf = user?.id === currentUser?.id;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-user', userId] });
    void queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  };

  const toggleStatus = () => {
    if (!user) {
      return;
    }
    const disable = user.status === 'active';
    const apply = async () => {
      try {
        await updateUserStatus(user.id, disable ? 'disabled' : 'active');
        message.success(disable ? '用户已禁用' : '用户已启用');
        refresh();
      } catch (error) {
        message.error(toErrorMessage(error, '操作失败'));
      }
    };
    if (!disable) {
      void apply();
      return;
    }
    modal.confirm({
      title: `禁用用户 ${user.username}？`,
      content: '禁用后该用户已登录的会话会在下一次请求时失效。',
      okText: '禁用',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: apply,
    });
  };

  const changeTab = (key: string) => {
    const next = new URLSearchParams(searchParams);
    if (key === 'overview') {
      next.delete('tab');
    } else {
      next.set('tab', key);
    }
    setSearchParams(next, { replace: true });
  };

  if (userQuery.isLoading) {
    return (
      <PageShell>
        <Skeleton active paragraph={{ rows: 8 }} />
      </PageShell>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <PageShell>
        <ErrorState
          title="用户加载失败"
          message={toErrorMessage(userQuery.error, '用户不存在或已被删除')}
          onRetry={() => void userQuery.refetch()}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <button
        type="button"
        className="mb-3 inline-flex items-center gap-1.5 rounded-chip py-1.5 text-[12.5px] text-ink-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        onClick={() => navigate('/admin/users')}
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        返回学情管理
      </button>

      <Card className="mb-5 border border-line" size="small">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Typography.Title level={4} className="m-0">
                {user.username}
              </Typography.Title>
              <UserRoleTag role={user.role} />
              <UserStatusTag status={user.status} />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-muted">
              <span>注册时间：{formatDateTime(user.created_at)}</span>
              <span>最近活跃：{formatDateTime(user.last_active_at)}</span>
            </div>
          </div>
          <Space wrap>
            <Button
              icon={<KeyRound className="size-3.5" />}
              onClick={() => confirmResetPassword(user)}
            >
              重置密码
            </Button>
            <Button
              danger={user.status === 'active'}
              disabled={isSelf}
              icon={
                user.status === 'active' ? (
                  <Lock className="size-3.5" />
                ) : (
                  <Unlock className="size-3.5" />
                )
              }
              onClick={toggleStatus}
            >
              {user.status === 'active' ? '禁用' : '启用'}
            </Button>
          </Space>
        </div>
      </Card>

      <Tabs
        activeKey={tab}
        onChange={changeTab}
        items={[
          {
            key: 'overview',
            label: '概览',
            children: <UserOverviewTab userId={user.id} />,
          },
          {
            key: 'sessions',
            label: '学习对话',
            children: <UserSessionsTab userId={user.id} />,
          },
          {
            key: 'questions',
            label: '随堂答题',
            children: <UserQuestionsTab userId={user.id} />,
          },
          {
            key: 'memory',
            label: '学习记忆',
            children: <UserMemoryTab userId={user.id} />,
          },
          {
            key: 'knowledge',
            label: '知识库',
            children: <UserKnowledgeTab userId={user.id} />,
          },
        ]}
      />
    </PageShell>
  );
}
