import { App, Button, Form, Input } from 'antd';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';

import { ApiError } from '@/api/client';
import { BrandLockup, SocraticDialogue } from '@/components/common';
import { useAuthStore } from '@/stores/auth-store';

interface LoginFormValues {
  username: string;
  password: string;
}

const PILLARS = [
  { title: '真学', description: '先追问，再结论' },
  { title: '乐学', description: '把抽象概念画出来' },
  { title: '易教', description: '学情全程可见' },
  { title: '广教', description: '零代码扩展学科' },
];

export function LoginPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const status = useAuthStore((state) => state.status);
  const login = useAuthStore((state) => state.login);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') {
    return <Navigate to="/chat" replace />;
  }

  const handleSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      await login(values.username.trim(), values.password);
      const next = searchParams.get('next');
      const target = next && next.startsWith('/') ? next : '/chat';
      navigate(target, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        message.error('用户名或密码错误');
      } else if (error instanceof ApiError && error.status === 403) {
        message.error('账号不可用，请联系老师');
      } else {
        message.error('登录失败，请稍后重试');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
        <aside className="relative hidden overflow-hidden bg-ink px-12 py-10 lg:flex xl:px-16">
          <div className="paper-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -top-28 -right-20 size-[360px] rounded-full bg-seal/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-36 -left-24 size-[420px] rounded-full bg-brand/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex min-h-0 flex-1 flex-col">
            <BrandLockup tone="dark" size={34} />

            <div className="my-auto w-full max-w-[560px] py-8">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-5 bg-seal/70" aria-hidden="true" />
                <span className="font-code text-[10px] tracking-[0.16em] text-white/45">
                  SOCRATIC · AI TEACHING
                </span>
              </div>

              <h2 className="mt-5 mb-0 font-display text-[34px] leading-[1.28] font-semibold text-white xl:text-[38px]">
                不直接给答案，
                <br />
                先陪你把问题想明白。
              </h2>
              <p className="mt-4 mb-0 max-w-[470px] text-[13.5px] leading-7 text-white/60">
                苏格拉底式追问、教材溯源与随堂检测，让每一次“懂了”都有依据。
              </p>

              <div className="login-inquiry mt-9">
                <SocraticDialogue tone="dark" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/10 pt-5">
              {PILLARS.map((pillar) => (
                <div key={pillar.title} className="flex items-baseline gap-2.5">
                  <span className="font-display text-[15px] font-semibold text-white/90">
                    {pillar.title}
                  </span>
                  <span className="text-[11px] leading-5 text-white/40">{pillar.description}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-6">
              <span className="font-code text-[9.5px] tracking-[0.12em] text-white/30">
                有教无类 · 有教无累
              </span>
              <span className="font-code text-[9.5px] tracking-[0.12em] text-white/25">
                EDUEASE
              </span>
            </div>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col justify-start px-6 pt-14 pb-10 lg:justify-center lg:px-12 lg:py-10 xl:px-16">
          <div className="mx-auto w-full max-w-[360px]">
            <BrandLockup className="mb-10 lg:hidden" size={32} />

            <p className="m-0 mb-3 font-code text-[10px] tracking-[0.14em] text-ink-subtle">
              EDUEASE · 有教无累
            </p>
            <h1 className="m-0 text-[30px] leading-tight font-semibold tracking-[-0.012em] text-ink">
              进入学习空间
            </h1>
            <p className="mt-2 mb-0 text-[13px] leading-6 text-ink-muted">
              继续你的追问，或开始一段新的学习。
            </p>

            <Form<LoginFormValues>
              layout="vertical"
              requiredMark={false}
              onFinish={(values) => void handleSubmit(values)}
              className="mt-8 flex flex-col"
            >
              <Form.Item
                label="用户名"
                name="username"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, max: 64, message: '用户名为 3–64 个字符' },
                ]}
              >
                <Input
                  autoComplete="username"
                  autoFocus
                  className="h-10 !text-[14px]"
                  placeholder="学号或用户名"
                />
              </Form.Item>
              <Form.Item
                label="密码"
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  autoComplete="current-password"
                  className="h-10 !text-[14px]"
                  placeholder="输入密码…"
                />
              </Form.Item>
              <Button
                className="mt-1 h-10 !text-[14px]"
                type="primary"
                htmlType="submit"
                block
                loading={submitting}
              >
                登录
              </Button>
            </Form>

            <div className="mt-7 flex items-center justify-between gap-4 border-t border-line pt-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-1 text-[12px] text-ink-muted hover:text-brand"
              >
                关于有教无累
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <span className="font-code text-[9.5px] tracking-[0.1em] text-ink-subtle">
                有教无类 · 有教无累
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
