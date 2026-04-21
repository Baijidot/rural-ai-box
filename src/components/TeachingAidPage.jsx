import { useState, useRef, useCallback, useEffect } from 'react';
import { Sparkles, RotateCcw, ChevronDown, ChevronUp, Copy, Check, AlertCircle } from 'lucide-react';
import { teachingAidMockData } from '../data/mockData';
import { streamChat, isAIConfigured } from '../services/ai';
import { TEACHING_AID_SYSTEM_PROMPT, buildTeachingAidMessage } from '../services/prompts';

export default function TeachingAidPage() {
  const [knowledge, setKnowledge] = useState('');
  const [materials, setMaterials] = useState('');
  const [loading, setLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [streamingDone, setStreamingDone] = useState(false);
  const [expandedStep, setExpandedStep] = useState(null);
  const [error, setError] = useState(null);
  const [useAI, setUseAI] = useState(isAIConfigured());
  const abortRef = useRef(null);

  const handleGenerate = useCallback(() => {
    if (!knowledge.trim() && !materials.trim()) return;

    setLoading(true);
    setDisplayedText('');
    setStreamingDone(false);
    setExpandedStep(null);
    setError(null);

    const shouldUseAI = isAIConfigured();
    setUseAI(shouldUseAI);

    if (shouldUseAI) {
      // 真实 AI 调用
      const controller = new AbortController();
      abortRef.current = controller;

      streamChat({
        messages: [
          { role: 'system', content: TEACHING_AID_SYSTEM_PROMPT },
          { role: 'user', content: buildTeachingAidMessage(knowledge, materials) },
        ],
        signal: controller.signal,
        onChunk: (text) => {
          setLoading(false);
          setDisplayedText(text);
        },
        onDone: (text) => {
          setLoading(false);
          setDisplayedText(text);
          setStreamingDone(true);
        },
        onError: (err) => {
          setLoading(false);
          setError(err.message);
        },
      });
    } else {
      // Mock 数据 + 模拟流式
      setTimeout(() => {
        setLoading(false);
        const fullText = `【实验名称】${teachingAidMockData.experimentName}\n\n【所需材料】${teachingAidMockData.materials}\n\n【操作步骤】\n${teachingAidMockData.steps.join('\n')}\n\n【给老师的讲解话术】\n${teachingAidMockData.explanation}`;

        let idx = 0;
        const timer = setInterval(() => {
          if (idx < fullText.length) {
            const chunk = fullText.slice(idx, idx + Math.floor(Math.random() * 3) + 1);
            setDisplayedText((prev) => prev + chunk);
            idx += chunk.length;
          } else {
            clearInterval(timer);
            setStreamingDone(true);
          }
        }, 25);
        abortRef.current = { abort: () => clearInterval(timer) };
      }, 2000);
    }
  }, [knowledge, materials]);

  const handleReset = useCallback(() => {
    if (abortRef.current?.abort) abortRef.current.abort();
    setKnowledge('');
    setMaterials('');
    setDisplayedText('');
    setStreamingDone(false);
    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (abortRef.current?.abort) abortRef.current.abort();
    };
  }, []);

  // 解析流式文本为结构化展示
  const renderStreamedContent = () => {
    if (!displayedText) return null;

    const parts = displayedText.split('\n');
    return parts.map((line, i) => {
      if (line.startsWith('【实验名称】')) {
        return (
          <h3
            key={i}
            className="text-xl font-bold text-fern-800 mt-5 mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {line.replace('【实验名称】', '')}
          </h3>
        );
      }
      if (line.startsWith('【所需材料】')) {
        return (
          <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-4 my-3">
            <p
              className="text-sm font-bold text-amber-700 mb-1"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              所需材料
            </p>
            <p className="text-base text-amber-800 leading-relaxed">
              {line.replace('【所需材料】', '')}
            </p>
          </div>
        );
      }
      if (line.startsWith('【操作步骤】')) {
        return (
          <p
            key={i}
            className="text-sm font-bold text-soil-700 mt-5 mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            操作步骤
          </p>
        );
      }
      if (line.startsWith('【给老师的讲解话术】')) {
        return (
          <p
            key={i}
            className="text-sm font-bold text-blush-700 mt-5 mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            给老师的讲解话术
          </p>
        );
      }
      if (line.startsWith('第') && line.includes('：')) {
        const stepNum = line.match(/第(.+?)步/)?.[1];
        const isExpanded = expandedStep === stepNum;
        return (
          <div
            key={i}
            className="bg-surface-bright border border-outline-variant rounded-xl mb-2 overflow-hidden"
          >
            <button
              onClick={() => setExpandedStep(isExpanded ? null : stepNum)}
              className="w-full flex items-center justify-between p-3 text-left"
            >
              <span className="text-base font-medium text-on-surface">
                {line}
              </span>
              {streamingDone && (
                isExpanded ? (
                  <ChevronUp size={18} className="text-on-surface-muted" />
                ) : (
                  <ChevronDown size={18} className="text-on-surface-muted" />
                )
              )}
            </button>
          </div>
        );
      }
      if (line.trim() === '') {
        return <div key={i} className="h-2" />;
      }
      // 讲解话术内容
      return (
        <p key={i} className="text-base text-on-surface-variant leading-relaxed my-1 pl-3 border-l-[3px] border-blush-300">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="flex-1 px-5 pt-6 pb-24">
      {/* 页面标题 */}
      <div className="mb-8 anim-slide-up">
        <h1
          className="text-3xl font-bold text-on-surface mb-2"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          万物皆教具
        </h1>
        <p className="text-sm text-on-surface-muted leading-relaxed">
          输入知识点和废旧物品，AI 帮你设计课堂实验
        </p>
      </div>

      {/* AI 状态指示器 */}
      {useAI && (
        <div className="flex items-center gap-1.5 mb-5 anim-slide-up delay-1">
          <span className="w-1.5 h-1.5 bg-fern-500 rounded-full"></span>
          <span className="text-xs text-on-surface-muted">已接入 AI，将生成真实内容</span>
        </div>
      )}

      {/* 输入区域 */}
      <div className="space-y-5 mb-7">
        <div className="anim-slide-up delay-1">
          <label
            className="block text-base font-bold text-on-surface mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            今天要教什么知识点？
          </label>
          <textarea
            value={knowledge}
            onChange={(e) => setKnowledge(e.target.value)}
            placeholder="例如：大气压强、浮力、光的折射..."
            rows={2}
            className="w-full px-4 py-3 text-lg bg-surface-bright border border-outline rounded-xl input-ring outline-none transition-all placeholder:text-on-surface-muted resize-none text-on-surface"
          />
        </div>

        <div className="anim-slide-up delay-2">
          <label
            className="block text-base font-bold text-on-surface mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            手边有什么废旧物品？
          </label>
          <textarea
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="例如：矿泉水瓶、硬纸板、旧报纸、橡皮筋..."
            rows={2}
            className="w-full px-4 py-3 text-lg bg-surface-bright border border-outline rounded-xl input-ring outline-none transition-all placeholder:text-on-surface-muted resize-none text-on-surface"
          />
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3 mb-7 anim-slide-up delay-3">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className={`flex-1 py-4 px-6 rounded-xl text-lg font-bold transition-all duration-200 flex items-center justify-center gap-2 btn-press ${
            loading
              ? 'bg-soil-200 text-on-surface-muted cursor-not-allowed'
              : 'bg-soil-900 text-soil-50 hover:bg-soil-800 active:scale-[0.97]'
          }`}
        >
          <Sparkles size={20} />
          {loading ? '正在生成...' : 'AI 变废为宝'}
        </button>
        {displayedText && (
          <button
            onClick={handleReset}
            className="py-4 px-4 rounded-xl bg-surface-dim text-on-surface-variant font-medium hover:bg-outline-variant active:scale-95 transition-all btn-press"
          >
            <RotateCcw size={20} />
          </button>
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-blush-50 border border-blush-200 rounded-2xl p-4 mb-5 anim-scale-in">
          <div className="flex items-start gap-2">
            <AlertCircle className="text-blush-500 mt-0.5 flex-shrink-0" size={18} />
            <div>
              <p className="text-sm font-bold text-blush-600 mb-1">生成失败</p>
              <p className="text-sm text-blush-500">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* 加载动画 */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-14 anim-fade-in">
          <div className="text-4xl float-anim breathe-glow mb-5">
            <Sparkles size={40} className="text-soil-400" />
          </div>
          <p
            className="text-lg font-bold text-on-surface px-6 py-3 rounded-full bg-surface-dim"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {useAI ? 'AI 正在思考中...' : '正在施展乡村魔法...'}
          </p>
          <p className="text-sm text-on-surface-muted mt-3">
            {useAI ? '正在为你设计最佳实验方案' : 'AI 正在翻遍整个教室寻找灵感'}
          </p>
        </div>
      )}

      {/* 结果展示 */}
      {displayedText && (
        <div className="paper rounded-2xl p-5 anim-scale-in">
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-lg font-bold text-fern-800"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              实验方案已生成
            </h2>
            {streamingDone && (
              <CopyButton text={displayedText} />
            )}
          </div>
          <div className={!streamingDone ? 'typing-cursor' : ''}>
            {renderStreamedContent()}
          </div>
        </div>
      )}
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-dim text-on-surface-variant text-sm font-medium hover:bg-outline-variant transition-all active:scale-95 btn-press"
    >
      {copied ? (
        <>
          <Check size={14} />
          <span>已复制</span>
        </>
      ) : (
        <>
          <Copy size={14} />
          <span>复制</span>
        </>
      )}
    </button>
  );
}
