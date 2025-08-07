import {useState, useEffect} from 'react'
import {I18nextProvider} from 'react-i18next'
import i18n from './i18n'
import {ThemeProvider} from '@/components/theme-provider'
import {EmotionWheel} from '@/components/emotion-wheel'
import {Header} from '@/components/header'
import {EmotionDetailsModal} from '@/components/emotion-details-modal'
import {EditOverlay} from '@/components/edit-overlay'
import {LearningCarousel} from '@/components/learning-carousel'
import {ExportScreen} from '@/components/export-screen'
import {ExcelImportModal} from '@/components/excel-import-modal'
import {StorageProvider} from '@/context/storage-context'
import {SettingsProvider, useSettings} from '@/context/settings-context'
import {TextSettingsModal} from '@/components/text-settings-modal'
import {Toaster} from '@/components/ui/toaster'
import {useToast} from '@/components/ui/use-toast'
import type {Emotion, NavigationLayerInfo} from '@/types'
import {useTranslation} from 'react-i18next'
import {Breadcrumbs} from '@/components/breadcrumbs'

function AppContent() {
 const [modalEmotion, setModalEmotion] = useState<Emotion | null>(null)
 const [isEditMode, setIsEditMode] = useState(false)
 const [isLearningMode, setIsLearningMode] = useState(false)
 const [isExportMode, setIsExportMode] = useState(false)
 const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState(false)
 const [isTextSettingsModalOpen, setIsTextSettingsModalOpen] = useState(false)
 const [searchQuery, setSearchQuery] = useState('')
 const [currentNavigationPath, setCurrentNavigationPath] = useState<NavigationLayerInfo[]>([])
 const [learningCarouselJumpTarget, setLearningCarouselJumpTarget] = useState<string | null>(null)
 const {toast} = useToast()
 const {t} = useTranslation()
 const {fontFamily} = useSettings()

 useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
   if (e.key === 'Escape') {
    if (isTextSettingsModalOpen) {
     setIsTextSettingsModalOpen(false)
    } else if (modalEmotion && !isLearningMode) {
     setModalEmotion(null)
    } else if (isEditMode) {
     setIsEditMode(false)
    } else if (isLearningMode) {
     setIsLearningMode(false)
    } else if (isExportMode) {
     setIsExportMode(false)
    } else if (isExcelImportModalOpen) {
     setIsExcelImportModalOpen(false)
    } else if (currentNavigationPath.length > 0) {
     setCurrentNavigationPath(prev => prev.slice(0, -1))
    }
   }
  }

  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
 }, [modalEmotion, isEditMode, isLearningMode, isExportMode, isExcelImportModalOpen, isTextSettingsModalOpen, currentNavigationPath])

 useEffect(() => {
  document.documentElement.dir = i18n.dir()
 }, [i18n.language])

 const handleEditEmotionFromCarousel = (emotion: Emotion) => {
  setModalEmotion(emotion)
  setIsEditMode(true)
 }

 const handleEmotionWheelEditRequest = (emotion: Emotion) => {
  setModalEmotion(emotion)
 }

 const handleEmotionWheelDoubleClick = (emotion: Emotion) => {
  // Show emotion details modal on double click
  setModalEmotion(emotion)
  setIsLearningMode(false)
 }

 return (
  <div className="min-h-screen bg-background text-foreground flex flex-col" style={{fontFamily}}>
   <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} isEditMode={isEditMode} setIsEditMode={setIsEditMode} setIsExportMode={setIsExportMode} setIsExcelImportModalOpen={setIsExcelImportModalOpen} setIsTextSettingsModalOpen={setIsTextSettingsModalOpen} />

   <Breadcrumbs
    path={currentNavigationPath}
    onNavigate={index => {
     if (index === -1) {
      setCurrentNavigationPath([])
     } else {
      setCurrentNavigationPath(prev => prev.slice(0, index + 1))
     }
    }}
   />

   <main className={`flex-1 container mx-auto relative flex ${isLearningMode ? 'flex-row py-2 gap-4' : 'flex-col p-4 pt-0'}`}>
    {isExportMode ? (
     <ExportScreen onClose={() => setIsExportMode(false)} />
    ) : isLearningMode ? (
     <>
      <div className="w-1/2 flex flex-col h-full border-r pr-4">
       <EmotionWheel searchQuery={searchQuery} isEditMode={isEditMode && !isLearningMode} currentNavigationPath={currentNavigationPath} setCurrentNavigationPath={setCurrentNavigationPath} onItemEditRequest={handleEmotionWheelEditRequest} onItemViewDoubleClick={handleEmotionWheelDoubleClick} />
      </div>
      <div className="w-1/2 flex flex-col h-full">
       <LearningCarousel onClose={() => setIsLearningMode(false)} onEditEmotion={handleEditEmotionFromCarousel} jumpToEmotionId={learningCarouselJumpTarget} onJumpComplete={() => setLearningCarouselJumpTarget(null)} />
      </div>
     </>
    ) : (
     <div className="flex-1 flex flex-col">
      <EmotionWheel searchQuery={searchQuery} isEditMode={isEditMode} currentNavigationPath={currentNavigationPath} setCurrentNavigationPath={setCurrentNavigationPath} onItemEditRequest={handleEmotionWheelEditRequest} onItemViewDoubleClick={handleEmotionWheelDoubleClick} />
     </div>
    )}
   </main>

   {modalEmotion && !isLearningMode && <EmotionDetailsModal emotion={modalEmotion} isOpen={!!modalEmotion} onClose={() => setModalEmotion(null)} isEditMode={isEditMode} />}

   {isEditMode && (
    <EditOverlay
     onSave={() => {
      setIsEditMode(false)
      toast({
       title: t('toaster.changesSaved'),
       description: t('toaster.wheelUpdated')
      })
     }}
     onCancel={() => setIsEditMode(false)}
    />
   )}

   {isExcelImportModalOpen && <ExcelImportModal isOpen={isExcelImportModalOpen} onClose={() => setIsExcelImportModalOpen(false)} />}

   {isTextSettingsModalOpen && <TextSettingsModal isOpen={isTextSettingsModalOpen} onClose={() => setIsTextSettingsModalOpen(false)} />}
  </div>
 )
}

export default function App() {
 return (
  <I18nextProvider i18n={i18n}>
   <ThemeProvider defaultTheme="system" storageKey="emotion-wheel-theme">
    <SettingsProvider>
     <StorageProvider>
      <AppContent />
      <Toaster />
     </StorageProvider>
    </SettingsProvider>
   </ThemeProvider>
  </I18nextProvider>
 )
}