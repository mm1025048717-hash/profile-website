'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { useAppStore } from '@/lib/store'
import Link from 'next/link'
import { 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Link as LinkIcon,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Mail,
  Phone,
  MapPin,
  Plus,
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Trash2,
  FileUp,
  Youtube,
  Instagram,
  FileVideo
} from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

// 社交平台配置
const socialPlatforms = [
  { id: 'github', name: 'GitHub', icon: Github, placeholder: 'https://github.com/username' },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/in/username' },
  { id: 'twitter', name: 'Twitter/X', icon: Twitter, placeholder: 'https://twitter.com/username' },
  { id: 'youtube', name: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@channel' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/username' },
  { id: 'website', name: '个人网站', icon: Globe, placeholder: 'https://yourwebsite.com' },
]

export default function UploadPage() {
  const router = useRouter()
  const { 
    uploadedFiles, 
    addFile, 
    removeFile, 
    socialLinks, 
    addSocialLink, 
    removeSocialLink,
    mediaFiles,
    addMediaFile,
    removeMediaFile,
    updateProfile,
    currentProfile,
    setParsingStatus
  } = useAppStore()

  const [activeTab, setActiveTab] = useState('documents')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [videoUploadProgress, setVideoUploadProgress] = useState(0)
  const [isVideoUploading, setIsVideoUploading] = useState(false)
  
  // 基本信息表单
  const [basicInfo, setBasicInfo] = useState({
    name: currentProfile?.name || '',
    title: currentProfile?.title || '',
    email: currentProfile?.email || '',
    phone: currentProfile?.phone || '',
    location: currentProfile?.location || '',
    tagline: currentProfile?.tagline || '',
    bio: currentProfile?.bio || ''
  })

  // 新的社交链接输入
  const [newSocialPlatform, setNewSocialPlatform] = useState('')
  const [newSocialUrl, setNewSocialUrl] = useState('')

  // 文件上传处理
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsUploading(true)
    setUploadProgress(0)

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i]
      const progress = ((i + 1) / acceptedFiles.length) * 100
      setUploadProgress(progress)

      // 创建文件URL（实际项目中应上传到云存储）
      const url = URL.createObjectURL(file)
      
      addFile({
        id: uuidv4(),
        name: file.name,
        type: file.type,
        size: file.size,
        url,
        status: 'pending'
      })

      // 模拟上传延迟
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    setIsUploading(false)
    toast.success(`成功上传 ${acceptedFiles.length} 个文件`)
  }, [addFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md']
    },
    maxSize: 10 * 1024 * 1024 // 10MB
  })

  // 图片上传
  const onImageDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const url = URL.createObjectURL(file)
      addMediaFile({
        id: uuidv4(),
        type: 'image',
        url,
        title: file.name
      })
    })
    toast.success(`成功添加 ${acceptedFiles.length} 张图片`)
  }, [addMediaFile])

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } = useDropzone({
    onDrop: onImageDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    maxSize: 5 * 1024 * 1024
  })

  // 视频本地上传
  const onVideoDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsVideoUploading(true)
    setVideoUploadProgress(0)

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i]
      // 模拟进度
      for (let p = 0; p <= 100; p += 10) {
        setVideoUploadProgress(p)
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      const url = URL.createObjectURL(file)
      addMediaFile({
        id: uuidv4(),
        type: 'video',
        url,
        title: file.name
      })
    }
    
    setIsVideoUploading(false)
    toast.success(`成功添加 ${acceptedFiles.length} 个视频`)
  }, [addMediaFile])

  const { getRootProps: getVideoRootProps, getInputProps: getVideoInputProps, isDragActive: isVideoDragActive } = useDropzone({
    onDrop: onVideoDrop,
    accept: {
      'video/*': ['.mp4', '.webm', '.ogg']
    },
    maxSize: 50 * 1024 * 1024 // 50MB
  })

  // 添加社交链接
  const handleAddSocialLink = () => {
    if (!newSocialPlatform || !newSocialUrl) {
      toast.error('请选择平台并输入链接')
      return
    }
    addSocialLink({ platform: newSocialPlatform, url: newSocialUrl })
    setNewSocialPlatform('')
    setNewSocialUrl('')
    toast.success('添加成功')
  }

  // 添加视频链接
  const [videoUrl, setVideoUrl] = useState('')
  const handleAddVideo = () => {
    if (!videoUrl) return
    addMediaFile({
      id: uuidv4(),
      type: 'video',
      url: videoUrl,
      title: '网络视频'
    })
    setVideoUrl('')
    toast.success('视频链接添加成功')
  }

  // 开始AI解析
  const handleStartParsing = async () => {
    // 保存基本信息
    updateProfile(basicInfo)
    
    // 设置解析状态
    setParsingStatus('parsing')
    
    // 跳转到处理页面
    router.push('/process')
  }

  // 格式化文件大小
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 背景装饰 */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      {/* 导航 */}
      <nav className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>返回首页</span>
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-semibold">创建个人网站</span>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* 步骤指示器 */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {['上传信息', 'AI解析', '预览发布'].map((step, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                i === 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
              }`}>
                {i === 0 ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={i === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}>{step}</span>
              {i < 2 && <div className="w-12 h-0.5 bg-border" />}
            </div>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid grid-cols-5 w-full max-w-2xl mx-auto bg-secondary/50 p-1 rounded-xl">
            {[
              { id: 'documents', icon: FileText, label: '文档' },
              { id: 'basic', icon: Mail, label: '信息' },
              { id: 'social', icon: LinkIcon, label: '社交' },
              { id: 'images', icon: ImageIcon, label: '图片' },
              { id: 'videos', icon: Video, label: '视频' }
            ].map(tab => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg transition-all"
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* 文档上传 */}
          <TabsContent value="documents">
            <Card className="border shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="w-5 h-5 text-primary" />
                  上传文档
                </CardTitle>
                <CardDescription>
                  上传简历、自我介绍等文档，AI将自动提取信息
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 拖拽上传区 */}
                <div
                  {...getRootProps()}
                  className={`
                    border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
                    transition-all duration-200 group
                    ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-secondary/50'}
                  `}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-lg font-medium">
                        {isDragActive ? '释放文件以上传' : '拖拽文件到这里'}
                      </p>
                      <p className="text-muted-foreground mt-1">
                        或点击选择文件 · 支持 PDF、Word、TXT、Markdown
                      </p>
                    </div>
                    <Badge variant="secondary">最大 10MB</Badge>
                  </div>
                </div>

                {/* 上传进度 */}
                {isUploading && (
                  <div className="space-y-2">
                    <Progress value={uploadProgress} className="h-2" />
                    <p className="text-sm text-muted-foreground text-center">
                      正在上传... {uploadProgress.toFixed(0)}%
                    </p>
                  </div>
                )}

                {/* 已上传文件列表 */}
                <AnimatePresence>
                  {uploadedFiles.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      <h4 className="font-medium text-sm text-muted-foreground">已上传的文件</h4>
                      {uploadedFiles.map((file) => (
                        <motion.div
                          key={file.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border/50"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-8 h-8 text-primary/80" />
                            <div>
                              <p className="font-medium">{file.name}</p>
                              <p className="text-sm text-muted-foreground">{formatSize(file.size)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={file.status === 'completed' ? 'default' : 'secondary'}>
                              {file.status === 'pending' ? '待处理' : file.status === 'completed' ? '已完成' : '处理中'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFile(file.id)}
                            >
                              <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 基本信息 */}
          <TabsContent value="basic">
            <Card className="border shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>基本信息</CardTitle>
                <CardDescription>
                  填写你的基本信息，也可以让AI从文档中自动提取
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">姓名 *</Label>
                    <Input
                      id="name"
                      placeholder="输入你的姓名"
                      value={basicInfo.name}
                      onChange={(e) => setBasicInfo({ ...basicInfo, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">职位/头衔</Label>
                    <Input
                      id="title"
                      placeholder="如：AI产品经理"
                      value={basicInfo.title}
                      onChange={(e) => setBasicInfo({ ...basicInfo, title: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="email">邮箱</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={basicInfo.email}
                      onChange={(e) => setBasicInfo({ ...basicInfo, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">电话</Label>
                    <Input
                      id="phone"
                      placeholder="手机号码"
                      value={basicInfo.phone}
                      onChange={(e) => setBasicInfo({ ...basicInfo, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">所在地</Label>
                  <Input
                    id="location"
                    placeholder="如：上海"
                    value={basicInfo.location}
                    onChange={(e) => setBasicInfo({ ...basicInfo, location: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagline">一句话介绍</Label>
                  <Input
                    id="tagline"
                    placeholder="用一句话概括你自己"
                    value={basicInfo.tagline}
                    onChange={(e) => setBasicInfo({ ...basicInfo, tagline: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">个人简介</Label>
                  <Textarea
                    id="bio"
                    placeholder="详细介绍你的背景、经历和专长..."
                    rows={5}
                    value={basicInfo.bio}
                    onChange={(e) => setBasicInfo({ ...basicInfo, bio: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 社交链接 */}
          <TabsContent value="social">
            <Card className="border shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>社交媒体链接</CardTitle>
                <CardDescription>
                  添加你的社交媒体账号，让访客更容易找到你
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 快捷添加按钮 */}
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {socialPlatforms.map((platform) => (
                    <Button
                      key={platform.id}
                      variant="outline"
                      className="flex flex-col h-auto py-4 gap-2 hover:border-primary/50 hover:bg-primary/5"
                      onClick={() => setNewSocialPlatform(platform.id)}
                    >
                      <platform.icon className="w-5 h-5" />
                      <span className="text-xs">{platform.name}</span>
                    </Button>
                  ))}
                </div>

                <Separator />

                {/* 添加新链接 */}
                <div className="flex gap-3">
                  <select
                    value={newSocialPlatform}
                    onChange={(e) => setNewSocialPlatform(e.target.value)}
                    className="w-40 px-3 py-2 rounded-md border bg-background"
                  >
                    <option value="">选择平台</option>
                    {socialPlatforms.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <Input
                    placeholder={socialPlatforms.find(p => p.id === newSocialPlatform)?.placeholder || '输入链接'}
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleAddSocialLink}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* 已添加的链接 */}
                <AnimatePresence>
                  {socialLinks.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-3"
                    >
                      <h4 className="font-medium text-sm text-muted-foreground">已添加的链接</h4>
                      {socialLinks.map((link, index) => {
                        const platform = socialPlatforms.find(p => p.id === link.platform)
                        const Icon = platform?.icon || Globe
                        return (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50"
                          >
                            <div className="flex items-center gap-3">
                              <Icon className="w-5 h-5" />
                              <span className="font-medium">{platform?.name || link.platform}</span>
                              <span className="text-muted-foreground text-sm truncate max-w-xs">{link.url}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSocialLink(index)}
                            >
                              <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </motion.div>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 图片上传 */}
          <TabsContent value="images">
            <Card className="border shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>图片与作品</CardTitle>
                <CardDescription>
                  上传头像、作品截图等图片，展示你的成果
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 图片上传区 */}
                <div
                  {...getImageRootProps()}
                  className={`
                    border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                    transition-all duration-200 group
                    ${isImageDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-secondary/50'}
                  `}
                >
                  <input {...getImageInputProps()} />
                  <div className="flex flex-col items-center gap-3">
                    <ImageIcon className="w-10 h-10 text-primary group-hover:scale-110 transition-transform" />
                    <p>拖拽图片到这里或点击上传</p>
                    <Badge variant="secondary">支持 PNG、JPG、GIF、WebP · 最大 5MB</Badge>
                  </div>
                </div>

                {/* 图片预览 */}
                {mediaFiles.filter(f => f.type === 'image').length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {mediaFiles.filter(f => f.type === 'image').map((file) => (
                      <motion.div
                        key={file.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative group aspect-square rounded-lg overflow-hidden bg-secondary border border-border/50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={file.url}
                          alt={file.title || ''}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeMediaFile(file.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 视频上传 */}
          <TabsContent value="videos">
            <Card className="border shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>视频与演示</CardTitle>
                <CardDescription>
                  支持上传本地视频或粘贴在线视频链接
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                
                {/* 1. 粘贴链接区域 */}
                <div className="space-y-4">
                  <Label>粘贴视频链接</Label>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <LinkIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        className="pl-9"
                        placeholder="支持 YouTube、Bilibili 链接"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleAddVideo} className="shrink-0">
                      <Plus className="w-4 h-4 mr-2" />
                      添加链接
                    </Button>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">或者</span>
                  </div>
                </div>

                {/* 2. 本地上传区域 */}
                <div className="space-y-4">
                  <Label>上传本地视频</Label>
                  <div
                    {...getVideoRootProps()}
                    className={`
                      border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                      transition-all duration-200 group
                      ${isVideoDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-secondary/50'}
                    `}
                  >
                    <input {...getVideoInputProps()} />
                    <div className="flex flex-col items-center gap-3">
                      <FileVideo className="w-10 h-10 text-primary group-hover:scale-110 transition-transform" />
                      <p className="font-medium">拖拽视频到这里或点击上传</p>
                      <Badge variant="secondary">支持 MP4, WebM · 最大 50MB</Badge>
                    </div>
                  </div>

                  {/* 视频上传进度 */}
                  {isVideoUploading && (
                    <div className="space-y-2">
                      <Progress value={videoUploadProgress} className="h-2" />
                      <p className="text-sm text-muted-foreground text-center">
                        正在上传... {videoUploadProgress.toFixed(0)}%
                      </p>
                    </div>
                  )}
                </div>

                {/* 视频列表 */}
                {mediaFiles.filter(f => f.type === 'video').length > 0 && (
                  <div className="space-y-3 pt-4">
                    <h4 className="font-medium text-sm text-muted-foreground">已添加的视频</h4>
                    {mediaFiles.filter(f => f.type === 'video').map((file) => (
                      <motion.div
                        key={file.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border/50"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <Video className="w-8 h-8 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{file.title || '无标题视频'}</p>
                            <p className="text-xs text-muted-foreground truncate">{file.url}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMediaFile(file.id)}
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 底部操作栏 */}
        <div className="fixed bottom-0 left-0 right-0 glass border-t border-border/50">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {uploadedFiles.length > 0 && `${uploadedFiles.length} 个文档`}
              {socialLinks.length > 0 && ` · ${socialLinks.length} 个社交链接`}
              {mediaFiles.length > 0 && ` · ${mediaFiles.length} 个媒体文件`}
            </div>
            <Button 
              size="lg" 
              onClick={handleStartParsing}
              disabled={uploadedFiles.length === 0 && !basicInfo.name}
              className="gap-2 shadow-lg shadow-primary/20"
            >
              <Sparkles className="w-5 h-5" />
              开始AI解析
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* 底部占位 */}
        <div className="h-24" />
      </main>
    </div>
  )
}
