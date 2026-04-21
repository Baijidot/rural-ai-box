import { FlaskConical, BookOpen, Heart, ArrowRight, Sprout } from 'lucide-react';

const features = [
  {
    id: 'teaching-aid',
    icon: FlaskConical,
    title: '万物皆教具',
    desc: '输入知识点和废旧物品，AI 帮你设计课堂实验',
    cta: '开始探索',
    gradient: 'from-fern-500 to-fern-600',
    bgLight: 'bg-fern-50',
    iconBg: 'bg-fern-100',
    iconColor: 'text-fern-600',
    textColor: 'text-fern-800',
    descColor: 'text-fern-700/70',
    ctaColor: 'text-fern-600',
    border: 'border-fern-200/60',
  },
  {
    id: 'emergency',
    icon: BookOpen,
    title: '跨科急救包',
    desc: '临时教别的科目？5 分钟生成急救备课卡',
    cta: '紧急求助',
    gradient: 'from-amber-500 to-amber-600',
    bgLight: 'bg-amber-50',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    textColor: 'text-amber-800',
    descColor: 'text-amber-700/70',
    ctaColor: 'text-amber-600',
    border: 'border-amber-200/60',
  },
  {
    id: 'praise',
    icon: Heart,
    title: '微光表扬信',
    desc: '记录学生的微小进步，生成暖心表扬话术',
    cta: '温暖出发',
    gradient: 'from-blush-400 to-blush-500',
    bgLight: 'bg-blush-50',
    iconBg: 'bg-blush-100',
    iconColor: 'text-blush-500',
    textColor: 'text-blush-700',
    descColor: 'text-blush-600/70',
    ctaColor: 'text-blush-500',
    border: 'border-blush-200/60',
  },
];

export default function HomePage({ onNavigate }) {
  return (
    <div className="flex-1 pb-28">
      {/* ── Hero 区域 ── */}
      <div className="relative overflow-hidden px-6 pt-12 pb-10">
        {/* 装饰性背景圆 */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-soil-200/20 blur-3xl" />
        <div className="absolute -bottom-10 -left-16 w-48 h-48 rounded-full bg-fern-200/15 blur-3xl" />

        {/* 内容 */}
        <div className="relative z-10 anim-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-soil-900 flex items-center justify-center">
              <Sprout className="text-soil-100" size={20} />
            </div>
            <span className="text-sm font-medium text-on-surface-muted tracking-widest uppercase">
              Rural AI Box
            </span>
          </div>

          <h1 className="text-[2.5rem] leading-[1.15] font-bold text-soil-950 mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
            泥土百宝箱
          </h1>

          <p className="text-lg text-on-surface-variant leading-relaxed max-w-xs" style={{ fontFamily: 'var(--font-serif)' }}>
            万物皆教具，就地取材
          </p>
          <p className="text-sm text-on-surface-muted mt-1">
            让乡村课堂充满惊喜
          </p>
        </div>
      </div>

      {/* ── 功能卡片 ── */}
      <div className="px-5">
        <div className="flex flex-col gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                onClick={() => onNavigate(f.id)}
                className={`anim-slide-up delay-${i + 1} w-full ${f.bgLight} ${f.border} border rounded-2xl p-5 text-left transition-all duration-300 hover:shadow-lg hover:shadow-soil-900/5 hover:-translate-y-0.5 btn-press group`}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-12 h-12 ${f.iconBg} rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}>
                    <Icon className={f.iconColor} size={24} strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className={`text-lg font-bold ${f.textColor} mb-1`} style={{ fontFamily: 'var(--font-serif)' }}>
                      {f.title}
                    </h2>
                    <p className={`text-sm ${f.descColor} leading-relaxed`}>
                      {f.desc}
                    </p>
                  </div>
                </div>
                <div className={`mt-4 flex items-center gap-1.5 text-sm font-medium ${f.ctaColor} transition-all duration-300 group-hover:gap-2.5`}>
                  <span>{f.cta}</span>
                  <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 底部签名 ── */}
      <div className="mt-12 px-6 text-center anim-fade-in delay-5">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-soil-100/60">
          <span className="w-1.5 h-1.5 rounded-full bg-fern-400 breathe-glow" />
          <span className="text-xs text-on-surface-muted">
            专为乡村教师设计 · 操作简单 · 无需联网也可演示
          </span>
        </div>
      </div>
    </div>
  );
}
