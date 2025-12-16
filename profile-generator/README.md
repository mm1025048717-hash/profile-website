# ProfileAI - AI驱动的个人网站生成器

一个基于 Next.js 15 + React 19 的全栈AI产品，让用户上传简历或个人信息，AI自动解析并生成专业的个人网站。

## ✨ 功能特性

- 🔥 **智能文档解析** - 支持PDF、Word、TXT、Markdown格式，AI自动提取结构化信息
- 🖼️ **多模态支持** - 图片画廊、视频嵌入、社交媒体链接整合
- 🤖 **RAG知识库** - 基于向量检索的AI对话，访客可与数字分身交互
- 🎨 **多主题模板** - 科技蓝、创意橙、商务黑等多种风格
- 📱 **响应式设计** - 完美适配桌面和移动端
- ⚡ **实时预览** - 边编辑边预览，所见即所得

## 🛠️ 技术栈

- **前端框架**: Next.js 15 (App Router) + React 19
- **样式**: Tailwind CSS v4 + shadcn/ui
- **动画**: Framer Motion
- **状态管理**: Zustand
- **数据库**: SQLite + Prisma ORM
- **AI**: DeepSeek V3.2 (兼容OpenAI SDK)
- **文件处理**: react-dropzone + pdf-parse

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env.local` 文件：

```env
# DeepSeek API配置
# 文档: https://api-docs.deepseek.com/zh-cn/
DEEPSEEK_API_KEY=sk-your-deepseek-api-key

# 数据库
DATABASE_URL="file:./dev.db"

# 应用配置
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> 💡 本项目使用 [DeepSeek API](https://api-docs.deepseek.com/zh-cn/)，与OpenAI SDK完全兼容，价格更优惠！

### 3. 初始化数据库

```bash
npm run db:push
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

## 📁 项目结构

```
profile-generator/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # 产品首页
│   │   ├── upload/            # 上传页面
│   │   ├── process/           # AI解析页面
│   │   ├── profile/[id]/      # 生成的个人网站
│   │   └── api/               # API路由
│   │       ├── upload/        # 文件上传
│   │       ├── parse/         # AI解析
│   │       └── chat/          # AI对话
│   ├── components/
│   │   └── ui/                # shadcn/ui组件
│   └── lib/
│       ├── ai.ts              # AI解析逻辑
│       ├── db.ts              # 数据库连接
│       ├── store.ts           # Zustand状态
│       └── utils.ts           # 工具函数
├── prisma/
│   └── schema.prisma          # 数据库模型
└── public/
    └── uploads/               # 上传文件存储
```

## 🔧 API接口

### POST /api/upload
文件上传接口，支持PDF、Word、图片等格式。

### POST /api/parse
AI内容解析接口，提取结构化信息。

### POST /api/chat
AI对话接口，基于RAG知识库回答问题。

## 📊 数据模型

- **Profile** - 用户个人资料
- **SocialLink** - 社交媒体链接
- **Experience** - 工作经历
- **Project** - 项目经历
- **Skill** - 技能标签
- **Education** - 教育背景
- **Media** - 媒体资源
- **Document** - 上传文档
- **KnowledgeChunk** - RAG知识块

## 🎯 使用流程

1. **上传信息** - 上传简历文档或直接填写表单
2. **AI解析** - 系统自动分析并提取结构化数据
3. **预览编辑** - 选择模板、调整内容
4. **一键发布** - 获取专属链接，随时分享

## 🔐 环境要求

- Node.js 18+
- npm 或 pnpm
- DeepSeek API Key（可选，无Key时使用模拟数据）

## 🤖 AI服务说明

本项目使用 [DeepSeek API](https://api-docs.deepseek.com/zh-cn/)：

- **模型**: `deepseek-chat` (DeepSeek-V3.2 非思考模式)
- **兼容性**: 100% 兼容 OpenAI SDK
- **价格**: 比 OpenAI 便宜 90%+
- **性能**: 中文理解能力优秀

获取API Key: https://platform.deepseek.com/api_keys

## 📝 开发计划

- [ ] 支持更多文档格式
- [ ] 添加更多主题模板
- [ ] 支持自定义域名
- [ ] 添加访问统计
- [ ] 支持PDF导出
- [ ] 多语言支持

## 📄 License

MIT License

---

Made with ❤️ by ProfileAI Team
