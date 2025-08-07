import {useState, useEffect, useMemo} from 'react'
import {motion, AnimatePresence} from 'framer-motion'
import {useTranslation} from 'react-i18next'
import {useStorage} from '@/context/storage-context'
import {Button} from '@/components/ui/button'
import {Slider} from '@/components/ui/slider'
import {Label} from '@/components/ui/label'
import {ChevronLeft, ChevronRight, X, Edit, AlertCircle, Play, Pause, BookOpen, Gauge} from 'lucide-react'
import {calculateIntensityColor} from '@/lib/utils'
import type {Emotion} from '@/types'

interface LearningCarouselProps {
 onClose: () => void
 onEditEmotion: (emotion: Emotion) => void
 jumpToEmotionId: string | null
 onJumpComplete: () => void
}

interface FlattenedEmotion extends Emotion {
 categoryName: string
 categoryColor: string
}

const flattenEmotionsRecursive = (emotions: Emotion[], categoryName: string, categoryColor: string): FlattenedEmotion[] => {
 let result: FlattenedEmotion[] = []
 for (const emotion of emotions) {
  result.push({...emotion, categoryName, categoryColor})
  if (emotion.children) {
   result = result.concat(flattenEmotionsRecursive(emotion.children, categoryName, categoryColor))
  }
 }
 return result
}

const intensityLabels = [
 'נמוכה מאוד', // 1
 'נמוכה', // 2
 'נמוכה-בינונית', // 3
 'בינונית נמוכה', // 4
 'בינונית', // 5
 'בינונית גבוהה', // 6
 'בינונית-גבוהה', // 7
 'גבוהה', // 8
 'גבוהה מאוד', // 9
 'עזה ביותר' // 10
]

export function LearningCarousel({onClose, onEditEmotion, jumpToEmotionId, onJumpComplete}: LearningCarouselProps) {
 const {activeWheel, updateEmotion} = useStorage()
 const {t} = useTranslation()
 const [currentIndex, setCurrentIndex] = useState(0)
 const [direction, setDirection] = useState(0) // 0 for no animation, 1 for next, -1 for prev
 const [isAutoPlay, setIsAutoPlay] = useState(true)

 const allEmotions = useMemo(() => {
  if (!activeWheel) return []
  return activeWheel.categories.flatMap(category => flattenEmotionsRecursive(category.emotions, category.name, category.color))
 }, [activeWheel])

 useEffect(() => {
  if (!isAutoPlay || allEmotions.length === 0) return

  const interval = setInterval(() => {
   setDirection(1)
   setCurrentIndex(prevIndex => (prevIndex + 1) % allEmotions.length)
  }, 8000) // Auto-cycle every 8 seconds

  return () => clearInterval(interval)
 }, [allEmotions.length, isAutoPlay])

 useEffect(() => {
  if (jumpToEmotionId && allEmotions.length > 0) {
   const index = allEmotions.findIndex(e => e.id === jumpToEmotionId)
   if (index !== -1) {
    setDirection(0) // No slide animation for direct jump
    setCurrentIndex(index)
    setIsAutoPlay(false) // Stop auto-play when jumping to specific emotion
   }
   onJumpComplete() // Signal that the jump has been processed
  }
 }, [jumpToEmotionId, allEmotions, onJumpComplete])

 const handlePrevious = () => {
  if (allEmotions.length === 0) return
  setIsAutoPlay(false) // Stop auto-play on manual navigation
  setDirection(-1)
  setCurrentIndex(prevIndex => (prevIndex === 0 ? allEmotions.length - 1 : prevIndex - 1))
 }

 const handleNext = () => {
  if (allEmotions.length === 0) return
  setIsAutoPlay(false) // Stop auto-play on manual navigation
  setDirection(1)
  setCurrentIndex(prevIndex => (prevIndex + 1) % allEmotions.length)
 }

 const toggleAutoPlay = () => {
  setIsAutoPlay(!isAutoPlay)
 }

 const handleIntensityChange = (newIntensity: number[]) => {
  const currentEmotion = allEmotions[currentIndex]
  if (currentEmotion) {
   updateEmotion(currentEmotion.id, {intensity: newIntensity[0]})
  }
 }

 if (!activeWheel) return null

 if (allEmotions.length === 0) {
  return (
   <motion.div className="h-full flex flex-col items-center justify-center bg-card border rounded-lg shadow-lg p-6 text-center" initial={{opacity: 0, x: 50}} animate={{opacity: 1, x: 0}} exit={{opacity: 0, x: 50}} transition={{type: 'spring', stiffness: 260, damping: 20}}>
    <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
    <p className="text-muted-foreground mb-4">{t('learningCarousel.noEmotions')}</p>
    <Button variant="outline" onClick={onClose}>
     {t('learningCarousel.close')}
    </Button>
   </motion.div>
  )
 }

 const currentEmotion = allEmotions[currentIndex]
 const currentIntensity = currentEmotion.intensity || 5 // Default to middle (5 out of 10)
 const intensityColor = calculateIntensityColor(currentEmotion.color, currentIntensity)

 const handleEditClick = () => {
  onEditEmotion(currentEmotion)
 }

 const variants = {
  enter: (direction: number) => {
   if (direction === 0) return {x: 0, opacity: 1} // No x-translation for jump
   return {x: direction > 0 ? '100%' : '-100%', opacity: 0}
  },
  center: {x: 0, opacity: 1},
  exit: (direction: number) => {
   if (direction === 0) return {opacity: 0} // No x-translation for jump, just fade
   return {x: direction < 0 ? '100%' : '-100%', opacity: 0}
  }
 }

 return (
  <motion.div
   className="h-full flex flex-col bg-card border rounded-lg shadow-lg overflow-hidden"
   initial={{opacity: 0, x: 50}} // Animate from right
   animate={{opacity: 1, x: 0}}
   exit={{opacity: 0, x: 50}}
   transition={{type: 'spring', stiffness: 260, damping: 20}}
  >
   {/* Header */}
   <div className="p-4 border-b bg-muted/5">
    <div className="flex items-center justify-between">
     <div className="flex items-center gap-2">
      <BookOpen className="h-5 w-5 text-primary" />
      <h3 className="text-lg font-semibold">{t('learningCarousel.title')}</h3>
     </div>
     <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" onClick={toggleAutoPlay} className="h-8 w-8" aria-label={isAutoPlay ? 'עצור הצגה אוטומטית' : 'התחל הצגה אוטומטית'}>
       {isAutoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={handleEditClick} className="h-8 w-8" aria-label={t('learningCarousel.editEmotion')}>
       <Edit className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8" aria-label={t('learningCarousel.close')}>
       <X className="h-4 w-4" />
      </Button>
     </div>
    </div>
   </div>

   {/* Content */}
   <div className="flex-1 relative overflow-hidden">
    <AnimatePresence initial={false} custom={direction} mode="wait">
     <motion.div key={currentEmotion.id} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{type: 'spring', stiffness: 300, damping: 30}} className="absolute inset-0 p-6 overflow-y-auto">
      {/* Emotion Header */}
      <div className="flex items-center gap-3 mb-4">
       <div className="w-6 h-6 rounded-full flex-shrink-0 border-2 border-white shadow-sm transition-colors duration-300" style={{backgroundColor: intensityColor}} />
       <div>
        <h4 className="text-2xl font-bold mb-1">{currentEmotion.name}</h4>
        <div className="text-sm text-muted-foreground">
         {t('learningCarousel.categoryLabel')}
         <span className="font-medium ml-1" style={{color: currentEmotion.categoryColor}}>
          {currentEmotion.categoryName}
         </span>
        </div>
       </div>
      </div>

      {/* Intensity Control */}
      <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
       <div className="flex items-center gap-2 mb-3">
        <Gauge className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <Label className="text-sm font-semibold text-blue-800 dark:text-blue-200">מד עוצמת הרגש</Label>
       </div>
       <div className="space-y-3">
        <div className="relative">
         <Slider
          value={[currentIntensity]}
          onValueChange={handleIntensityChange}
          min={1}
          max={10}
          step={1}
          className="w-full"
         />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
         {Array.from({length: 10}, (_, i) => (
          <span key={i + 1}>{i + 1}</span>
         ))}
        </div>
        <div className="text-center">
         <span className="inline-flex items-center gap-1 px-2 py-1 bg-white dark:bg-gray-800 rounded-full text-sm font-medium border">
          <div className="w-3 h-3 rounded-full transition-colors duration-300" style={{backgroundColor: intensityColor}} />
          עוצמה {intensityLabels[currentIntensity - 1]} ({currentIntensity}/10)
         </span>
        </div>
       </div>
      </div>

      {/* Description */}
      {currentEmotion.description && (
       <div className="mb-6">
        <p className="text-base leading-relaxed whitespace-pre-wrap">{currentEmotion.description}</p>
       </div>
      )}

      {/* Examples */}
      {currentEmotion.examples.length > 0 && (
       <div className="mb-6">
        <h5 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">{t('learningCarousel.examplesLabel')}</h5>
        <ul className="space-y-2">
         {currentEmotion.examples.map((example, index) => (
          <li key={index} className="flex items-start gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
           <span className="text-sm">{example}</span>
          </li>
         ))}
        </ul>
       </div>
      )}

      {/* Reflection Prompt */}
      {currentEmotion.reflectionPrompt && (
       <div className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-4">
        <h5 className="text-sm font-semibold mb-2 text-primary flex items-center gap-2">
         <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-primary" />
         </div>
         {t('learningCarousel.reflectionLabel')}
        </h5>
        <p className="text-sm italic leading-relaxed">{currentEmotion.reflectionPrompt}</p>
       </div>
      )}
     </motion.div>
    </AnimatePresence>
   </div>

   {/* Footer Navigation */}
   <div className="p-4 border-t bg-muted/5">
    <div className="flex items-center justify-between">
     <Button variant="outline" size="icon" onClick={handlePrevious} disabled={allEmotions.length <= 1} className="h-9 w-9">
      <ChevronLeft className="h-4 w-4" />
     </Button>

     <div className="flex items-center gap-3">
      <div className="text-sm text-muted-foreground font-medium">
       {currentIndex + 1} {t('learningCarousel.of')} {allEmotions.length}
      </div>
      {isAutoPlay && (
       <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span>אוטומטי</span>
       </div>
      )}
     </div>

     <Button variant="outline" size="icon" onClick={handleNext} disabled={allEmotions.length <= 1} className="h-9 w-9">
      <ChevronRight className="h-4 w-4" />
     </Button>
    </div>

    {/* Progress Bar */}
    <div className="mt-3 w-full bg-muted rounded-full h-1">
     <div className="bg-primary h-1 rounded-full transition-all duration-300 ease-out" style={{width: `${((currentIndex + 1) / allEmotions.length) * 100}%`}} />
    </div>
   </div>
  </motion.div>
 )
}