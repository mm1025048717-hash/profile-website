'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAppStore } from '@/lib/store'
import { EditableText } from '@/components/editable-text'
import { 
  Sparkles, Mail, Phone, MapPin, 
  Download, Share2, Menu, X,
  ArrowUpRight, MessageSquare,
  Layers, ChevronDown, Play,
  Briefcase, Palette, Settings
} from 'lucide-react'

// --- 高端组件：流体背景 ---
const FluidBackground = () => (
  <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
     <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
     <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-indigo-500/10 rounded-full blur-[140px] animate-pulse" style={{ animationDuration: '12s' }} />
     <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[40vw] h-[40vw] bg-violet-500/5 rounded-full blur-[100px]" />
     <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
  </div>
)

// --- 高端组件：3D 卡片 ---
const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  return (
    <motion.div
      whileHover={{ y: -5, rotateX: 2, rotateY: 2 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={`relative overflow-hidden rounded-2xl bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}

// --- 模板配置 ---
const TEMPLATES = {
  minimal: { name: '极简蓝白', class: 'bg-slate-50 text-slate-900' },
  dark: { name: '深空极客', class: 'bg-slate-950 text-slate-100 dark' },
  aurora: { name: '极光流体', class: 'bg-aurora text-white' }
}

export default function ProfilePage() {
  const { currentProfile } = useAppStore()
  const [template, setTemplate] = useState<'minimal' | 'dark' | 'aurora'>('minimal')
  const [activeSection, setActiveSection] = useState('home')
  const [chatOpen, setChatOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  
  // Parallax Logic
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 200])
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0])

  // Local State for Edit Mode
  const [profile, setProfileLocal] = useState({
    name: currentProfile?.name || '陈宣任',
    title: currentProfile?.title || 'AI产品经理',
    tagline: currentProfile?.tagline || '战略操盘型资源整合者，擅长把AI接进业务主干',
    bio: currentProfile?.bio || '专注于Agentic BI/ChatBI/数据智能领域，从指标口径库、权限审计到移动端信息架构，三个月跑通闭环并沉淀可复用模板。',
    email: currentProfile?.email || '1025048717@qq.com',
    phone: currentProfile?.phone || '183-8466-6818',
    location: currentProfile?.location || '上海',
    avatar: currentProfile?.avatar || ''
  })

  // Handle Text Updates
  const updateField = (field: string, value: string) => {
    setProfileLocal(prev => ({ ...prev, [field]: value }))
  }

  const scrollTo = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      window.scrollTo({ top: element.offsetTop - 80, behavior: 'smooth' })
      setActiveSection(id)
      setIsSidebarOpen(false)
    }
  }

  return (
    <div className={`min-h-screen transition-colors duration-700 ${TEMPLATES[template].class} font-sans selection:bg-primary/30`}>
      <FluidBackground />
      
      {/* --- 悬浮控制台 (Settings) --- */}
      <div className="fixed top-6 right-6 z-50 flex gap-2">
        <div className="group relative">
           <Button variant="outline" size="icon" className="rounded-full bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 text-foreground">
             <Palette className="w-5 h-5" />
           </Button>
           <div className="absolute right-0 top-12 w-40 p-2 bg-white/80 backdrop-blur-xl rounded-xl border border-white/20 shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 origin-top-right">
             <div className="text-xs font-semibold text-slate-500 mb-2 px-2">切换风格</div>
             {Object.entries(TEMPLATES).map(([key, conf]) => (
               <button
                 key={key}
                 onClick={() => setTemplate(key as any)}
                 className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${template === key ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-black/5 text-slate-600'}`}
               >
                 {conf.name}
               </button>
             ))}
           </div>
        </div>
        <Button 
          variant="default" 
          className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
          onClick={() => window.print()}
        >
          <Share2 className="w-4 h-4 mr-2" /> 发布
        </Button>
      </div>

      {/* --- 移动端 Header --- */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-white/10 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4">
        <span className="font-bold text-lg">{profile.name}</span>
        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </Button>
      </div>

      <div className="max-w-[1600px] mx-auto flex relative z-10">
        
        {/* --- 极简侧栏导航 --- */}
        <aside className={`
          fixed lg:sticky top-0 left-0 h-screen w-20 lg:w-24 border-r border-white/10 flex flex-col items-center py-8 z-40 bg-white/5 backdrop-blur-sm
          transition-transform duration-300
          ${isSidebarOpen ? 'translate-x-0 bg-slate-900/90 w-64 items-start px-6' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="mb-12">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
               {profile.name[0]}
             </div>
          </div>
          <nav className="flex-1 flex flex-col gap-8 w-full">
            {[
              { id: 'home', icon: Sparkles, label: '主页' },
              { id: 'about', icon: Layers, label: '关于' },
              { id: 'experience', icon: Briefcase, label: '经历' },
              { id: 'contact', icon: Mail, label: '联系' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`group relative flex items-center gap-4 p-2 rounded-xl transition-all ${activeSection === item.id ? 'text-primary' : 'text-slate-400 hover:text-foreground'}`}
              >
                <item.icon className={`w-6 h-6 transition-transform ${activeSection === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                <span className={`${isSidebarOpen ? 'block' : 'hidden lg:hidden'} font-medium`}>{item.label}</span>
                {activeSection === item.id && (
                  <span className="absolute left-full ml-4 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-bold shadow-lg hidden lg:block animate-in fade-in slide-in-from-left-2">
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* --- 主内容区 --- */}
        <main className="flex-1 min-w-0">
          
          {/* Hero Section */}
          <section id="home" className="relative min-h-[90vh] flex items-center px-6 lg:px-20 py-20 overflow-hidden">
            <motion.div style={{ y: heroY, opacity: heroOpacity }} className="max-w-4xl w-full z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <EditableText initialValue="Open to Work" className="font-mono uppercase tracking-wider text-xs" />
              </div>
              
              <h1 className="text-6xl sm:text-8xl lg:text-9xl font-black tracking-tighter mb-8 leading-[0.9]">
                <EditableText initialValue={profile.name} as="span" />
              </h1>
              
              <div className="text-2xl sm:text-3xl lg:text-4xl font-light text-foreground/80 mb-10 max-w-2xl leading-tight">
                <EditableText initialValue={profile.tagline} multiline />
              </div>

              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="rounded-full h-14 px-8 text-lg bg-foreground text-background hover:bg-foreground/90 transition-all hover:scale-105">
                  下载简历 <Download className="w-5 h-5 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg border-foreground/20 hover:bg-foreground/5 backdrop-blur-sm" onClick={() => setChatOpen(true)}>
                  AI 对话 <MessageSquare className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
            
            {/* 装饰性大字背景 */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[20vw] font-black text-foreground/5 pointer-events-none select-none leading-none z-0">
              PRO
            </div>
          </section>

          {/* About Section (Cards) */}
          <section id="about" className="px-6 lg:px-20 py-32 relative z-10">
            <div className="grid md:grid-cols-2 gap-8">
               <TiltCard className="p-10 md:col-span-2 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 border-blue-200/20">
                 <h3 className="text-sm font-mono text-primary mb-4 uppercase tracking-widest">About Me</h3>
                 <div className="text-2xl md:text-4xl font-medium leading-relaxed text-foreground/90">
                   <EditableText initialValue={profile.bio} multiline />
                 </div>
               </TiltCard>
               
               <TiltCard className="p-8 aspect-square flex flex-col justify-between">
                 <Sparkles className="w-10 h-10 text-amber-500" />
                 <div>
                   <h3 className="text-2xl font-bold mb-2">核心能力</h3>
                   <ul className="space-y-2 text-foreground/70">
                     <li>• Agentic BI 架构设计</li>
                     <li>• RAG 知识库构建</li>
                     <li>• 复杂系统业务抽象</li>
                   </ul>
                 </div>
               </TiltCard>
               
               <TiltCard className="p-8 aspect-square flex flex-col justify-between bg-slate-900 text-white border-none">
                 <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl">
                   🚀
                 </div>
                 <div>
                   <h3 className="text-4xl font-bold mb-1">90 Days</h3>
                   <p className="text-white/60">从 Demo 到闭环落地</p>
                 </div>
               </TiltCard>
            </div>
          </section>

          {/* Experience Section (Minimal Timeline) */}
          <section id="experience" className="px-6 lg:px-20 py-32">
             <div className="max-w-3xl">
               <h2 className="text-4xl font-bold mb-16 flex items-center gap-4">
                 <Briefcase className="w-8 h-8 text-primary" />
                 工作经历
               </h2>
               
               <div className="space-y-16 border-l border-foreground/10 pl-8 relative">
                 {[1, 2, 3].map((_, i) => (
                   <div key={i} className="relative group">
                     <div className="absolute -left-[37px] top-2 w-4 h-4 rounded-full bg-background border-2 border-foreground/20 group-hover:border-primary group-hover:scale-125 transition-all" />
                     <div className="text-sm font-mono text-foreground/40 mb-2">2024 - Present</div>
                     <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">AI Product Manager</h3>
                     <div className="text-lg text-foreground/60 mb-4">Tech Company Inc.</div>
                     <p className="text-foreground/70 leading-relaxed max-w-xl">
                       负责 AIGC 产品线规划，主导了从 0 到 1 的 Agent 平台搭建。
                     </p>
                   </div>
                 ))}
               </div>
             </div>
          </section>

          {/* Contact Section */}
          <section id="contact" className="px-6 lg:px-20 py-32 pb-48">
             <div className="bg-foreground text-background rounded-[3rem] p-12 lg:p-24 text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
               <div className="relative z-10">
                 <h2 className="text-4xl md:text-6xl font-bold mb-8">Let's Create Something<br/>Extraordinary.</h2>
                 <div className="flex flex-col md:flex-row gap-6 justify-center items-center mb-12">
                   <a href={`mailto:${profile.email}`} className="text-xl border-b border-background/30 hover:border-background transition-colors pb-1">
                     {profile.email}
                   </a>
                   <span className="hidden md:block text-background/30">•</span>
                   <span className="text-xl">{profile.phone}</span>
                 </div>
                 <Button size="lg" className="rounded-full h-16 px-12 text-xl bg-background text-foreground hover:bg-background/90 font-bold">
                   Start a Project
                 </Button>
               </div>
             </div>
          </section>

        </main>
      </div>

      {/* --- AI Chat Overlay (Floating) --- */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 w-[400px] h-[600px] max-w-[calc(100vw-48px)] bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/40 flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-black/5 flex justify-between items-center bg-white/50">
               <div className="flex items-center gap-3">
                 <Avatar className="w-8 h-8">
                   <AvatarImage src="/ai-avatar.png" />
                   <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-500 text-white text-xs">AI</AvatarFallback>
                 </Avatar>
                 <div>
                   <div className="font-bold text-sm">AI Assistant</div>
                   <div className="text-[10px] text-green-500 flex items-center gap-1">
                     <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Online
                   </div>
                 </div>
               </div>
               <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)} className="h-8 w-8 rounded-full hover:bg-black/5">
                 <X className="w-4 h-4" />
               </Button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
               <div className="flex gap-3">
                 <div className="bg-white border p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-slate-600 max-w-[85%]">
                   你好！我是{profile.name}的数字分身。你可以问我关于他的工作经历、技能或项目经验。
                 </div>
               </div>
            </div>
            
            <div className="p-4 bg-white border-t border-black/5">
               <div className="relative">
                 <input 
                   type="text" 
                   placeholder="输入问题..." 
                   className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 pr-10 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                 />
                 <Button size="icon" className="absolute right-1 top-1 h-8 w-8 rounded-lg bg-primary hover:bg-primary/90 text-white">
                   <ArrowUpRight className="w-4 h-4" />
                 </Button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Trigger Button (If closed) */}
      {!chatOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setChatOpen(true)}
          className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-500/30 flex items-center justify-center hover:scale-110 transition-transform"
        >
          <MessageSquare className="w-6 h-6" />
        </motion.button>
      )}

    </div>
  )
}
