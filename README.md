# 🌱 泥土百宝箱 (Rural AI Box)

> 万物皆教具，就地取材 —— 专为乡村教师设计的 AI 备课助手

## 📖 项目简介

「泥土百宝箱」是一款移动端优先的 Web 应用，面向资源匮乏的乡村教师，提供 AI 驱动的备课辅助工具。核心理念是**"万物皆教具"**和**"就地取材"**，帮助教师用废旧物品设计有趣的课堂实验，快速应对跨科教学，以及生成温暖的学生表扬话术。

### 设计理念

- 🎯 **大字体、高对比度** —— 适配老旧智能手机
- 🎨 **暖色调 UI** —— 大地色 + 护眼绿，长时间使用不疲劳
- 👆 **操作极简** —— 大按钮、大卡片、底部导航，零学习成本
- 🔄 **流式输出** —— 模拟 AI 逐字生成，体验流畅自然

---

## ✨ 功能模块

### 🪄 万物皆教具（核心主打）

输入知识点（如"大气压强"）和手边废旧物品（如"矿泉水瓶、硬纸板"），AI 自动设计出完整的课堂实验方案，包括：

- 实验名称
- 所需材料清单
- 分步操作指南
- 给老师的大白话讲解话术

### 🎒 跨科急救包

临时被安排教别的科目？输入年级、科目和课题，5 分钟生成急救备课卡：

- 一分钟趣味导入
- 核心防错口诀（押韵易记）
- 黑板随堂测验（3 道题）

### 💌 微光表扬信

记录学生的微小进步，AI 生成 3 种不同风格的表扬话术：

- 🌱 鼓励尝试型 —— 强调过程比结果重要
- 💪 肯定勇气型 —— 适合当众表扬
- 🌈 温和引导型 —— 温柔地引导学生继续进步

每条话术都支持一键复制。

---

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| [React](https://react.dev/) | 前端框架 |
| [Vite](https://vite.dev/) | 构建工具 |
| [Tailwind CSS v4](https://tailwindcss.com/) | 样式框架 |
| [Lucide React](https://lucide.dev/) | 图标库 |

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 1. 进入项目目录
cd rural-ai-box

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev

# 4. 在浏览器中打开 http://localhost:5173
```

### 生产构建

```bash
npm run build
```

构建产物在 `dist/` 目录下，可部署到任何静态文件服务器。

---

## ⚙️ AI 接口配置

应用支持任何兼容 **OpenAI 协议** 的 AI 接口（DeepSeek、通义千问、OpenAI、本地 Ollama 等）。

### 配置步骤

1. 点击底部导航栏的 **「设置」**
2. 选择快速预设（DeepSeek / 通义千问 / OpenAI / 本地 Ollama）或手动填写
3. 填写 **API 地址**（Base URL）
4. 填写 **API 密钥**（API Key）
5. 填写 **模型名称**（如 `deepseek-chat`）
6. 点击 **「测试连接」** 验证可用性
7. 点击 **「保存配置」**

### 快速预设

| 服务商 | API 地址 | 模型名称 |
|--------|----------|----------|
| DeepSeek | `https://api.deepseek.com/v1` | `deepseek-chat` |
| 通义千问 | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `qwen-turbo` |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |
| 本地 Ollama | `http://localhost:11434/v1` | `qwen2.5:7b` |

> 💡 **安全提示**：API 密钥仅保存在浏览器本地（localStorage），不会上传到任何服务器。

### 未配置 AI 时

如果未配置 AI 接口，应用会自动使用内置的 Mock 示例数据，不影响功能演示。

---

## 📁 项目结构

```
rural-ai-box/
├── index.html                          # HTML 入口（移动端优化）
├── vite.config.js                      # Vite + Tailwind CSS 配置
├── package.json
├── src/
│   ├── main.jsx                        # React 入口
│   ├── index.css                       # Tailwind 主题 + 自定义动画
│   ├── App.jsx                         # 主应用（底部导航 + 视图切换）
│   ├── services/
│   │   ├── ai.js                       # AI 服务层（OpenAI 协议 + SSE 流式）
│   │   └── prompts.js                  # System Prompt + 消息构建器
│   ├── data/
│   │   └── mockData.js                 # Mock 示例数据
│   ├── hooks/
│   │   └── useStreaming.js             # 流式输出 Hook
│   └── components/
│       ├── BottomNav.jsx               # 底部导航栏
│       ├── HomePage.jsx                # 首页（大卡片入口）
│       ├── TeachingAidPage.jsx         # 万物皆教具
│       ├── EmergencyKitPage.jsx        # 跨科急救包
│       ├── PraisePage.jsx              # 微光表扬信
│       └── SettingsPage.jsx            # AI 接口设置
└── dist/                               # 生产构建产物
```

---

## 📱 浏览器兼容性

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 80+ |
| Safari | 14+ |
| Firefox | 80+ |
| 微信内置浏览器 | 支持 |

> 推荐使用 Chrome 或 Safari 以获得最佳体验。

---

## 📄 License

MIT License

---

## 🙏 致谢

- 献给每一位在乡村教育一线默默耕耘的老师
- 愿每一个孩子都能被看见、被鼓励、被温柔以待
