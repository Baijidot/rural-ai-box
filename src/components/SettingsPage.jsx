import { useState, useEffect } from 'react';
import { Eye, EyeOff, Save, Check, AlertCircle, Trash2, Zap } from 'lucide-react';
import { getAIConfig, saveAIConfig } from '../services/ai';

const PRESETS = [
  {
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
  },
  {
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-turbo',
  },
  {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
  {
    name: '本地 Ollama',
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen2.5:7b',
  },
  {
    name: '自定义',
    baseUrl: '',
    model: '',
  },
];

export default function SettingsPage() {
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { success, message }

  useEffect(() => {
    const config = getAIConfig();
    if (config) {
      setBaseUrl(config.baseUrl || '');
      setApiKey(config.apiKey || '');
      setModel(config.model || '');
    }
  }, []);

  const handleSave = () => {
    saveAIConfig({ baseUrl, apiKey, model });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    setBaseUrl('');
    setApiKey('');
    setModel('');
    localStorage.removeItem('rural-ai-box-config');
    setTestResult(null);
  };

  const handlePreset = (preset) => {
    if (preset.baseUrl) {
      setBaseUrl(preset.baseUrl);
      setModel(preset.model);
    }
  };

  const handleTest = async () => {
    if (!baseUrl || !apiKey) {
      setTestResult({ success: false, message: '请先填写 API 地址和密钥' });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      let url = baseUrl.replace(/\/+$/, '');
      if (!url.endsWith('/v1')) url += '/v1';
      url += '/chat/completions';

      const modelName = model || 'gpt-3.5-turbo';

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: '请回复"连接成功"四个字' }],
          max_tokens: 20,
          stream: false,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || '';
        setTestResult({
          success: true,
          message: `连接成功！模型回复：${reply}`,
        });
      } else {
        const errorText = await response.text().catch(() => '');
        setTestResult({
          success: false,
          message: `连接失败 (${response.status}): ${errorText.slice(0, 100)}`,
        });
      }
    } catch (err) {
      setTestResult({
        success: false,
        message: `连接失败: ${err.message}`,
      });
    } finally {
      setTesting(false);
    }
  };

  const isConfigured = baseUrl && apiKey;

  return (
    <div className="flex-1 px-5 pt-6 pb-24">
      {/* 页面标题 */}
      <div className="mb-6">
        <h1
          className="text-2xl font-bold text-on-surface mb-1"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          AI 接口设置
        </h1>
        <p className="text-sm text-on-surface-muted">
          配置你的 AI 接口，让应用真正拥有智能
        </p>
      </div>

      {/* 当前状态 */}
      <div className="flex items-center gap-2 mb-6">
        <span className={`w-2.5 h-2.5 rounded-full ${isConfigured ? 'bg-fern-500' : 'bg-amber-400'}`}></span>
        <span className={`text-sm font-medium ${isConfigured ? 'text-fern-700' : 'text-amber-700'}`}>
          {isConfigured ? 'AI 接口已配置' : '尚未配置 AI 接口'}
        </span>
      </div>
      {!isConfigured && (
        <p className="text-xs text-on-surface-muted -mt-4 mb-6">
          未配置时将使用内置示例数据
        </p>
      )}

      {/* 快速预设 */}
      <div className="mb-6">
        <label className="block text-base font-bold text-on-surface mb-2">
          快速预设
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => handlePreset(preset)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                baseUrl === preset.baseUrl
                  ? 'bg-soil-100 border border-outline text-on-surface'
                  : 'bg-surface-bright border border-outline text-on-surface-variant hover:bg-soil-50'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* API 配置表单 */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-base font-bold text-on-surface mb-2">
            API 地址 (Base URL)
          </label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.deepseek.com/v1"
            className="input-ring w-full px-4 py-3 text-base bg-surface"
          />
          <p className="text-xs text-on-surface-muted mt-1">
            OpenAI 兼容格式的 API 地址，如 DeepSeek、通义千问、Ollama 等
          </p>
        </div>

        <div>
          <label className="block text-base font-bold text-on-surface mb-2">
            API 密钥 (Key)
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxx"
              className="input-ring w-full px-4 py-3 pr-12 text-base bg-surface"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-on-surface-muted hover:text-on-surface"
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-on-surface-muted mt-1">
            密钥仅保存在你的浏览器本地，不会上传到任何服务器
          </p>
        </div>

        <div>
          <label className="block text-base font-bold text-on-surface mb-2">
            模型名称
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="deepseek-chat / qwen-turbo / gpt-4o-mini"
            className="input-ring w-full px-4 py-3 text-base bg-surface"
          />
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="space-y-3 mb-6">
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className={`btn-press flex-1 py-3 px-6 rounded-xl text-base font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
              saved
                ? 'bg-fern-600 text-white'
                : 'bg-soil-900 text-soil-50 shadow-lg hover:bg-soil-800 active:scale-[0.97]'
            }`}
          >
            {saved ? (
              <>
                <Check size={18} />
                已保存
              </>
            ) : (
              <>
                <Save size={18} />
                保存配置
              </>
            )}
          </button>
          <button
            onClick={handleTest}
            disabled={testing}
            className="btn-press flex-1 py-3 px-6 rounded-xl text-base font-bold bg-fern-600 text-white shadow-lg hover:bg-fern-700 active:scale-[0.97] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Zap size={18} />
            {testing ? '测试中...' : '测试连接'}
          </button>
        </div>

        {isConfigured && (
          <button
            onClick={handleClear}
            className="btn-press w-full py-3 px-6 rounded-xl text-base font-medium bg-transparent border border-blush-300 text-blush-500 hover:bg-blush-50 active:scale-[0.97] transition-all flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            清除配置
          </button>
        )}
      </div>

      {/* 测试结果 */}
      {testResult && (
        <div className={`rounded-2xl p-4 border anim-scale-in ${
          testResult.success
            ? 'bg-fern-50 border-fern-200'
            : 'bg-blush-50 border-blush-200'
        }`}>
          <div className="flex items-start gap-2">
            {testResult.success ? (
              <Check className="text-fern-600 mt-0.5 flex-shrink-0" size={18} />
            ) : (
              <AlertCircle className="text-blush-500 mt-0.5 flex-shrink-0" size={18} />
            )}
            <p className={`text-sm leading-relaxed ${
              testResult.success ? 'text-fern-700' : 'text-blush-600'
            }`}>
              {testResult.message}
            </p>
          </div>
        </div>
      )}

      {/* 使用说明 */}
      <div className="mt-8 bg-surface-dim rounded-2xl p-4">
        <h3 className="text-base font-bold text-on-surface mb-2">
          使用说明
        </h3>
        <div className="space-y-2 text-sm text-on-surface-variant leading-relaxed">
          <p>1. 选择一个预设或手动填写 API 地址和密钥</p>
          <p>2. 点击「测试连接」确认接口可用</p>
          <p>3. 点击「保存配置」，配置会保存在浏览器本地</p>
          <p>4. 返回功能页面即可使用真实 AI 生成内容</p>
          <p className="text-on-surface-muted mt-2">支持任何 OpenAI 兼容协议的接口</p>
        </div>
      </div>
    </div>
  );
}
