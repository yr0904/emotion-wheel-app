import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { X, ChevronLeft, ChevronRight, Code, Info, Lightbulb } from 'lucide-react'

interface HelpStep {
  id: string
  titleKey: string
  descriptionKey: string
  codeExample?: string
  selector?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

const helpSteps: HelpStep[] = [
  {
    id: 'emotion-wheel',
    titleKey: 'help.emotionWheel.title',
    descriptionKey: 'help.emotionWheel.description',
    selector: '[data-help="emotion-wheel"]',
    position: 'right',
    codeExample: `// גלגל הרגשות - הרכיב המרכזי
export function EmotionWheel({ searchQuery, isEditMode, ... }) {
  const { activeWheel } = useStorage()
  const { textOrientation, fontSize } = useSettings()
  
  // טיפול בסיבוב הגלגל
  const handleWheelPointerMove = (e) => {
    const angleDiff = calculateAngleDiff(e)
    setRotation(startRotation + angleDiff)
  }
  
  // רינדור חלקי הגלגל
  const renderWheelSegments = (items) => {
    return items.map((item, index) => {
      const angleStep = (2 * Math.PI) / items.length
      // חישוב מיקום וצבע
      return <path d={pathData} fill={item.color} />
    })
  }
}`
  },
  {
    id: 'header-controls',
    titleKey: 'help.header.title',
    descriptionKey: 'help.header.description',
    selector: '[data-help="header"]',
    position: 'bottom',
    codeExample: `// כותרת עם כפתורי שליטה
export function Header({ isEditMode, setIsEditMode, ... }) {
  const { theme, setTheme } = useTheme()
  const { i18n } = useTranslation()
  
  // החלפת ערכת נושא
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }
  
  // מצב עריכה
  const handleEditMode = () => {
    setIsEditMode(!isEditMode)
  }
  
  return (
    <header className="sticky top-0 z-10">
      <Button onClick={toggleTheme}>
        {theme === 'dark' ? <Sun /> : <Moon />}
      </Button>
    </header>
  )
}`
  },
  {
    id: 'search-functionality',
    titleKey: 'help.search.title',
    descriptionKey: 'help.search.description',
    selector: '[data-help="search"]',
    position: 'bottom',
    codeExample: `// פונקציית חיפוש
const searchEmotions = (query: string): Emotion[] => {
  if (!activeWheel || !query.trim()) return []
  
  const normalizedQuery = query.toLowerCase().trim()
  let allResults: Emotion[] = []
  
  // חיפוש רקורסיבי ברגשות
  activeWheel.categories.forEach(category => {
    const categoryResults = searchEmotionsRecursive(
      category.emotions, 
      normalizedQuery, 
      category.id
    )
    allResults = allResults.concat(categoryResults)
  })
  
  return allResults
}

const searchEmotionsRecursive = (emotions, query, categoryId) => {
  let results = []
  for (const emotion of emotions) {
    if (emotion.name.toLowerCase().includes(query) || 
        emotion.description.toLowerCase().includes(query)) {
      results.push({...emotion, categoryId})
    }
    if (emotion.children) {
      results = results.concat(
        searchEmotionsRecursive(emotion.children, query, categoryId)
      )
    }
  }
  return results
}`
  },
  {
    id: 'edit-mode',
    titleKey: 'help.editMode.title',
    descriptionKey: 'help.editMode.description',
    selector: '[data-help="edit-overlay"]',
    position: 'left',
    codeExample: `// מצב עריכה
export function EditOverlay({ onSave, onCancel }) {
  const { activeWheel, addCategory, updateEmotion } = useStorage()
  
  // הוספת קטגוריה חדשה
  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory({
        name: newCategoryName.trim(),
        color: generateRandomColor()
      })
    }
  }
  
  // עדכון רגש
  const handleUpdateEmotion = (emotionId, updates) => {
    updateEmotion(emotionId, updates)
  }
  
  // מחיקת רגש עם אישור
  const handleDeleteEmotion = (emotionId) => {
    if (window.confirm('האם אתה בטוח?')) {
      deleteEmotion(emotionId)
    }
  }
}`
  },
  {
    id: 'learning-mode',
    titleKey: 'help.learningMode.title',
    descriptionKey: 'help.learningMode.description',
    selector: '[data-help="learning"]',
    position: 'left',
    codeExample: `// מצב למידה - קרוסלת רגשות
export function LearningCarousel({ jumpToEmotionId }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  
  // ריצה אוטומטית כל 10 שניות
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % allEmotions.length)
    }, 10000)
    return () => clearInterval(interval)
  }, [allEmotions.length])
  
  // קפיצה לרגש ספציפי
  useEffect(() => {
    if (jumpToEmotionId) {
      const index = allEmotions.findIndex(e => e.id === jumpToEmotionId)
      if (index !== -1) {
        setCurrentIndex(index)
      }
    }
  }, [jumpToEmotionId])
  
  // פיטוח רקורסיבי של כל הרגשות
  const flattenEmotions = (emotions, categoryName) => {
    let result = []
    for (const emotion of emotions) {
      result.push({...emotion, categoryName})
      if (emotion.children) {
        result = result.concat(
          flattenEmotions(emotion.children, categoryName)
        )
      }
    }
    return result
  }
}`
  },
  {
    id: 'navigation',
    titleKey: 'help.navigation.title',
    descriptionKey: 'help.navigation.description',
    selector: '[data-help="breadcrumbs"]',
    position: 'bottom',
    codeExample: `// ניווט ופירורי לחם
export function Breadcrumbs({ path, onNavigate }) {
  const fullPath = [
    { id: 'root', name: t('appName'), type: 'root' },
    ...path
  ]
  
  return (
    <nav className="flex items-center space-x-1">
      {fullPath.map((item, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && <ChevronRight />}
          <Button 
            onClick={() => onNavigate(index - 1)}
            disabled={index === fullPath.length - 1}
          >
            {item.name}
          </Button>
        </React.Fragment>
      ))}
    </nav>
  )
}

// לוגיקת ניווט בגלגל
const handleItemClick = (item) => {
  if ('emotions' in item) {
    // קטגוריה - עבור לרמת הרגשות
    setCurrentNavigationPath([{
      id: item.id, 
      name: item.name, 
      type: 'category'
    }])
  } else if (item.children?.length > 0) {
    // רגש עם ילדים - עבור לתת-רגשות
    setCurrentNavigationPath(prev => [...prev, {
      id: item.id, 
      name: item.name, 
      type: 'emotion'
    }])
  }
}`
  },
  {
    id: 'storage-context',
    titleKey: 'help.storage.title',
    descriptionKey: 'help.storage.description',
    codeExample: `// ניהול מידע עם Context
export function StorageProvider({ children }) {
  const [wheels, setWheels] = useState([])
  const [activeWheelId, setActiveWheelId] = useState('')
  
  // שמירה ב-localStorage
  useEffect(() => {
    if (wheels.length > 0) {
      localStorage.setItem('emotion-wheels', JSON.stringify(wheels))
    }
    if (activeWheelId) {
      localStorage.setItem('active-wheel-id', activeWheelId)
    }
  }, [wheels, activeWheelId])
  
  // הוספת רגש חדש
  const addEmotion = (categoryId, parentId, emotionData) => {
    const newEmotion = {
      ...emotionData,
      id: uuidv4(),
      parentId,
      categoryId,
      children: []
    }
    
    // הוספה רקורסיבית
    const updatedCategories = activeWheel.categories.map(cat => {
      if (cat.id === categoryId) {
        return {
          ...cat, 
          emotions: addEmotionRecursive(cat.emotions, parentId, newEmotion)
        }
      }
      return cat
    })
    
    updateWheel({ ...activeWheel, categories: updatedCategories })
  }
  
  // חיפוש רקורסיבי
  const findEmotionRecursive = (emotions, emotionId) => {
    for (const emotion of emotions) {
      if (emotion.id === emotionId) return emotion
      if (emotion.children) {
        const found = findEmotionRecursive(emotion.children, emotionId)
        if (found) return found
      }
    }
    return null
  }
}`
  },
  {
    id: 'settings-context',
    titleKey: 'help.settings.title',
    descriptionKey: 'help.settings.description',
    selector: '[data-help="settings"]',
    codeExample: `// הגדרות תצוגה
export function SettingsProvider({ children }) {
  const [textOrientation, setTextOrientation] = useState('radial')
  const [fontFamily, setFontFamily] = useState('Inter')
  const [fontSize, setFontSize] = useState(10)
  
  // שמירה אוטומטית של הגדרות
  useEffect(() => {
    localStorage.setItem('emotionWheel-textOrientation', textOrientation)
  }, [textOrientation])
  
  useEffect(() => {
    localStorage.setItem('emotionWheel-fontFamily', fontFamily)
    // עדכון משתנה CSS גלובלי
    document.documentElement.style.setProperty(
      '--app-font-family', 
      fontFamily
    )
  }, [fontFamily])
  
  const value = {
    textOrientation, setTextOrientation,
    fontFamily, setFontFamily,
    fontSize, setFontSize,
    // ... שאר ההגדרות
  }
  
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}`
  },
  {
    id: 'internationalization',
    titleKey: 'help.i18n.title',
    descriptionKey: 'help.i18n.description',
    codeExample: `// תמיכה רב-לשונית
// i18n.ts
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      he: { translation: heTranslation }
    },
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    }
  })

// שימוש ברכיבים
export function MyComponent() {
  const { t, i18n } = useTranslation()
  
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng)
  }
  
  return (
    <div>
      <h1>{t('header.title')}</h1>
      <button onClick={() => changeLanguage('he')}>
        עברית
      </button>
    </div>
  )
}

// עדכון כיוון הטקסט
useEffect(() => {
  document.documentElement.dir = i18n.dir()
}, [i18n.language])`
  }
]

interface HelpOverlayProps {
  isOpen: boolean
  onClose: () => void
}

export function HelpOverlay({ isOpen, onClose }: HelpOverlayProps) {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState(0)
  const [activeTab, setActiveTab] = useState('explanation')

  useEffect(() => {
    if (isOpen) {
      // הדגשת האלמנט הרלוונטי
      const step = helpSteps[currentStep]
      if (step.selector) {
        const element = document.querySelector(step.selector)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
          element.classList.add('help-highlight')
        }
      }
    }
    
    return () => {
      // הסרת הדגשות
      document.querySelectorAll('.help-highlight').forEach(el => {
        el.classList.remove('help-highlight')
      })
    }
  }, [currentStep, isOpen])

  const currentHelpStep = helpSteps[currentStep]

  const nextStep = () => {
    if (currentStep < helpSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="bg-background border rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-3">
              <Lightbulb className="h-6 w-6 text-primary" />
              <div>
                <h2 className="text-xl font-bold">{t('help.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  {t('help.subtitle')} ({currentStep + 1}/{helpSteps.length})
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Steps Navigation */}
            <div className="w-64 border-r p-4 bg-muted/30">
              <h3 className="font-medium mb-3">{t('help.steps')}</h3>
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {helpSteps.map((step, index) => (
                    <button
                      key={step.id}
                      onClick={() => goToStep(index)}
                      className={`w-full text-left p-3 rounded-md text-sm transition-colors ${
                        index === currentStep
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-background'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant={index === currentStep ? 'secondary' : 'outline'}>
                          {index + 1}
                        </Badge>
                        <span className="font-medium">
                          {t(step.titleKey)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
              <div className="p-6 flex-1 overflow-hidden">
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Badge variant="outline">{currentStep + 1}</Badge>
                      {t(currentHelpStep.titleKey)}
                    </CardTitle>
                    <CardDescription>
                      {t(currentHelpStep.descriptionKey)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-full overflow-hidden">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="explanation" className="flex items-center gap-2">
                          <Info className="h-4 w-4" />
                          {t('help.explanation')}
                        </TabsTrigger>
                        <TabsTrigger value="code" className="flex items-center gap-2">
                          <Code className="h-4 w-4" />
                          {t('help.code')}
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="explanation" className="flex-1 mt-4">
                        <ScrollArea className="h-full">
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <div className="space-y-4 text-sm leading-relaxed">
                              {t(currentHelpStep.descriptionKey)}
                            </div>
                          </div>
                        </ScrollArea>
                      </TabsContent>
                      
                      <TabsContent value="code" className="flex-1 mt-4">
                        <ScrollArea className="h-full">
                          {currentHelpStep.codeExample ? (
                            <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto">
                              <code className="text-foreground font-mono">
                                {currentHelpStep.codeExample}
                              </code>
                            </pre>
                          ) : (
                            <p className="text-muted-foreground text-center py-8">
                              {t('help.noCode')}
                            </p>
                          )}
                        </ScrollArea>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>

              {/* Navigation */}
              <div className="p-6 border-t">
                <div className="flex items-center justify-between">
                  <Button 
                    variant="outline" 
                    onClick={prevStep} 
                    disabled={currentStep === 0}
                    className="flex items-center gap-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {t('help.previous')}
                  </Button>
                  
                  <div className="flex gap-1">
                    {helpSteps.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => goToStep(index)}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          index === currentStep ? 'bg-primary' : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>

                  <Button 
                    variant="outline" 
                    onClick={nextStep} 
                    disabled={currentStep === helpSteps.length - 1}
                    className="flex items-center gap-2"
                  >
                    {t('help.next')}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}