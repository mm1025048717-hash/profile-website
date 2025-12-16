import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ParsedProfile } from './ai'

// 上传的文件
interface UploadedFile {
  id: string
  name: string
  type: string
  size: number
  url: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  content?: string
}

// 应用状态
interface AppState {
  // 当前编辑的Profile
  currentProfile: Partial<ParsedProfile> | null
  setCurrentProfile: (profile: Partial<ParsedProfile> | null) => void
  updateProfile: (updates: Partial<ParsedProfile>) => void
  
  // 上传的文件
  uploadedFiles: UploadedFile[]
  addFile: (file: UploadedFile) => void
  updateFileStatus: (id: string, status: UploadedFile['status'], content?: string) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  
  // 解析状态
  parsingStatus: 'idle' | 'parsing' | 'completed' | 'failed'
  setParsingStatus: (status: AppState['parsingStatus']) => void
  parsingProgress: number
  setParsingProgress: (progress: number) => void
  
  // 生成的Profile ID
  generatedProfileId: string | null
  setGeneratedProfileId: (id: string | null) => void
  
  // 社交链接
  socialLinks: Array<{ platform: string; url: string }>
  setSocialLinks: (links: Array<{ platform: string; url: string }>) => void
  addSocialLink: (link: { platform: string; url: string }) => void
  removeSocialLink: (index: number) => void
  
  // 媒体文件
  mediaFiles: Array<{
    id: string
    type: 'image' | 'video'
    url: string
    title?: string
  }>
  addMediaFile: (file: AppState['mediaFiles'][0]) => void
  removeMediaFile: (id: string) => void
  clearMediaFiles: () => void
  
  // 重置状态
  reset: () => void
}

const initialState = {
  currentProfile: null,
  uploadedFiles: [],
  parsingStatus: 'idle' as const,
  parsingProgress: 0,
  generatedProfileId: null,
  socialLinks: [],
  mediaFiles: [],
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      
      setCurrentProfile: (profile) => set({ currentProfile: profile }),
      updateProfile: (updates) => set((state) => ({
        currentProfile: state.currentProfile 
          ? { ...state.currentProfile, ...updates }
          : updates
      })),
      
      addFile: (file) => set((state) => ({
        uploadedFiles: [...state.uploadedFiles, file]
      })),
      updateFileStatus: (id, status, content) => set((state) => ({
        uploadedFiles: state.uploadedFiles.map(f =>
          f.id === id ? { ...f, status, content: content ?? f.content } : f
        )
      })),
      removeFile: (id) => set((state) => ({
        uploadedFiles: state.uploadedFiles.filter(f => f.id !== id)
      })),
      clearFiles: () => set({ uploadedFiles: [] }),
      
      setParsingStatus: (status) => set({ parsingStatus: status }),
      setParsingProgress: (progress) => set({ parsingProgress: progress }),
      
      setGeneratedProfileId: (id) => set({ generatedProfileId: id }),
      
      setSocialLinks: (links) => set({ socialLinks: links }),
      addSocialLink: (link) => set((state) => ({
        socialLinks: [...state.socialLinks, link]
      })),
      removeSocialLink: (index) => set((state) => ({
        socialLinks: state.socialLinks.filter((_, i) => i !== index)
      })),
      
      addMediaFile: (file) => set((state) => ({
        mediaFiles: [...state.mediaFiles, file]
      })),
      removeMediaFile: (id) => set((state) => ({
        mediaFiles: state.mediaFiles.filter(f => f.id !== id)
      })),
      clearMediaFiles: () => set({ mediaFiles: [] }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'profile-generator-storage',
    }
  )
)

