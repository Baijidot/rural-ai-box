import { useState, useRef, useCallback, useEffect } from 'react';
import { Zap, RotateCcw, Copy, Check, AlertCircle } from 'lucide-react';
import { emergencyKitMockData } from '../data/mockData';
import { streamChat, isAIConfigured } from '../services/ai';
import { EMERGENCY_KIT_SYSTEM_PROMPT, buildEmergencyKitMessage } from '../services/prompts';

const grades = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
const subjects = ['语文', '数学', '英语', '科学', '道德与法治', '音乐', '美术', '体育'];

export default function EmergencyKitPage() {
  const [grade, setGrade] = useState('三年级');
  const [subject, setSubject] = useState('数学');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [streamingDone, setStreamingDone] = useState(false);
  const [error, setError] = useState(null);
  const [useAI, setUseAI] = useState(isAIConfigured());
  const abortRef = useRef(null);

  const handleGenerate = useCallback(() => {
    if (!topic.trim()) return;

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
          { role: 'system', content: EMERGENCY_KIT_SYSTEM_PROMPT },
          { role: 'user', content: buildEmergencyKitMessage(grade, subject, topic) },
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
        const fullText = `【一分钟导入】\n${emergencyKitMockData.oneMinuteIntro}\n\n【核心防错口诀】\n${emergencyKitMockData.memoryTrick}\n\n【黑板随堂测验】\n${emergencyKitMockData.quiz.map((q, i) => `第${i + 1}题：${q.question}\n答案：${q.answer}`).join('\n\n')}`;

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
        }, 22);
        abortRef.current = { abort: () => clearInterval(timer) };
      }, 1800);
    }
  }, [topic, grade, subject]);

  const handleReset = useCallback(() => {
    if (abortRef.current?.abort) abortRef.current.abort();
    setTopic('');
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

  // 解析流式文本为分段展示
  const parseSections = (text) => {
    const sections = [];
    const lines = text.split('\n');
    let currentSection = null;
    let currentContent = [];

    for (const line of lines) {
      if (line.startsWith('【一分钟导入】')) {
        if (currentSection) {
          sections.push({ ...currentSection, content: currentContent.join('\n') });
        }
        currentSection = { key: 'intro', title: '一分钟导入' };
        currentContent = [];
      } else if (line.startsWith('【核心防错口诀】')) {
        if (currentSection) {
          sections.push({ ...currentSection, content: currentContent.join('\n') });
        }
        currentSection = { key: 'trick', title: '核心防错口诀' };
        currentContent = [];
      } else if (line.startsWith('【黑板随堂测验】')) {
        if (currentSection) {
          sections.push({ ...currentSection, content: currentContent.join('\n') });
        }
        currentSection = { key: 'quiz', title: '黑板随堂测验' };
        currentContent = [];
      } else {
        currentContent.push(line);
      }
    }
    if (currentSection) {
      sections.push({ ...currentSection, content: currentContent.join('\n') });
    }
    return sections;
  };

  const getSectionIcon = (key) => {
    switch (key) {
      case 'intro': return '⏱️';
      case 'trick': return '🧠';
      case 'quiz': return '📝';
      default: return '📌';
    }
  };

  const sections = displayedText ? parseSections(displayedText) : [];

  return (
    <div className="flex-1 px-5 pt-6 pb-24">
      {/* 页面标题 */}
      <div className="mb-8 anim-slide-up">
        <h1
          className="text-3xl font-bold text-on-surface mb-2"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          跨科急救包
        </h1>
        <p className="text-sm text-on-surface-muted leading-relaxed">
          临时教别的科目？5 分钟生成急救备课卡
        </p>
      </div>

      {/* AI 状态提示 */}
      {useAI && (
        <div className="flex items-center gap-1.5 mb-5 anim-slide-up delay-1">
          <span className="w-1.5 h-1.5 bg-fern-500 rounded-full"></span>
          <span className="text-xs text-on-surface-muted">已接入 AI，将生成真实内容</span>
        </div>
      )}

      {/* 选择区域 */}
      <div className="space-y-5 mb-7">
        {/* 年级选择 */}
        <div className="anim-slide-up delay-1">
          <label
            className="block text-base font-bold text-on-surface mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            选择年级
          </label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-4 py-3 text-lg bg-surface-bright border border-outline rounded-xl appearance-none input-ring outline-none transition-all text-on-surface cursor-pointer"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M2 4l4 4 4-4\' fill=\'none\' stroke=\'%23a69580\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' }}
          >
            {grades.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {/* 科目选择 */}
        <div className="anim-slide-up delay-2">
          <label
            className="block text-base font-bold text-on-surface mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            选择科目
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 text-lg bg-surface-bright border border-outline rounded-xl appearance-none input-ring outline-none transition-all text-on-surface cursor-pointer"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M2 4l4 4 4-4\' fill=\'none\' stroke=\'%23a69580\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' }}
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* 课题输入 */}
        <div className="anim-slide-up delay-3">
          <label
            className="block text-base font-bold text-on-surface mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            课题是什么？
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="例如：分数的初步认识、古诗词鉴赏..."
            rows={2}
            className="w-full px-4 py-3 text-lg bg-surface-bright border border-outline rounded-xl input-ring outline-none transition-all placeholder:text-on-surface-muted resize-none text-on-surface"
          />
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3 mb-7 anim-slide-up delay-4">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className={`flex-1 py-4 px-6 rounded-xl text-lg font-bold transition-all duration-200 flex items-center justify-center gap-2 btn-press ${
            loading
              ? 'bg-surface-dim text-on-surface-muted cursor-not-allowed'
              : 'bg-amber-600 text-white hover:bg-amber-700 active:scale-[0.97]'
          }`}
        >
          <Zap size={20} />
          {loading ? '急救包生成中...' : '生成 5 分钟急救卡'}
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
            <Zap size={40} className="text-amber-400" />
          </div>
          <p
            className="text-lg font-bold text-on-surface px-6 py-3 rounded-full bg-surface-dim"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {useAI ? 'AI 正在备课中...' : '正在紧急备课中...'}
          </p>
          <p className="text-sm text-on-surface-muted mt-3">
            {useAI ? '正在为你生成急救备课卡' : 'AI 正在翻阅教材，为你准备急救方案'}
          </p>
        </div>
      )}

      {/* 结果展示 */}
      {sections.length > 0 && (
        <div className="space-y-4 anim-scale-in">
          {/* 标签 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-surface-dim text-on-surface-variant rounded-full text-sm font-medium">
              {grade}
            </span>
            <span className="px-3 py-1 bg-surface-dim text-on-surface-variant rounded-full text-sm font-medium">
              {subject}
            </span>
            <span className="px-3 py-1 bg-surface-dim text-on-surface-variant rounded-full text-sm font-medium">
              {topic}
            </span>
          </div>

          {/* 各个段落 */}
          {sections.map((section, idx) => {
            const isLast = idx === sections.length - 1;
            return (
              <div
                key={section.key}
                className="paper rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3
                    className="text-lg font-bold text-on-surface"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {getSectionIcon(section.key)} {section.title}
                  </h3>
                  {streamingDone && (
                    <CopyButton text={section.content} />
                  )}
                </div>
                <div className={`text-base text-on-surface-variant leading-relaxed whitespace-pre-line ${
                  !streamingDone && isLast ? 'typing-cursor' : ''
                }`}>
                  {section.content}
                </div>
              </div>
            );
          })}

          {streamingDone && (
            <div className="text-center py-2">
              <p className="text-sm text-on-surface-muted">急救卡生成完毕，祝你上课顺利！</p>
            </div>
          )}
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
