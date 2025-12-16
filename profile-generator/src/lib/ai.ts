import OpenAI from 'openai'

// 初始化DeepSeek客户端（兼容OpenAI SDK）
// 参考文档: https://api-docs.deepseek.com/zh-cn/
const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com', // DeepSeek API地址
})

// 使用的模型
// deepseek-chat: DeepSeek-V3.2 非思考模式
// deepseek-reasoner: DeepSeek-V3.2 思考模式
const CHAT_MODEL = 'deepseek-chat'

// 解析简历/个人信息的提示词
const PARSE_PROMPT = `你是一个专业的简历和个人信息解析助手。请从用户提供的文本中提取结构化信息。

请以JSON格式返回以下字段：
{
  "name": "姓名",
  "title": "职位/头衔",
  "tagline": "一句话定位（不超过50字）",
  "bio": "个人简介（100-200字）",
  "email": "邮箱",
  "phone": "电话",
  "location": "所在地",
  "skills": [
    { "name": "技能名", "category": "分类", "level": 80 }
  ],
  "experiences": [
    {
      "company": "公司名",
      "title": "职位",
      "location": "地点",
      "startDate": "2024-01",
      "endDate": "2025-01",
      "isCurrent": false,
      "description": "工作描述",
      "highlights": ["亮点1", "亮点2"]
    }
  ],
  "projects": [
    {
      "title": "项目名",
      "description": "项目描述",
      "tags": ["标签1", "标签2"],
      "status": "completed"
    }
  ],
  "education": [
    {
      "school": "学校名",
      "degree": "学位",
      "field": "专业",
      "startDate": "2018-09",
      "endDate": "2022-06"
    }
  ],
  "socialLinks": [
    { "platform": "github", "url": "https://github.com/xxx" }
  ]
}

注意：
1. 日期格式统一为 YYYY-MM
2. 技能等级为0-100的整数
3. 如果某字段信息不存在，返回null
4. 只返回JSON，不要其他文字`

// 解析用户上传的内容
export async function parseContent(content: string): Promise<ParsedProfile> {
  try {
    const response = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { role: 'system', content: PARSE_PROMPT },
        { role: 'user', content: `请解析以下内容：\n\n${content}` }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })

    const result = response.choices[0]?.message?.content
    if (!result) throw new Error('No response from AI')
    
    return JSON.parse(result) as ParsedProfile
  } catch (error) {
    console.error('AI parsing error:', error)
    throw new Error('Failed to parse content with AI')
  }
}

// 生成个人简介
export async function generateBio(profile: Partial<ParsedProfile>): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { 
          role: 'system', 
          content: '你是一个专业的文案撰写助手。请根据用户的个人信息，生成一段吸引人的个人简介（150-250字）。风格：专业但不失亲和力，突出核心优势和差异化价值。' 
        },
        { 
          role: 'user', 
          content: `请根据以下信息生成个人简介：\n${JSON.stringify(profile, null, 2)}` 
        }
      ],
      temperature: 0.7,
    })

    return response.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('Bio generation error:', error)
    throw new Error('Failed to generate bio')
  }
}

// 生成知识库块的向量嵌入
// 注意：DeepSeek暂不支持Embedding API，这里使用简单的文本匹配
export async function generateEmbedding(text: string): Promise<number[]> {
  // DeepSeek目前不提供embedding接口，返回空数组
  // 后续可接入其他embedding服务
  console.log('Note: DeepSeek does not provide embedding API, using text matching instead')
  return []
}

// RAG检索相关内容（使用关键词匹配替代向量检索）
export async function searchKnowledge(
  query: string, 
  chunks: { content: string; embedding?: number[] }[]
): Promise<string[]> {
  // 简单的关键词匹配
  const queryWords = query.toLowerCase().split(/\s+/)
  
  const scored = chunks.map(chunk => {
    const content = chunk.content.toLowerCase()
    let score = 0
    for (const word of queryWords) {
      if (content.includes(word)) {
        score += 1
      }
    }
    return { content: chunk.content, score }
  })
  
  // 返回最相关的3个块
  return scored
    .sort((a, b) => b.score - a.score)
    .filter(item => item.score > 0)
    .slice(0, 3)
    .map(item => item.content)
}

// 基于RAG回答问题
export async function answerQuestion(
  question: string,
  context: string[],
  profileData: Partial<ParsedProfile>
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { 
          role: 'system', 
          content: `你是一个个人助手，代表用户回答访客的问题。使用友好专业的语气。

以下是用户的基本信息：
${JSON.stringify(profileData, null, 2)}

以下是相关的知识库内容：
${context.length > 0 ? context.join('\n\n---\n\n') : '暂无额外信息'}

请基于以上信息回答问题。如果信息不足，请礼貌地告知访客。` 
        },
        { role: 'user', content: question }
      ],
      temperature: 0.5,
    })

    return response.choices[0]?.message?.content || '抱歉，我暂时无法回答这个问题。'
  } catch (error) {
    console.error('Answer generation error:', error)
    throw new Error('Failed to generate answer')
  }
}

// 余弦相似度计算（保留，以备后用）
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0
  
  let dotProduct = 0
  let normA = 0
  let normB = 0
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  
  if (normA === 0 || normB === 0) return 0
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

// 类型定义
export interface ParsedProfile {
  name: string | null
  title: string | null
  tagline: string | null
  bio: string | null
  email: string | null
  phone: string | null
  location: string | null
  skills: Array<{
    name: string
    category: string | null
    level: number
  }> | null
  experiences: Array<{
    company: string
    title: string
    location: string | null
    startDate: string
    endDate: string | null
    isCurrent: boolean
    description: string | null
    highlights: string[] | null
  }> | null
  projects: Array<{
    title: string
    description: string | null
    url: string | null
    tags: string[] | null
    status: string
  }> | null
  education: Array<{
    school: string
    degree: string | null
    field: string | null
    startDate: string | null
    endDate: string | null
  }> | null
  socialLinks: Array<{
    platform: string
    url: string
  }> | null
}
