'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from '@/lib/store'
import Link from 'next/link'
import { 
  Sparkles, 
  FileText, 
  Brain, 
  CheckCircle2, 
  Loader2,
  ArrowRight,
  User,
  Briefcase,
  GraduationCap,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Database,
  Zap
} from 'lucide-react'

// 解析步骤
const parsingSteps = [
  { id: 'extract', icon: FileText, title: '提取文档内容', description: '正在读取和解析上传的文档...' },
  { id: 'analyze', icon: Brain, title: 'AI智能分析', description: '正在识别关键信息和结构化数据...' },
  { id: 'profile', icon: User, title: '生成个人档案', description: '正在创建基本信息和个人简介...' },
  { id: 'experience', icon: Briefcase, title: '整理工作经历', description: '正在解析工作和项目经历...' },
  { id: 'skills', icon: Code, title: '提取技能标签', description: '正在识别技能和专长领域...' },
  { id: 'knowledge', icon: Database, title: '构建知识库', description: '正在生成RAG向量数据库...' },
  { id: 'optimize', icon: Zap, title: '优化与完善', description: '正在优化内容和格式...' },
]

export default function ProcessPage() {
  const router = useRouter()
  const { 
    uploadedFiles, 
    currentProfile,
    socialLinks,
    mediaFiles,
    parsingStatus, 
    setParsingStatus,
    parsingProgress,
    setParsingProgress,
    setGeneratedProfileId,
    updateProfile
  } = useAppStore()

  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<string[]>([])
  const [logs, setLogs] = useState<string[]>([])

  // 模拟AI解析过程
  useEffect(() => {
    if (parsingStatus !== 'parsing') return

    const runParsing = async () => {
      for (let i = 0; i < parsingSteps.length; i++) {
        const step = parsingSteps[i]
        setCurrentStep(i)
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 开始: ${step.title}`])
        
        // 模拟处理时间
        const duration = 1500 + Math.random() * 1500
        
        // 更新进度
        for (let p = 0; p < 100; p += 5) {
          await new Promise(resolve => setTimeout(resolve, duration / 20))
          setParsingProgress(((i + p / 100) / parsingSteps.length) * 100)
        }

        setCompletedSteps(prev => [...prev, step.id])
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 完成: ${step.title}`])
        
        // 模拟生成数据
        if (step.id === 'profile' && !currentProfile?.name) {
          updateProfile({
            name: '用户',
            title: 'AI产品经理',
            tagline: '把AI接进业务主干的人',
            bio: '专注于AI×BI领域，擅长将复杂的AI能力转化为可落地的产品方案。'
          })
        }
        
        if (step.id === 'skills') {
          updateProfile({
            skills: [
              { name: 'AI产品', category: 'AI/ML', level: 90 },
              { name: 'RAG系统', category: 'AI/ML', level: 85 },
              { name: '数据分析', category: '数据', level: 88 },
              { name: '产品设计', category: '产品', level: 85 },
            ]
          })
        }
      }

      // 完成
      setParsingProgress(100)
      setParsingStatus('completed')
      setGeneratedProfileId('demo-profile-id')
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🎉 解析完成！正在生成个人网站...`])
    }

    runParsing()
  }, [parsingStatus, currentProfile?.name, setParsingProgress, setParsingStatus, setGeneratedProfileId, updateProfile])

  // 解析完成后自动跳转
  useEffect(() => {
    if (parsingStatus === 'completed') {
      const timer = setTimeout(() => {
        router.push('/profile/demo')
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [parsingStatus, router])

  return (
    <div className="min-h-screen bg-background">
      {/* 背景装饰 */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-ring" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse-ring" style={{ animationDelay: '1s' }} />
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* 步骤指示器 */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {['上传信息', 'AI解析', '预览发布'].map((step, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                i <= 1 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
              }`}>
                {i < 1 ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span className={i <= 1 ? 'font-medium' : 'text-muted-foreground'}>{step}</span>
              {i < 2 && <div className="w-12 h-0.5 bg-border" />}
            </div>
          ))}
        </div>

        {/* 主内容 */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 mb-4"
          >
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
            <h1 className="text-3xl font-bold">AI 正在解析你的信息</h1>
          </motion.div>
          <p className="text-muted-foreground">
            请稍候，AI正在智能分析并生成你的个人网站...
          </p>
        </div>

        {/* 总进度 */}
        <Card className="border-0 shadow-lg mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">总体进度</span>
              <span className="text-sm text-muted-foreground">{parsingProgress.toFixed(0)}%</span>
            </div>
            <Progress value={parsingProgress} className="h-3 progress-shimmer" />
          </CardContent>
        </Card>

        {/* 解析步骤 */}
        <div className="grid gap-4 mb-8">
          {parsingSteps.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id)
            const isCurrent = index === currentStep && !isCompleted
            const isPending = index > currentStep

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`border-0 transition-all duration-300 ${
                  isCurrent ? 'shadow-lg ring-2 ring-primary' : 
                  isCompleted ? 'bg-primary/5' : 'opacity-50'
                }`}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isCompleted ? 'bg-green-500/10 text-green-500' :
                      isCurrent ? 'bg-primary/10 text-primary' :
                      'bg-secondary text-muted-foreground'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : isCurrent ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <step.icon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{step.title}</h3>
                        {isCompleted && <Badge variant="secondary" className="text-xs">完成</Badge>}
                        {isCurrent && <Badge className="text-xs animate-pulse">处理中</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { icon: FileText, label: '文档', value: uploadedFiles.length },
            { icon: LinkIcon, label: '社交链接', value: socialLinks.length },
            { icon: ImageIcon, label: '图片', value: mediaFiles.filter(f => f.type === 'image').length },
            { icon: Video, label: '视频', value: mediaFiles.filter(f => f.type === 'video').length },
          ].map((stat, i) => (
            <Card key={i} className="border-0 bg-secondary/50">
              <CardContent className="p-4 text-center">
                <stat.icon className="w-5 h-5 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 日志输出 */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Database className="w-4 h-4" />
              处理日志
            </h4>
            <div className="bg-black/90 rounded-lg p-4 font-mono text-sm text-green-400 h-48 overflow-y-auto">
              <AnimatePresence>
                {logs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-1"
                  >
                    {log}
                  </motion.div>
                ))}
              </AnimatePresence>
              {parsingStatus === 'parsing' && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-2 h-4 bg-green-400"
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* 完成状态 */}
        <AnimatePresence>
          {parsingStatus === 'completed' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            >
              <Card className="border-0 shadow-2xl max-w-md">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">解析完成！</h2>
                  <p className="text-muted-foreground mb-6">
                    你的个人网站已生成成功，正在跳转...
                  </p>
                  <Link href="/profile/demo">
                    <Button size="lg" className="gap-2">
                      查看我的网站
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

