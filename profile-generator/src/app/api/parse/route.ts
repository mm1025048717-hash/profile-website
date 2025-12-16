import { NextRequest, NextResponse } from 'next/server'
import { parseContent, generateBio, type ParsedProfile } from '@/lib/ai'

// 文本内容解析API
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { content, generateBioFlag = true } = body

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: '请提供要解析的内容' },
        { status: 400 }
      )
    }

    // 检查DeepSeek API Key
    if (!process.env.DEEPSEEK_API_KEY) {
      // 如果没有配置API Key，返回模拟数据
      const mockProfile: ParsedProfile = {
        name: extractName(content) || '用户',
        title: extractTitle(content) || 'AI产品经理',
        tagline: '专注于创造价值的人',
        bio: content.slice(0, 200) + '...',
        email: extractEmail(content),
        phone: extractPhone(content),
        location: extractLocation(content),
        skills: [
          { name: 'AI产品', category: 'AI/ML', level: 85 },
          { name: '数据分析', category: '数据', level: 80 },
          { name: '项目管理', category: '管理', level: 75 },
        ],
        experiences: [],
        projects: [],
        education: [],
        socialLinks: []
      }

      return NextResponse.json({
        success: true,
        data: mockProfile,
        message: '使用模拟数据（未配置DeepSeek API Key）'
      })
    }

    // 调用DeepSeek AI解析
    const parsedData = await parseContent(content)

    // 如果需要，生成个人简介
    if (generateBioFlag && !parsedData.bio) {
      parsedData.bio = await generateBio(parsedData)
    }

    return NextResponse.json({
      success: true,
      data: parsedData
    })

  } catch (error) {
    console.error('Parse error:', error)
    return NextResponse.json(
      { error: '解析失败，请重试', details: String(error) },
      { status: 500 }
    )
  }
}

// 简单的信息提取函数（备用）
function extractName(text: string): string | null {
  const patterns = [
    /姓名[：:]\s*([^\n,，]+)/,
    /我是\s*([^\n,，。]+)/,
    /^([^\n]{2,4})\s*[,，]/m
  ]
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) return match[1].trim()
  }
  return null
}

function extractTitle(text: string): string | null {
  const patterns = [
    /职位[：:]\s*([^\n,，]+)/,
    /担任\s*([^\n,，]+)/,
    /(产品经理|工程师|设计师|运营|经理|总监|主管)/
  ]
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) return match[1].trim()
  }
  return null
}

function extractEmail(text: string): string | null {
  const match = text.match(/[\w.-]+@[\w.-]+\.\w+/)
  return match ? match[0] : null
}

function extractPhone(text: string): string | null {
  const match = text.match(/1[3-9]\d{9}|\d{3}[-\s]?\d{4}[-\s]?\d{4}/)
  return match ? match[0] : null
}

function extractLocation(text: string): string | null {
  const patterns = [
    /所在地[：:]\s*([^\n,，]+)/,
    /现居[：:]\s*([^\n,，]+)/,
    /(上海|北京|深圳|广州|杭州|成都|武汉|南京|西安|重庆)/
  ]
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) return match[1].trim()
  }
  return null
}
