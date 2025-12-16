'use client'

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion"
import { useState, useRef } from "react"
import { cn } from "@/lib/utils"
import { Globe, ArrowRight, Check, Terminal, FileText, Cpu, Globe2, Layout, Zap } from "lucide-react"

type Lang = 'zh' | 'en'

const CONTENT = {
  zh: {
    nav: {
      overview: "概览",
      templates: "模板",
      pricing: "定价",
      start: "开始构建",
      lang: "EN"
    },
    hero: {
      tag: "ProfileAI 2.0 现已发布",
      title1: "不仅是简历，",
      title2: "更是你的",
      titleHighlight: "AI 代理人。",
      desc: "上传 PDF，立刻生成具备 RAG 智能问答的个人官网。让 AI 替你 24/7 回答面试官的每一个问题。",
      cta: "开始构建数字分身",
      watch: "观看演示视频"
    },
    specs: {
      label: "系统规格",
      title: "技术参数。",
      desc: "定义数字分身的标准化产品文档与核心能力。",
      tabs: [
        { id: "overview", title: "核心引擎", subtitle: "DeepSeek-V3", details: [ { l: "模型架构", v: "MoE Transformer" }, { l: "上下文", v: "128k Tokens" }, { l: "延迟", v: "< 200ms" } ] },
        { id: "goals", title: "自动化", subtitle: "Auto-Build", details: [ { l: "解析", v: "PDF / Markdown" }, { l: "生成", v: "React 19" }, { l: "部署", v: "Edge Network" } ] },
        { id: "scope", title: "知识库", subtitle: "RAG Core", details: [ { l: "检索", v: "混合语义检索" }, { l: "向量", v: "Embedding-3" }, { l: "准确率", v: "99.9%" } ] },
        { id: "stories", title: "安全", subtitle: "Enterprise", details: [ { l: "加密", v: "AES-256" }, { l: "合规", v: "SOC2" }, { l: "控制", v: "私有云部署" } ] }
      ]
    },
    gallery: {
      label: "画廊",
      title: "精选模板。",
      desc: "为不同职业角色（产品经理、工程师、设计师）优化的标准化布局。",
      items: [
        { title: "产品经理", desc: "案例分析与方法论", tag: "文档优先" },
        { title: "软件工程师", desc: "GitHub 集成与技术栈", tag: "代码风格" },
        { title: "创意设计师", desc: "沉浸式视觉作品集", tag: "视觉优先" },
        { title: "创始人 / CEO", desc: "愿景与商业路线图", tag: "商业叙事" }
      ],
      workflowTitle: "构建工作流"
    },
    workflow: [
      { id: "01", title: "语义解析", desc: "AI 读取 PDF/MD，提取关键经历与能力维度。", icon: FileText },
      { id: "02", title: "向量构建", desc: "将非结构化数据转化为 RAG 向量知识库。", icon: Cpu },
      { id: "03", title: "智能生成", desc: "基于 React 19 生成高性能响应式官网。", icon: Layout },
      { id: "04", title: "全球分发", desc: "一键部署至 Vercel Edge Network。", icon: Globe2 }
    ],
    pricing: {
      label: "定价",
      title: "方案。",
      desc: "简单透明，无隐藏费用。",
      monthly: "月付",
      yearly: "年付",
      plans: [
        { name: "基础版", price: "0", desc: "个人使用 / 1 个分身" },
        { name: "专业版", price: "29", desc: "专业人士 / 无限分身" },
        { name: "团队版", price: "199", desc: "组织机构 / 协作功能" }
      ],
      select: "选择"
    },
    footer: {
      product: "产品",
      company: "公司",
      legal: "法律",
      social: "社交",
      copyright: "© 2025 ProfileAI Inc. 保留所有权利。",
      location: "Designed in Shanghai."
    }
  },
  en: {
    nav: {
      overview: "Overview",
      templates: "Templates",
      pricing: "Pricing",
      start: "Get Started",
      lang: "中"
    },
    hero: {
      tag: "ProfileAI 2.0 Released",
      title1: "Not just a resume.",
      title2: "Your",
      titleHighlight: "Digital Agent.",
      desc: "Transform your static PDF into an interactive, RAG-powered personal website. Let AI answer for you, 24/7.",
      cta: "Start Building",
      watch: "Watch the Film"
    },
    specs: {
      label: "System",
      title: "Specifications.",
      desc: "Standardized product documentation defining the functional specs of your digital twin.",
      tabs: [
        { id: "overview", title: "Core Engine", subtitle: "DeepSeek-V3", details: [ { l: "Architecture", v: "MoE Transformer" }, { l: "Context", v: "128k Tokens" }, { l: "Latency", v: "< 200ms" } ] },
        { id: "goals", title: "Automation", subtitle: "Auto-Build", details: [ { l: "Parsing", v: "PDF / Markdown" }, { l: "Generation", v: "React 19" }, { l: "Deploy", v: "Edge Network" } ] },
        { id: "scope", title: "Knowledge", subtitle: "RAG Core", details: [ { l: "Retrieval", v: "Hybrid Search" }, { l: "Vector", v: "Embedding-3" }, { l: "Accuracy", v: "99.9%" } ] },
        { id: "stories", title: "Security", subtitle: "Enterprise", details: [ { l: "Encryption", v: "AES-256" }, { l: "Compliance", v: "SOC2" }, { l: "Control", v: "Private Cloud" } ] }
      ]
    },
    gallery: {
      label: "Gallery",
      title: "Templates.",
      desc: "Curated layouts optimized for different professional roles.",
      items: [
        { title: "Product Manager", desc: "Case Study & Methodology", tag: "Doc-First" },
        { title: "Software Engineer", desc: "GitHub & Tech Stack", tag: "Code-Style" },
        { title: "Creative Designer", desc: "Visual Portfolio", tag: "Visual-First" },
        { title: "Founder / CEO", desc: "Vision & Roadmap", tag: "Narrative" }
      ],
      workflowTitle: "Workflow"
    },
    workflow: [
      { id: "01", title: "Analysis", desc: "Extract semantics from PDF/MD docs.", icon: FileText },
      { id: "02", title: "Vectorize", desc: "Build RAG knowledge base from data.", icon: Cpu },
      { id: "03", title: "Generate", desc: "Create React 19 responsive site.", icon: Layout },
      { id: "04", title: "Deploy", desc: "Push to Vercel Edge Network.", icon: Globe2 }
    ],
    pricing: {
      label: "Pricing",
      title: "Plans.",
      desc: "Simple, transparent pricing for everyone.",
      monthly: "Monthly",
      yearly: "Yearly",
      plans: [
        { name: "Free", price: "0", desc: "For personal use" },
        { name: "Pro", price: "29", desc: "For professionals" },
        { name: "Team", price: "199", desc: "For organizations" }
      ],
      select: "Select"
    },
    footer: {
      product: "Product",
      company: "Company",
      legal: "Legal",
      social: "Social",
      copyright: "© 2025 ProfileAI Inc.",
      location: "Designed in Shanghai."
    }
  }
}

// ============================================
// Components
// ============================================

const ProductSpecs = ({ lang }: { lang: Lang }) => {
  const [activeTab, setActiveTab] = useState(0)
  const t = CONTENT[lang].specs

  return (
    <div className="flex flex-col md:flex-row gap-0 border border-[#e5e5e5] rounded-none bg-white">
       <div className="w-full md:w-1/3 flex flex-col border-r border-[#e5e5e5]">
          {t.tabs.map((spec, index) => (
             <button
                key={spec.id}
                onClick={() => setActiveTab(index)}
                className={cn(
                  "text-left px-8 py-6 transition-all duration-200 border-b border-[#e5e5e5] last:border-b-0 group",
                  activeTab === index 
                    ? "bg-[#1d1d1f] text-white" 
                    : "bg-white text-[#1d1d1f] hover:bg-[#f5f5f7]"
                )}
             >
                <div className="text-[15px] font-bold tracking-tight mb-1">{spec.title}</div>
                <div className={cn("text-[12px] uppercase tracking-widest font-medium", activeTab === index ? "text-gray-400" : "text-gray-500")}>
                   {spec.subtitle}
                </div>
             </button>
          ))}
       </div>
       <div className="w-full md:w-2/3 bg-white p-12 relative overflow-hidden flex items-center min-h-[300px]">
          <AnimatePresence mode="wait">
             <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="w-full"
             >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                   {t.tabs[activeTab].details.map((item, i) => (
                      <div key={i} className="flex flex-col gap-2">
                         <span className="text-[12px] font-bold text-[#86868b] uppercase tracking-widest border-b border-[#e5e5e5] pb-2">{item.l}</span>
                         <span className="text-[18px] font-semibold text-[#1d1d1f] tracking-wide mt-2">{item.v}</span>
                      </div>
                   ))}
                </div>
             </motion.div>
          </AnimatePresence>
       </div>
    </div>
  )
}

const ProjectGallery = ({ lang }: { lang: Lang }) => {
  const t = CONTENT[lang].gallery
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#e5e5e5] border border-[#e5e5e5]">
        {t.items.map((item, i) => (
            <div key={i} className="aspect-[4/3] p-10 flex flex-col justify-end group cursor-pointer transition-colors bg-[#f5f5f7] hover:bg-[#1d1d1f]">
               <div className="mb-auto opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold uppercase tracking-widest border border-white/20 px-3 py-1 rounded-full w-fit">
                  {item.tag}
               </div>
               <h3 className="text-[28px] font-semibold text-[#1d1d1f] group-hover:text-white transition-colors tracking-tight leading-none mb-3">{item.title}</h3>
               <p className="text-[14px] text-[#86868b] group-hover:text-gray-400 transition-colors">{item.desc}</p>
            </div>
        ))}
      </div>
    </div>
  )
}

const Workflow = ({ lang }: { lang: Lang }) => {
   const t = CONTENT[lang].workflow
   return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
         {t.map((step, i) => (
            <div key={i} className="relative p-6 border border-[#e5e5e5] bg-white group hover:border-[#0071e3] transition-colors">
               <div className="absolute top-6 right-6 text-[#e5e5e5] group-hover:text-[#0071e3]/20 font-bold text-4xl transition-colors select-none">
                  {step.id}
               </div>
               <div className="w-10 h-10 bg-[#f5f5f7] rounded-sm flex items-center justify-center mb-6 group-hover:bg-[#0071e3] transition-colors">
                  <step.icon className="w-5 h-5 text-[#1d1d1f] group-hover:text-white transition-colors" />
               </div>
               <h3 className="text-[16px] font-bold text-[#1d1d1f] mb-2">{step.title}</h3>
               <p className="text-[13px] text-[#86868b] leading-relaxed">{step.desc}</p>
            </div>
         ))}
      </div>
   )
}

const SectionHeader = ({ label, title, description }: { label: string, title: React.ReactNode, description: string }) => (
  <div className="flex flex-col gap-6 max-w-[800px]">
    <div className="text-[12px] font-bold tracking-widest uppercase text-[#0071e3]">{label}</div>
    <h2 className="text-[40px] md:text-[56px] leading-[1.1] font-semibold tracking-tight text-[#1d1d1f]">
      {title}
    </h2>
    <p className="text-[18px] leading-relaxed text-[#86868b] max-w-[600px] font-normal tracking-wide">
      {description}
    </p>
  </div>
)

// ============================================
// Page
// ============================================

export default function LandingPage() {
  const containerRef = useRef(null)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 1000], [0, 100])
  
  const [lang, setLang] = useState<Lang>('zh')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const t = CONTENT[lang]

  return (
    <div className="bg-white text-[#1d1d1f] font-sans antialiased selection:bg-[#0071e3] selection:text-white" ref={containerRef}>
      
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-[100] h-[80px] flex items-center bg-white/90 backdrop-blur-xl border-b border-[#f5f5f7]">
        <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12 flex items-center justify-between">
          <Link href="/" className="text-[20px] font-bold tracking-tighter flex items-center gap-2">
            <div className="w-5 h-5 bg-[#0071e3] rounded-sm" />
            ProfileAI
          </Link>
          <div className="flex items-center gap-12">
             <div className="hidden md:flex gap-8 text-[14px] font-medium text-[#1d1d1f]">
               <Link href="#features" className="hover:opacity-60 transition-opacity">{t.nav.overview}</Link>
               <Link href="#showcase" className="hover:opacity-60 transition-opacity">{t.nav.templates}</Link>
               <Link href="#pricing" className="hover:opacity-60 transition-opacity">{t.nav.pricing}</Link>
             </div>
             <div className="flex items-center gap-4">
                <button 
                  onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}
                  className="text-[13px] font-medium text-[#1d1d1f] hover:text-[#0071e3] transition-colors w-8"
                >
                   {t.nav.lang}
                </button>
                <Link href="/create">
                   <Button className="h-10 px-6 rounded-none bg-[#1d1d1f] text-white hover:bg-[#000000] text-[13px] font-medium transition-colors">
                     {t.nav.start}
                   </Button>
                </Link>
             </div>
          </div>
        </div>
      </nav>

      {/* 01. Hero */}
      <section className="relative min-h-[90vh] flex items-center pt-32 bg-white">
         <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12">
            <motion.div style={{ y: heroY }} className="max-w-[1000px]">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f5f5f7] mb-8">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0071e3] animate-pulse" />
                  <span className="text-[12px] font-bold text-[#1d1d1f] tracking-wide uppercase">{t.hero.tag}</span>
               </div>
               <h1 className="text-[64px] md:text-[96px] font-semibold tracking-tight leading-[1.1] mb-12 text-[#1d1d1f]">
                 {t.hero.title1}<br/>
                 {t.hero.title2} <span className="text-[#0071e3]">{t.hero.titleHighlight}</span>
               </h1>
               
               <p className="text-[18px] md:text-[24px] leading-relaxed text-[#86868b] mb-16 max-w-[800px] tracking-wide">
                  {t.hero.desc}
               </p>
               
               <div className="flex flex-col sm:flex-row items-start gap-8">
                  <Link href="/create">
                    <Button className="h-14 px-10 rounded-none bg-[#0071e3] hover:bg-[#0062c1] text-white text-[16px] font-medium tracking-wide transition-all">
                      {t.hero.cta}
                    </Button>
                  </Link>
                  <div className="flex items-center h-14 text-[14px] font-medium text-[#1d1d1f] border-b border-[#1d1d1f] cursor-pointer hover:opacity-60 transition-opacity gap-2 tracking-wide">
                     <Zap className="w-4 h-4" />
                     {t.hero.watch}
                  </div>
               </div>
            </motion.div>
         </div>
      </section>

      {/* 02. Features */}
      <section id="features" className="py-40 border-t border-[#f5f5f7]">
        <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12">
           <div className="grid grid-cols-1 md:grid-cols-12 gap-20">
              <div className="md:col-span-4">
                 <SectionHeader 
                    label={t.specs.label}
                    title={t.specs.title}
                    description={t.specs.desc}
                 />
              </div>
              <div className="md:col-span-8">
                 <ProductSpecs lang={lang} />
              </div>
           </div>
        </div>
      </section>

      {/* 03. Showcase & Workflow */}
      <section id="showcase" className="py-40 border-t border-[#f5f5f7] bg-[#fafafa]">
         <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12">
            <div className="mb-24">
               <SectionHeader 
                  label={t.gallery.label}
                  title={t.gallery.title}
                  description={t.gallery.desc}
               />
            </div>
            <ProjectGallery lang={lang} />
            <div className="mt-32">
               <SectionHeader 
                  label="Process" 
                  title={t.gallery.workflowTitle}
                  description=""
               />
               <Workflow lang={lang} />
            </div>
         </div>
      </section>

      {/* 04. Pricing */}
      <section id="pricing" className="py-40 border-t border-[#f5f5f7] bg-white">
         <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-20">
               <div className="md:col-span-4">
                  <SectionHeader 
                     label={t.pricing.label}
                     title={t.pricing.title}
                     description={t.pricing.desc}
                  />
                  <div className="flex items-center gap-4 mt-8">
                     <button 
                        onClick={() => setBillingCycle('monthly')}
                        className={cn("text-[14px] font-bold tracking-widest uppercase transition-colors", billingCycle === 'monthly' ? "text-[#1d1d1f]" : "text-gray-400")}
                     >
                        {t.pricing.monthly}
                     </button>
                     <div className="w-px h-4 bg-[#e5e5e5]" />
                     <button 
                        onClick={() => setBillingCycle('yearly')}
                        className={cn("text-[14px] font-bold tracking-widest uppercase transition-colors", billingCycle === 'yearly' ? "text-[#1d1d1f]" : "text-gray-400")}
                     >
                        {t.pricing.yearly}
                     </button>
                  </div>
               </div>
               <div className="md:col-span-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#1d1d1f]">
                     {t.pricing.plans.map((plan, i) => (
                        <div key={i} className="py-8 md:px-8 first:pl-0 border-b md:border-b-0 md:border-r border-[#e5e5e5] last:border-r-0 flex flex-col justify-between h-[300px] hover:bg-[#fafafa] transition-colors">
                           <div>
                              <h3 className="text-[20px] font-bold text-[#1d1d1f] mb-2">{plan.name}</h3>
                              <p className="text-[14px] text-[#86868b] mb-8">{plan.desc}</p>
                              <div className="text-[48px] font-semibold text-[#1d1d1f] tracking-tighter">
                                 ${plan.price}
                              </div>
                           </div>
                           <Button className="w-full rounded-none bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#1d1d1f] hover:text-white transition-colors border-none h-12">
                              {t.pricing.select}
                           </Button>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1d1d1f] py-32 text-white">
        <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-12">
           <div className="grid grid-cols-2 md:grid-cols-12 gap-12">
              <div className="col-span-2 md:col-span-4">
                 <Link href="/" className="text-[24px] font-bold tracking-tighter mb-8 block">ProfileAI</Link>
              </div>
              <div className="col-span-1 md:col-span-2">
                 <h4 className="font-bold text-[12px] uppercase tracking-widest text-[#86868b] mb-6">{t.footer.product}</h4>
                 <ul className="space-y-4 text-[14px] text-gray-400">
                    <li>Features</li>
                    <li>RAG Engine</li>
                    <li>Security</li>
                 </ul>
              </div>
              <div className="col-span-1 md:col-span-2">
                 <h4 className="font-bold text-[12px] uppercase tracking-widest text-[#86868b] mb-6">{t.footer.company}</h4>
                 <ul className="space-y-4 text-[14px] text-gray-400">
                    <li>About</li>
                    <li>Careers</li>
                    <li>Blog</li>
                 </ul>
              </div>
              <div className="col-span-1 md:col-span-2">
                 <h4 className="font-bold text-[12px] uppercase tracking-widest text-[#86868b] mb-6">{t.footer.legal}</h4>
                 <ul className="space-y-4 text-[14px] text-gray-400">
                    <li>Privacy</li>
                    <li>Terms</li>
                 </ul>
              </div>
           </div>
           <div className="mt-32 pt-8 border-t border-white/10 flex justify-between text-[12px] text-gray-600">
              <p>{t.footer.copyright}</p>
              <p>{t.footer.location}</p>
           </div>
        </div>
      </footer>

    </div>
  )
}