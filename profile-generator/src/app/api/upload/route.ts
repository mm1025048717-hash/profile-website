import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

// 文件上传API
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json(
        { error: '请选择要上传的文件' },
        { status: 400 }
      )
    }

    // 验证文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/markdown',
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: '不支持的文件类型' },
        { status: 400 }
      )
    }

    // 验证文件大小 (10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: '文件大小不能超过10MB' },
        { status: 400 }
      )
    }

    // 生成唯一文件名
    const ext = file.name.split('.').pop()
    const filename = `${uuidv4()}.${ext}`
    
    // 确保上传目录存在
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadDir, { recursive: true })
    
    // 保存文件
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filepath = join(uploadDir, filename)
    await writeFile(filepath, buffer)

    // 提取文本内容（如果是文档）
    let content = ''
    if (file.type === 'text/plain' || file.type === 'text/markdown') {
      content = buffer.toString('utf-8')
    }
    // PDF和Word解析需要额外的库，这里简化处理

    return NextResponse.json({
      success: true,
      data: {
        id: uuidv4(),
        filename: file.name,
        savedAs: filename,
        url: `/uploads/${filename}`,
        type: file.type,
        size: file.size,
        content: content || null
      }
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: '上传失败，请重试', details: String(error) },
      { status: 500 }
    )
  }
}

// 配置允许的请求体大小
export const config = {
  api: {
    bodyParser: false,
  },
}

