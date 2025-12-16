'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'

// --- 组件：模式选择卡片 (瑞士风格) ---
const ModeCard = ({ 
  title, 
  desc, 
  onClick, 
  delay,
  tag
}: { 
  title: string, 
  desc: string, 
  onClick: () => void, 
  delay: number,
  tag: string
}) => (
  <motion.button
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    onClick={onClick}
    className="group relative flex flex-col items-start p-10 bg-white border border-[#e5e5e5] hover:border-[#0071e3] transition-all duration-300 text-left w-full md:w-[420px] h-[280px] justify-between"
  >
    <div className="w-full">
      <div className="text-[11px] font-bold text-[#0071e3] mb-5 uppercase tracking-widest">{tag}</div>
      <h3 className="text-[24px] font-semibold text-[#1d1d1f] mb-3 tracking-tight leading-tight group-hover:text-[#0071e3] transition-colors">
        {title}
      </h3>
      <p className="text-[14px] text-[#86868b] leading-relaxed font-normal tracking-wide max-w-[95%]">
        {desc}
      </p>
    </div>
    
    <div className="w-full h-px bg-[#f5f5f7] group-hover:bg-[#0071e3]/20 transition-colors mt-auto mb-5" />
    
    <div className="text-[13px] font-medium text-[#1d1d1f] group-hover:text-[#0071e3] transition-colors flex items-center justify-between w-full tracking-wide">
      <span>选择此模式</span>
      <span className="opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">→</span>
    </div>
  </motion.button>
)

// --- 组件：资产上传小部件 (纯文字版) ---
const AssetWidget = ({ 
  title, 
  count, 
  active,
  onClick 
}: { 
  title: string, 
  count: number, 
  active?: boolean,
  onClick: () => void 
}) => (
  <button 
    onClick={onClick}
    className={`
      flex items-center justify-between p-4 border-b transition-all duration-200 w-full group
      ${active 
        ? 'bg-[#f5f5f7] border-[#e5e5e5]' 
        : 'bg-white border-[#f5f5f7] hover:bg-[#fafafa]'
      }
    `}
  >
    <div className="flex flex-col items-start gap-1">
      <div className={`text-[13px] font-medium tracking-wide ${active ? 'text-[#0071e3]' : 'text-[#1d1d1f]'}`}>{title}</div>
      <div className="text-[10px] text-[#86868b] uppercase tracking-wider">{count > 0 ? `${count} ITEMS` : 'EMPTY'}</div>
    </div>
    <div className={`w-1.5 h-1.5 rounded-full ${count > 0 ? 'bg-[#0071e3]' : 'bg-[#e5e5e5]'}`} />
  </button>
)

export default function CreatePage() {
  const router = useRouter()
  const { addFile, addMediaFile, setProfile } = useAppStore()
  
  // 状态管理
  const [mode, setMode] = useState<'select' | 'chat' | 'upload' | null>(null)
  const [messages, setMessages] = useState<{role: 'ai'|'user', content: string}[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [activeAssetPanel, setActiveAssetPanel] = useState<'doc' | 'media' | 'link' | null>(null)
  
  // 资产计数
  const [assetCounts, setAssetCounts] = useState({ doc: 0, media: 0, link: 0 })

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 滚动到底部
  useEffect(() => {
    if (mode === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, mode])

  // AI 消息发送器
  const sendAiMessage = (text: string, delay = 1000) => {
    setIsTyping(true)
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'ai', content: text }])
      setIsTyping(false)
    }, delay)
  }

  // 选择模式：AI 深度访谈
  const startChatMode = () => {
    setMode('chat')
    setMessages([])
    // 开场白
    sendAiMessage("你好。我是你的数字分身架构师。\n\n我们将通过对话构建你的知识库。在此过程中，请随时使用右侧的「资产列表」上传简历或作品。\n\n首先，请告诉我：你目前的职业角色是什么？", 800)
  }

  // 选择模式：高效上传
  const startUploadMode = () => {
    router.push('/upload')
  }

  // 处理发送消息
  const handleSendMessage = () => {
    if (!inputValue.trim()) return
    const text = inputValue
    setInputValue('')
    setMessages(prev => [...prev, { role: 'user', content: text }])

    // 简单的关键词触发逻辑 (模拟 AI 引导)
    setTimeout(() => {
      if (text.includes('设计师') || text.includes('作品')) {
        sendAiMessage("了解。对于创意类角色，视觉资产至关重要。建议在右侧「图片/视频」区域上传代表作，系统将自动提取风格特征。\n\n你有在线作品集链接吗？")
        setActiveAssetPanel('media') // 自动打开侧边栏
      } else if (text.includes('简历') || text.includes('文档')) {
        sendAiMessage("收到。请将 PDF 简历拖入右侧「文档」区域，我将开始解析经历时间轴。")
        setActiveAssetPanel('doc')
      } else {
        sendAiMessage("明白。\n\n除了常规经历，你是否有一个最具代表性的项目（Hero Project）？请简单描述它的背景与你的核心贡献。")
      }
    }, 1500)
  }

  // 模拟文件上传
  const handleFileUpload = (type: 'doc' | 'media') => {
    // 实际场景会触发 input file
    const id = uuidv4()
    if (type === 'doc') {
      setAssetCounts(prev => ({ ...prev, doc: prev.doc + 1 }))
      toast.success("文档已添加")
    } else {
      setAssetCounts(prev => ({ ...prev, media: prev.media + 1 }))
      toast.success("媒体已添加")
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#1d1d1f] font-sans selection:bg-[#0071e3] selection:text-white overflow-hidden relative">
      
      {/* 顶部导航 (极简) */}
      <header className="fixed top-0 inset-x-0 h-[64px] bg-white/95 backdrop-blur-md border-b border-[#f5f5f7] flex items-center justify-between px-8 z-50">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => router.push('/')}>
           <div className="w-4 h-4 bg-[#1d1d1f] group-hover:bg-[#0071e3] transition-colors" />
           <span className="font-bold tracking-tight text-[14px]">ProfileAI Workbench</span>
        </div>
        <button onClick={() => router.push('/')} className="w-8 h-8 flex items-center justify-center hover:bg-[#f5f5f7] transition-colors">
          <span className="text-xl leading-none">×</span>
        </button>
      </header>

      {/* 模式选择界面 (初始状态) */}
      <AnimatePresence>
        {!mode && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6 z-40 bg-white"
          >
            <div className="relative text-center mb-16 space-y-5 max-w-2xl">
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8 }}
                 className="text-[11px] font-bold text-[#0071e3] uppercase tracking-[0.2em]"
               >
                 INITIALIZATION
               </motion.div>
               <motion.h1 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8, delay: 0.1 }}
                 className="text-4xl md:text-6xl font-semibold tracking-tight text-[#1d1d1f]"
               >
                 构建方式
               </motion.h1>
            </div>
            
            <div className="flex flex-col lg:flex-row gap-0 lg:gap-6 w-full justify-center items-center">
              <ModeCard 
                tag="Interactive"
                title="AI 深度挖掘" 
                desc="不确定如何开始？让 AI 像专业采访者一样引导你，通过对话构建你的数字分身。"
                delay={0.2}
                onClick={startChatMode}
              />
              <ModeCard 
                tag="Fast Track"
                title="高效上传模式" 
                desc="已有完善的 PDF 简历或作品集？直接上传，系统自动解析并生成网站。"
                delay={0.3}
                onClick={startUploadMode}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* 聊天工作台界面 */}
      {mode === 'chat' && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="absolute inset-0 pt-[64px] flex bg-white"
        >
          {/* 左侧：对话区域 */}
          <div className="flex-1 flex flex-col relative bg-white">
             <div className="flex-1 overflow-y-auto p-8 md:p-20 space-y-12 scroll-smooth">
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-6 ${msg.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {msg.role === 'ai' && (
                      <div className="w-8 h-8 bg-[#1d1d1f] text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 tracking-widest">
                        AI
                      </div>
                    )}
                    <div className={`
                      max-w-[80%] text-[16px] leading-relaxed font-medium
                      ${msg.role === 'user' 
                        ? 'text-[#0071e3] text-right' 
                        : 'text-[#1d1d1f]'
                      }
                    `}>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <div className="flex gap-6">
                    <div className="w-8 h-8 bg-[#1d1d1f] text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 tracking-widest">
                      AI
                    </div>
                    <div className="flex items-center gap-1 h-8">
                      <span className="w-1 h-1 bg-[#1d1d1f] animate-pulse" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 bg-[#1d1d1f] animate-pulse" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 bg-[#1d1d1f] animate-pulse" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
             </div>

             {/* 底部输入栏 */}
             <div className="p-8 bg-white/95 backdrop-blur border-t border-[#f5f5f7]">
               <div className="max-w-4xl mx-auto relative">
                 <input
                   value={inputValue}
                   onChange={(e) => setInputValue(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                   placeholder="Type your answer..."
                   className="w-full bg-transparent border-b border-[#e5e5e5] focus:border-[#0071e3] py-4 pr-12 text-[16px] text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none transition-colors rounded-none"
                   autoFocus
                 />
                 <button 
                   className="absolute right-0 top-4 text-[#1d1d1f] hover:text-[#0071e3] transition-colors font-medium text-[14px]"
                   onClick={handleSendMessage}
                 >
                   ENTER
                 </button>
               </div>
             </div>
          </div>

          {/* 右侧：资产公文包 (Swiss Style) */}
          <div className="hidden md:flex w-[360px] bg-[#fafafa] border-l border-[#e5e5e5] flex-col">
            <div className="p-6 border-b border-[#e5e5e5]">
               <h3 className="font-bold text-[#1d1d1f] text-[12px] uppercase tracking-widest mb-2">
                 ASSETS
               </h3>
               <p className="text-[11px] text-[#86868b] leading-relaxed">
                 Drag & drop files here to build context.
               </p>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <AssetWidget 
                title="Documents" 
                count={assetCounts.doc}
                active={activeAssetPanel === 'doc'}
                onClick={() => {
                   setActiveAssetPanel(activeAssetPanel === 'doc' ? null : 'doc')
                   if(activeAssetPanel !== 'doc') setTimeout(() => document.getElementById('doc-upload')?.click(), 200)
                }}
              />
              <input id="doc-upload" type="file" className="hidden" onChange={() => handleFileUpload('doc')} />

              <AssetWidget 
                title="Media Gallery" 
                count={assetCounts.media}
                active={activeAssetPanel === 'media'}
                onClick={() => {
                  setActiveAssetPanel(activeAssetPanel === 'media' ? null : 'media')
                  if(activeAssetPanel !== 'media') setTimeout(() => document.getElementById('media-upload')?.click(), 200)
                }}
              />
              <input id="media-upload" type="file" className="hidden" onChange={() => handleFileUpload('media')} />

              <AssetWidget 
                title="Social Links" 
                count={assetCounts.link}
                active={activeAssetPanel === 'link'}
                onClick={() => setActiveAssetPanel(activeAssetPanel === 'link' ? null : 'link')}
              />

              {/* 展开的上传面板 */}
              <AnimatePresence>
                {activeAssetPanel && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-b border-[#e5e5e5] bg-white"
                  >
                    <div className="p-12 text-center cursor-pointer group hover:bg-[#f5f5f7] transition-colors">
                      <div className="text-[12px] font-bold text-[#0071e3] mb-2 uppercase tracking-widest group-hover:scale-105 transition-transform inline-block">
                        Upload File
                      </div>
                      <p className="text-[11px] text-[#86868b]">PDF, Word, JPG, MP4 (Max 50MB)</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-[#e5e5e5] bg-white">
               <div className="flex justify-between text-[10px] font-bold text-[#1d1d1f] mb-3 uppercase tracking-widest">
                 <span>Completion</span>
                 <span>30%</span>
               </div>
               <div className="h-1 w-full bg-[#f5f5f7] mb-6">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: '30%' }}
                   className="h-full bg-[#0071e3]" 
                 />
               </div>
               <Button className="w-full h-10 rounded-none bg-[#1d1d1f] text-white hover:bg-[#000000] font-medium text-[12px] tracking-widest transition-colors">
                 GENERATE PREVIEW
               </Button>
            </div>
          </div>
        </motion.div>
      )}

    </div>
  )
}