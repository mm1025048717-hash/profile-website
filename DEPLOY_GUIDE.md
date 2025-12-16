# 🚀 GitHub 自动部署指南

## 步骤 1: 登录 GitHub CLI

在终端运行：
```bash
gh auth login
```
选择：
- GitHub.com
- HTTPS
- Yes (authenticate with browser)
- Login with a web browser

## 步骤 2: 创建 GitHub 仓库并推送

```bash
# 创建新的 GitHub 仓库（公开）
gh repo create profile-website --public --source=. --remote=origin --push

# 或者创建私有仓库
gh repo create profile-website --private --source=. --remote=origin --push
```

## 步骤 3: 配置 Vercel 自动部署（Next.js 应用）

### 方法 A: 使用 Vercel 官网（推荐，最简单）

1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击 "Add New Project"
3. 导入你的 GitHub 仓库
4. 设置项目根目录为 `profile-generator`
5. 添加环境变量（如 `DATABASE_URL`、`OPENAI_API_KEY` 等）
6. 点击 Deploy

之后每次推送代码，Vercel 会自动部署！

### 方法 B: 使用 GitHub Actions

如果选择使用 GitHub Actions 部署到 Vercel：

1. 在 [Vercel](https://vercel.com/account/tokens) 创建 Token
2. 获取 Vercel Project ID 和 Org ID:
   ```bash
   cd profile-generator
   npx vercel link
   # 查看 .vercel/project.json 获取 projectId 和 orgId
   ```
3. 在 GitHub 仓库设置 Secrets:
   - `VERCEL_TOKEN`: 你的 Vercel Token
   - `VERCEL_ORG_ID`: 从 .vercel/project.json
   - `VERCEL_PROJECT_ID`: 从 .vercel/project.json

## 步骤 4: 配置 GitHub Pages（静态网站）

静态网站 `陈宣任自我介绍官网` 会自动部署到 GitHub Pages：

1. 进入 GitHub 仓库 Settings
2. 点击 "Pages"
3. Source 选择 "GitHub Actions"
4. 推送代码后会自动部署

访问地址: `https://<你的用户名>.github.io/profile-website/`

## 常用 Git 命令

```bash
# 查看状态
git status

# 添加更改
git add .

# 提交
git commit -m "更新描述"

# 推送到 GitHub
git push

# 拉取最新代码
git pull
```

## 环境变量说明

在 Vercel 中需要设置以下环境变量：

| 变量名 | 说明 |
|--------|------|
| `DATABASE_URL` | 数据库连接字符串 |
| `OPENAI_API_KEY` | OpenAI API 密钥 |

## 📌 注意事项

1. **不要提交敏感信息**: `.env` 文件已在 `.gitignore` 中忽略
2. **数据库**: 生产环境建议使用 Vercel Postgres 或 PlanetScale
3. **域名**: 可以在 Vercel 中配置自定义域名

