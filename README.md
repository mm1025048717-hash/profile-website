# 🤖 ProfileAI

> 上传简历 PDF，一键生成具备 AI 智能问答的个人官网

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)

---

## ✨ 产品简介

ProfileAI 是一款革命性的个人品牌构建工具，让你告别静态简历，拥抱智能时代。

**核心功能：**

- 🔄 **智能解析** - 上传 PDF/Markdown 简历，AI 自动提取关键信息
- 🧠 **RAG 问答** - 基于你的经历构建知识库，让 AI 24/7 代你回答问题
- 🎨 **多款模板** - 产品经理、工程师、设计师等多种职业模板
- ⚡ **一键部署** - 生成的官网可直接部署至 Vercel Edge Network

---

## 🛠️ 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 + React 19 |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS 4 |
| 数据库 | Prisma + SQLite |
| AI | DeepSeek / OpenAI |
| 动画 | Framer Motion |
| UI 组件 | Radix UI + shadcn/ui |

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 pnpm

### 安装步骤

```bash
# 1. 克隆仓库
git clone https://github.com/mm1025048717-hash/profile-website.git
cd profile-website/profile-generator

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入你的 API Key

# 4. 初始化数据库
npm run db:push

# 5. 启动开发服务器
npm run dev
```

访问 http://localhost:3000 查看应用。

---

## ⚙️ 环境变量

在 `.env` 文件中配置以下变量：

```env
# 数据库连接
DATABASE_URL="file:./dev.db"

# AI API Key (选择其一)
OPENAI_API_KEY="sk-xxx"
DEEPSEEK_API_KEY="sk-xxx"
```

---

## 📁 项目结构

```
profile-generator/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/             # API 路由
│   │   │   ├── chat/        # AI 对话接口
│   │   │   ├── parse/       # 简历解析接口
│   │   │   └── upload/      # 文件上传接口
│   │   ├── create/          # 创建页面
│   │   ├── profile/[id]/    # 个人主页
│   │   └── page.tsx         # 首页
│   ├── components/          # React 组件
│   │   └── ui/              # UI 组件库
│   └── lib/                 # 工具函数
│       ├── ai.ts            # AI 相关
│       ├── db.ts            # 数据库
│       └── store.ts         # 状态管理
├── prisma/
│   └── schema.prisma        # 数据库模型
└── public/                  # 静态资源
```

---

## 📜 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 运行生产服务器 |
| `npm run lint` | 代码检查 |
| `npm run db:push` | 同步数据库 |
| `npm run db:studio` | 打开 Prisma Studio |

---

## 🌐 部署

### Vercel 部署（推荐）

1. Fork 本仓库
2. 在 [Vercel](https://vercel.com) 导入项目
3. 设置 Root Directory 为 `profile-generator`
4. 配置环境变量
5. 点击 Deploy

### Docker 部署

```bash
docker build -t profileai .
docker run -p 3000:3000 profileai
```

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

---

## 📄 开源协议

MIT License © 2025 ProfileAI

---

<p align="center">
  <b>Designed in Shanghai 🇨🇳</b>
</p>

