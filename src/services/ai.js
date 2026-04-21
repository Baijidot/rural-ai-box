/**
 * AI 服务层 - 兼容 OpenAI 协议的流式 API 调用
 * 支持任何 OpenAI 兼容接口（DeepSeek、通义千问、Ollama 等）
 */

const STORAGE_KEY = 'rural-ai-box-config';

// 从 localStorage 读取配置
export function getAIConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

// 保存配置到 localStorage
export function saveAIConfig(config) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

// 检查是否已配置 AI
export function isAIConfigured() {
  const config = getAIConfig();
  return config && config.apiKey && config.baseUrl;
}

/**
 * 流式调用 OpenAI 兼容 API
 * @param {Array} messages - [{role, content}]
 * @param {function} onChunk - 每收到一段文本时的回调 (text: string) => void
 * @param {function} onDone - 完成时的回调 (fullText: string) => void
 * @param {function} onError - 错误时的回调 (error: Error) => void
 * @param {AbortSignal} [signal] - 可选的取消信号
 */
export async function streamChat({ messages, onChunk, onDone, onError, signal }) {
  const config = getAIConfig();

  if (!config || !config.apiKey || !config.baseUrl) {
    onError(new Error('请先在设置中配置 AI 接口'));
    return;
  }

  // 清理 baseUrl，去掉末尾斜杠
  let baseUrl = config.baseUrl.replace(/\/+$/, '');
  // 如果用户没有加 /v1 路径，自动补上
  if (!baseUrl.endsWith('/v1')) {
    baseUrl += '/v1';
  }

  const url = `${baseUrl}/chat/completions`;
  const model = config.model || 'gpt-3.5-turbo';

  let fullText = '';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      }),
      signal,
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw new Error(`API 请求失败 (${response.status}): ${errorBody || response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // 按 SSE 格式解析（data: ...\n\n）
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // 最后一行可能不完整，保留

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;

        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            fullText += content;
            onChunk(fullText);
          }
        } catch {
          // 忽略解析失败的行
        }
      }
    }

    onDone(fullText);
  } catch (err) {
    if (err.name === 'AbortError') {
      onDone(fullText);
      return;
    }
    onError(err);
  }
}

/**
 * 非流式调用（备用）
 */
export async function chat({ messages, signal }) {
  const config = getAIConfig();

  if (!config || !config.apiKey || !config.baseUrl) {
    throw new Error('请先在设置中配置 AI 接口');
  }

  let baseUrl = config.baseUrl.replace(/\/+$/, '');
  if (!baseUrl.endsWith('/v1')) {
    baseUrl += '/v1';
  }

  const url = `${baseUrl}/chat/completions`;
  const model = config.model || 'gpt-3.5-turbo';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
    signal,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`API 请求失败 (${response.status}): ${errorBody || response.statusText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}
