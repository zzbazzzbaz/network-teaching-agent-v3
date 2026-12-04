import {
  ArrowLeft,
  BookOpenCheck,
  Brain,
  ChartNoAxesCombined,
  Layers3,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { BrandLockup, InquiryPathDiagram } from '@/components/common';

const PILLARS = [
  {
    title: '真学',
    subtitle: '防依赖，防幻觉',
    description: '苏格拉底式逐层追问，关键节点弹出随堂检测，让学生自己把结论推出来。',
  },
  {
    title: '乐学',
    subtitle: '看得见，记得住',
    description: '结构、时序与趋势自动配图，长期记忆沉淀薄弱点与讲解偏好。',
  },
  {
    title: '易教',
    subtitle: '一次维护，全班可用',
    description: '教师统一维护教材树与公共知识库，随时查看对话、答题、记忆与用量。',
  },
  {
    title: '广教',
    subtitle: '零代码扩展学科',
    description: '核心引擎与教材树、技能包解耦，替换课程资料即可复制到新的学科。',
  },
];

const INNOVATIONS = [
  {
    icon: BookOpenCheck,
    title: '教材树精确溯源',
    description:
      '结构化教材目录与智能体按需检索双轨并行，回答严格贴合教材口径；资料未覆盖时明确说明。',
  },
  {
    icon: Radio,
    title: '人机协同随堂检测',
    description:
      '讲解到关键节点自动挂起当前对话，弹出答题卡；学生提交后立即点评，并把作答写入学习记录。',
  },
  {
    icon: Layers3,
    title: '多模态动态配图',
    description:
      'Mermaid、ECharts 与安全沙箱 HTML 三类引擎按需渲染，把抽象概念画出来讲，解析失败自动回退源码。',
  },
  {
    icon: Brain,
    title: '异步长期记忆',
    description:
      '每位学生独立记忆，后台异步写回，跨会话记住已掌握、未掌握与讲解偏好，不阻塞主对话。',
  },
  {
    icon: ShieldCheck,
    title: '双进程安全隔离',
    description:
      '公网业务服务与内网推理服务分离，内部接口不暴露公网；JWT 双令牌鉴权保护每一次访问。',
  },
  {
    icon: ChartNoAxesCombined,
    title: '全链路学情可观测',
    description: '对话轮次、随堂作答与 Token 用量分类计量，教师端按学生查看完整学习轨迹。',
  },
];

const METRICS = [
  { value: '6 类', label: '文档解析' },
  { value: '3 类', label: '动态配图引擎' },
  { value: '100', label: '并发流式对话' },
  { value: '0 行', label: '扩科核心代码改动' },
];

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto flex h-[64px] w-full max-w-content items-center justify-between gap-4 px-6 max-[767px]:px-4">
          <BrandLockup size={30} />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 rounded-chip px-2 py-1 text-[12px] text-ink-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              返回
            </button>
            <Link
              to="/chat"
              className="inline-flex items-center rounded-chip bg-brand px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-brand-strong"
            >
              进入学习空间
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-content px-6 pt-14 pb-20 max-[767px]:px-4 max-[767px]:pt-10">
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div>
            <p className="m-0 font-code text-[10px] tracking-[0.16em] text-seal">
              EDUEASE · 有教无累
            </p>
            <h1 className="mt-4 mb-0 font-display text-[40px] leading-[1.2] font-semibold tracking-[-0.01em] text-ink max-[767px]:text-[32px]">
              全学科苏格拉底式
              <br />
              AI 教学系统
            </h1>
            <p className="mt-5 mb-0 max-w-[560px] text-[15px] leading-8 text-ink-muted">
              我们相信，真正的学会不是记住一个答案，而是能说清楚它为什么成立。有教无累把苏格拉底式追问、权威教材溯源、随堂检测与长期记忆放进同一个对话，让每个学生都能被耐心地追问一次。
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {['教材溯源', '逐层追问', '随堂检测', '动态图解', '长期记忆'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-[11.5px] text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-panel border border-line bg-surface p-6 shadow-[0_18px_48px_-36px_rgb(28_26_22/30%)]">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-code text-[9.5px] tracking-[0.12em] text-ink-subtle">
                INQUIRY PATH
              </span>
              <span className="seal size-6 text-[11px]">问</span>
            </div>
            <InquiryPathDiagram />
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="m-0 font-code text-[10px] tracking-[0.14em] text-ink-subtle">
                FOUR PILLARS
              </p>
              <h2 className="mt-1.5 mb-0 font-display text-[26px] font-semibold text-ink">
                真学 · 乐学 · 易教 · 广教
              </h2>
            </div>
            <p className="m-0 max-w-[420px] text-[12.5px] leading-6 text-ink-muted">
              从学生的“真学”和“乐学”，到教师的“易教”、高校的“广教”，四个目标组成一个闭环。
            </p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar, index) => (
              <article
                key={pillar.title}
                className="rounded-panel border border-line bg-surface p-5"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="m-0 font-display text-[22px] font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <span className="font-code text-[10px] text-ink-subtle">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="mt-1 mb-0 text-[11.5px] font-medium text-seal">{pillar.subtitle}</p>
                <p className="mt-3 mb-0 text-[12.5px] leading-6 text-ink-muted">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <div className="border-b border-line pb-4">
            <p className="m-0 font-code text-[10px] tracking-[0.14em] text-ink-subtle">
              WHAT WE BUILT
            </p>
            <h2 className="mt-1.5 mb-0 font-display text-[26px] font-semibold text-ink">
              让“懂了”有依据
            </h2>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INNOVATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-panel border border-line bg-surface p-5 transition-colors hover:border-brand-line"
                >
                  <span className="flex size-9 items-center justify-center rounded-md bg-brand-soft text-brand">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 mb-0 text-[14px] font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 mb-0 text-[12.5px] leading-6 text-ink-muted">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-16 rounded-panel border border-line bg-ink px-6 py-8 text-white sm:px-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="m-0 font-code text-[10px] tracking-[0.14em] text-white/40">
                SYSTEM SNAPSHOT
              </p>
              <h2 className="mt-1.5 mb-0 font-display text-[26px] font-semibold text-white">
                为真实课堂而建
              </h2>
            </div>
            <p className="m-0 max-w-[420px] text-[12.5px] leading-6 text-white/50">
              双进程隔离、Agentic RAG、HITL 随堂检测与 ReMe
              长期记忆，组成一套可复制、可监管、可扩展的教学底座。
            </p>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
            {METRICS.map((metric) => (
              <div key={metric.label}>
                <p className="m-0 font-display text-[28px] font-semibold text-white">
                  {metric.value}
                </p>
                <p className="mt-1 mb-0 text-[11.5px] text-white/45">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div>
            <p className="m-0 font-display text-[15px] font-semibold text-ink">EduEase 教创团队</p>
            <p className="mt-1 mb-0 text-[11.5px] text-ink-subtle">有教无类 · 有教无累</p>
          </div>
          <Link
            to="/chat"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-brand hover:text-brand-strong"
          >
            从一个问题开始
            <ArrowLeft className="size-3.5 rotate-180" aria-hidden="true" />
          </Link>
        </footer>
      </main>
    </div>
  );
}
