import { useState, useRef, useCallback, useEffect } from 'react';
import { Heart, RotateCcw, Copy, Check, AlertCircle } from 'lucide-react';
import { praiseMockData } from '../data/mockData';
import { streamChat, isAIConfigured } from '../services/ai';
import { PRAISE_SYSTEM_PROMPT, buildPraiseMessage } from '../services/prompts';

export default function PraisePage() {
  const [progress, setProgress] = useState('');
  const [loading, setLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [streamingDone, setStreamingDone] = useState(false);
  const [error, setError] = useState(null);
  const [useAI, setUseAI] = useState(isAIConfigured());
  const abortRef = useRef(null);

  const handleGenerate = useCallback(() => {
    if (!progress.trim()) return;

    setLoading(true);
    setDisplayedText('');
    setStreamingDone(false);
    setError(null);

    const shouldUseAI = isAIConfigured();
    setUseAI(shouldUseAI);

    if (shouldUseAI) {
      const controller = new AbortController();
      abortRef.current = controller;

      streamChat({
        messages: [
          { role: 'system', content: PRAISE_SYSTEM_PROMPT },
          { role: 'user', content: buildPraiseMessage(progress) },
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
      // Mock 数据
      setTimeout(() => {
        setLoading(false);
        const fullText = praiseMockData.praises
          .map((p) => `【${p.type}】${p.emoji}\n${p.content}`)
          .join('\n\n');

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
      }, 1500);
    }
  }, [progress]);

  const handleReset = useCallback(() => {
    if (abortRef.current?.abort) abortRef.current.abort();
    setProgress('');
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

  // 解析流式文本为表扬卡片
  const parsePraises = (text) => {
    const praises = [];
    const lines = text.split('\n');
    let currentPraise = null;
    let currentContent = [];

    for (const line of lines) {
      const typeMatch = line.match(/【(.+?)】(.+)/);
      if (typeMatch) {
        if (currentPraise) {
          currentPraise.content = currentContent.join('\n').trim();
          praises.push(currentPraise);
        }
        currentPraise = {
          type: typeMatch[1],
          emoji: typeMatch[2] || '💬',
          content: '',
        };
        currentContent = [];
      } else {
        currentContent.push(line);
      }
    }
    if (currentPraise) {
      currentPraise.content = currentContent.join('\n').trim();
      praises.push(currentPraise);
    }
    return praises;
  };

  const getCardColors = (type) => {
    if (type.includes('鼓励') || type.includes('尝试')) {
      return {
        border: 'border-fern-200',
        bg: 'bg-fern-50',
        titleColor: 'text-fern-700',
        textColor: 'text-fern-800',
        btnBg: 'bg-fern-100',
        btnText: 'text-fern-700',
        hoverBtn: 'hover:bg-fern-200',
      };
    }
    if (type.includes('肯定') || type.includes('勇气')) {
      return {
        border: 'border-amber-200',
        bg: 'bg-amber-50',
        titleColor: 'text-amber-700',
        textColor: 'text-amber-800',
        btnBg: 'bg-amber-100',
        btnText: 'text-amber-700',
        hoverBtn: 'hover:bg-amber-200',
      };
    }
    if (type.includes('温和') || type.includes('引导')) {
      return {
        border: 'border-blush-200',
        bg: 'bg-blush-50',
        titleColor: 'text-blush-600',
        textColor: 'text-blush-700',
        btnBg: 'bg-blush-100',
        btnText: 'text-blush-600',
        hoverBtn: 'hover:bg-blush-200',
      };
    }
    return {
      border: 'border-soil-200',
      bg: 'bg-soil-50',
      titleColor: 'text-soil-700',
      textColor: 'text-soil-700',
      btnBg: 'bg-soil-100',
      btnText: 'text-soil-600',
      hoverBtn: 'hover:bg-soil-200',
    };
  };

  const praises = displayedText ? parsePraises(displayedText) : [];

  return (
    <div className="flex-1 px-5 pt-6 pb-24">
      {/* 页面标题 */}
      <div className="mb-6">
        <h1
          className="text-2xl font-bold text-on-surface mb-1"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          微光表扬信
        </h1>
        <p className="text-sm text-on-surface-muted">
          记录学生的微小进步，AI 生成暖心表扬话术
        </p>
      </div>

      {/* AI 状态提示 */}
      {useAI && (
        <div className="flex items-center gap-1.5 mb-4 px-3 py-1.5 bg-fern-50 border border-fern-200 rounded-lg anim-fade-in">
          <span className="w-2 h-2 bg-fern-500 rounded-full"></span>
          <span className="text-xs text-fern-600 font-medium">已接入 AI，将生成真实内容</span>
        </div>
      )}

      {/* 输入区域 */}
      <div className="mb-6">
        <label className="block text-base font-bold text-on-surface mb-2">
          学生今天有什么微小的进步？
        </label>
        <textarea
          value={progress}
          onChange={(e) => setProgress(e.target.value)}
          placeholder="例如：今天上课敢举手了，虽然答错了；作业比昨天多写了一道题..."
          rows={3}
          className="input-ring w-full px-4 py-3 text-lg bg-surface resize-none"
        />
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className={`btn-press flex-1 py-4 px-6 rounded-xl text-lg font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
            loading
              ? 'bg-soil-100 text-on-surface-muted cursor-not-allowed'
              : 'bg-blush-500 text-white shadow-lg hover:bg-blush-600 active:scale-[0.97]'
          }`}
        >
          <Heart size={22} />
          {loading ? '正在生成暖心话术...' : '生成暖心表扬'}
        </button>
        {displayedText && (
          <button
            onClick={handleReset}
            className="btn-press py-4 px-4 rounded-xl bg-surface-dim text-on-surface-variant font-medium hover:bg-soil-100 active:scale-95 transition-all"
          >
            <RotateCcw size={22} />
          </button>
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-blush-50 border border-blush-200 rounded-2xl p-4 mb-4 anim-slide-up">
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
        <div className="flex flex-col items-center justify-center py-12 anim-fade-in">
          <div className="text-5xl float-anim mb-4">
            <Heart size={48} className="text-blush-400" />
          </div>
          <p className="text-lg font-bold text-blush-500 breathe-glow px-6 py-3 rounded-full bg-blush-50">
            {useAI ? 'AI 正在酝酿温暖的话...' : '正在酝酿温暖的话...'}
          </p>
          <p className="text-sm text-on-surface-muted mt-2">
            {useAI ? '正在用心感受每个孩子的闪光点' : 'AI 正在用心感受每个孩子的闪光点'}
          </p>
        </div>
      )}

      {/* 结果展示 */}
      {praises.length > 0 && (
        <div className="space-y-4 anim-slide-up">
          <h2 className="text-lg font-bold text-on-surface">
            为你生成了 {praises.length} 种表扬话术
          </h2>

          {praises.map((praise, index) => {
            const colors = getCardColors(praise.type);
            const isLast = index === praises.length - 1;
            return (
              <div
                key={praise.type}
                className={`paper ${colors.bg} border ${colors.border} rounded-2xl p-5 shadow-sm anim-slide-up delay-${index + 1}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{praise.emoji}</span>
                    <h3 className={`text-base font-bold ${colors.titleColor}`}>
                      {praise.type}
                    </h3>
                  </div>
                  {streamingDone && (
                    <SingleCopyButton text={praise.content} colorClass={`${colors.btnBg} ${colors.btnText} ${colors.hoverBtn}`} />
                  )}
                </div>
                <p className={`text-base leading-relaxed ${colors.textColor} ${!streamingDone && isLast ? 'typing-cursor' : ''}`}>
                  {praise.content}
                </p>
              </div>
            );
          })}

          {streamingDone && (
            <div className="text-center py-3">
              <p className="text-sm text-on-surface-muted">
                每一句表扬，都可能改变一个孩子的一生
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SingleCopyButton({ text, colorClass }) {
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
      className={`btn-press flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all active:scale-95 ${colorClass}`}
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
