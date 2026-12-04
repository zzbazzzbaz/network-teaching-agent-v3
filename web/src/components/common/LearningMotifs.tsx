const TURNS = [
  { speaker: '你', text: '这个结论我记住了，但不知道为什么要这样。', side: 'right' },
  { speaker: '老师', text: '先别急着记。你觉得它成立，需要先满足什么条件？', side: 'left' },
  { speaker: '你', text: '如果条件不成立，结论就会变，对吗？', side: 'right' },
  { speaker: '老师', text: '对。那我们找一个反例，一起把它检验一遍。', side: 'left' },
] as const;

export function SocraticDialogue({ tone = 'dark' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';

  return (
    <div className="flex flex-col gap-2.5" aria-label="苏格拉底式追问示例">
      {TURNS.map((turn, index) => {
        const teacher = turn.speaker === '老师';
        return (
          <div
            key={index}
            className={`flex items-start gap-2.5 ${turn.side === 'right' ? 'flex-row-reverse' : ''}`}
          >
            <span
              className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[3px] font-display text-[11px] font-semibold ${
                teacher
                  ? 'bg-seal text-white'
                  : dark
                    ? 'border border-white/15 bg-white/[0.06] text-white/70'
                    : 'border border-line bg-surface text-ink-muted'
              }`}
              aria-hidden="true"
            >
              {teacher ? '问' : '你'}
            </span>
            <p
              className={`m-0 max-w-[86%] rounded-lg px-3 py-2 text-[12.5px] leading-6 ${
                teacher
                  ? dark
                    ? 'bg-white/[0.07] text-white/85'
                    : 'bg-surface-sunken text-ink'
                  : dark
                    ? 'bg-transparent text-white/55'
                    : 'bg-transparent text-ink-muted'
              }`}
            >
              {turn.text}
            </p>
          </div>
        );
      })}
    </div>
  );
}

const NODES = [
  { x: 52, y: 172, glyph: '问', label: '提出问题' },
  { x: 148, y: 132, glyph: '思', label: '拆解假设' },
  { x: 252, y: 88, glyph: '证', label: '寻找证据' },
  { x: 348, y: 44, glyph: '悟', label: '形成结论' },
] as const;

export function InquiryPathDiagram({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  const dashed = dark ? 'rgba(255,255,255,0.28)' : 'var(--line-strong)';
  const label = dark ? 'rgba(255,255,255,0.5)' : 'var(--ink-400)';
  const nodeFill = dark ? 'var(--ink-900)' : 'var(--surface)';
  const nodeStroke = dark ? 'rgba(255,255,255,0.35)' : 'var(--line-strong)';
  const accent = dark ? '#d76a4d' : 'var(--seal-600)';
  const brand = dark ? '#8fd6c7' : 'var(--brand-600)';

  return (
    <div>
      <svg
        viewBox="0 0 400 210"
        role="img"
        aria-label="苏格拉底式追问路径：提出问题、拆解假设、寻找证据、形成结论"
        className="h-auto w-full"
      >
        <path
          d="M52 172 C92 162 108 146 148 132 C188 118 212 104 252 88 C292 72 308 60 348 44"
          fill="none"
          stroke={dashed}
          strokeWidth="1.1"
          strokeDasharray="4 5"
        />

        {NODES.map((node, index) => {
          const active = index === NODES.length - 1;
          return (
            <g key={node.glyph}>
              <circle
                cx={node.x}
                cy={node.y}
                r={active ? 20 : 17}
                fill={nodeFill}
                stroke={active ? accent : nodeStroke}
                strokeWidth={active ? 1.4 : 1}
              />
              <text
                x={node.x}
                y={node.y + 4.5}
                textAnchor="middle"
                fontFamily="var(--font-serif)"
                fontSize={active ? 15 : 13.5}
                fill={active ? accent : brand}
              >
                {node.glyph}
              </text>
              <text
                x={node.x}
                y={node.y + (active ? 38 : 34)}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="10.5"
                fill={label}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
