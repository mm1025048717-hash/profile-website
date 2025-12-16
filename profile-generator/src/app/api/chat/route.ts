import { NextRequest, NextResponse } from 'next/server'
import { answerQuestion, searchKnowledge } from '@/lib/ai'

// AI对话API - 使用DeepSeek
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, profileData, knowledgeChunks = [] } = body

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: '请提供问题' },
        { status: 400 }
      )
    }

    // 检查DeepSeek API Key
    if (!process.env.DEEPSEEK_API_KEY) {
      // 模拟回复
      const mockResponses: Record<string, string> = {
        '经历': `关于工作经历：目前在上海易问数据科技有限公司担任AI产品经理，负责ChatBI等AI+BI产品的规划与落地。之前在FANSAI和云阙智能有过AIGC相关实习经历。`,
        '技能': `核心技能包括：AI产品设计、RAG知识库系统、ChatBI/数据智能、指标口径库建设、移动端信息架构等。熟练使用Cursor、Dify、n8n等AI工具。`,
        '项目': `主要项目：1. ChatBI移动端优化（进行中）- 双路径查询、口径库、权限审计；2. 雅戈尔BI移动端首页模板；3. Agentic BI端到端Demo。`,
        '联系': `联系方式：\n邮箱：1025048717@qq.com\n电话：183-8466-6818\n所在地：上海`,
      }

      let response = '感谢你的提问！'
      const keywords = Object.keys(mockResponses)
      const matchedKeyword = keywords.find(k => question.includes(k))
      
      if (matchedKeyword) {
        response = mockResponses[matchedKeyword]
      } else {
        response = `关于"${question}"的问题：这是一位专注于AI×BI领域的产品经理，擅长将AI能力转化为可落地的产品方案。如果你想了解更多，可以问我关于工作经历、项目经验或技能专长的问题。`
      }

      return NextResponse.json({
        success: true,
        data: {
          answer: response,
          sources: []
        },
        message: '使用模拟回复（未配置DeepSeek API Key）'
      })
    }

    // 从知识库检索相关内容
    let context: string[] = []
    if (knowledgeChunks.length > 0) {
      context = await searchKnowledge(question, knowledgeChunks)
    }

    // 调用DeepSeek AI回答
    const answer = await answerQuestion(question, context, profileData || {})

    return NextResponse.json({
      success: true,
      data: {
        answer,
        sources: context.slice(0, 2) // 返回前2个来源
      }
    })

  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: '回答生成失败，请重试', details: String(error) },
      { status: 500 }
    )
  }
}
