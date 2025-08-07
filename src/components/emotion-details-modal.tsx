import {useState, useEffect, useMemo} from 'react'
import {useTranslation} from 'react-i18next'
import {X} from 'lucide-react'
import type {Emotion} from '@/types'
import {useStorage} from '@/context/storage-context'
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Textarea} from '@/components/ui/textarea'
import {ToneSlider} from '@/components/ui/tone-slider'
import {Slider} from '@/components/ui/slider'
import {Label} from '@/components/ui/label'
import {Gauge, Edit3, Save} from 'lucide-react'
import {calculateIntensityColor} from '@/lib/utils'

interface EmotionDetailsModalProps {
 emotion: Emotion
 isOpen: boolean
 onClose: () => void
 initialEditMode?: boolean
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

export function EmotionDetailsModal({emotion: initialEmotion, isOpen, onClose, initialEditMode = false}: EmotionDetailsModalProps) {
 const {updateEmotion, deleteEmotion, getEmotionPath, activeWheel} = useStorage()
 const {t} = useTranslation()
 
 // State management
 const [emotion, setEmotion] = useState<Emotion>(initialEmotion)
 const [examples, setExamples] = useState<string[]>(initialEmotion.examples)
 const [newExample, setNewExample] = useState('')
 const [isEditMode, setIsEditMode] = useState(initialEditMode)
 const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

 // Reset state when emotion changes
 useEffect(() => {
  setEmotion(initialEmotion)
  setExamples(initialEmotion.examples)
  setHasUnsavedChanges(false)
 }, [initialEmotion])

 // Memoized calculations for performance
 const emotionPath = useMemo(() => getEmotionPath(emotion.id), [emotion.id, getEmotionPath])
 const category = useMemo(() => 
  activeWheel?.categories.find(c => c.id === emotion.categoryId), 
  [activeWheel?.categories, emotion.categoryId]
 )
 const currentIntensity = useMemo(() => emotion.intensity || 5, [emotion.intensity])
 const intensityColor = useMemo(() => 
  calculateIntensityColor(emotion.color, currentIntensity), 
  [emotion.color, currentIntensity]
 )
 const intensityNumbers = useMemo(() => Array.from({length: 10}, (_, i) => i + 1), [])

 // Handlers
 const handleSave = () => {
  if (!hasUnsavedChanges) return
  
  const {children, parentId, categoryId, ...updatableEmotionData} = emotion
  updateEmotion(emotion.id, {...updatableEmotionData, examples})
  setHasUnsavedChanges(false)
  setIsEditMode(false)
 }

 const handleDelete = () => {
  if (window.confirm(t('emotionDetailsModal.deleteEmotionConfirmation'))) {
   deleteEmotion(emotion.id)
   onClose()
  }
 }

 const handleClose = () => {
  if (hasUnsavedChanges) {
   if (window.confirm('יש לך שינויים שלא נשמרו. האם אתה בטוח שברצונך לסגור?')) {
    setHasUnsavedChanges(false)
    setIsEditMode(false)
    onClose()
   }
  } else {
   onClose()
  }
 }

 const handleAddExample = () => {
  if (newExample.trim()) {
   const newExamples = [...examples, newExample.trim()]
   setExamples(newExamples)
   setNewExample('')
   setHasUnsavedChanges(true)
  }
 }

 const handleRemoveExample = (index: number) => {
  setExamples(examples.filter((_, i) => i !== index))
  setHasUnsavedChanges(true)
 }

 const handleInputChange = (field: keyof Emotion, value: string) => {
  setEmotion(prev => ({...prev, [field]: value}))
  setHasUnsavedChanges(true)
 }

 const handleColorChange = (colorValue: string) => {
  setEmotion(prev => ({...prev, color: colorValue}))
  setHasUnsavedChanges(true)
 }

 const handleIntensityChange = (newIntensity: number[]) => {
  const intensityValue = newIntensity[0]
  setEmotion(prev => ({...prev, intensity: intensityValue}))
  // שמירה ישירה ללא צורך במצב עריכה
  const {children, parentId, categoryId, ...updatableEmotionData} = {...emotion, intensity: intensityValue}
  updateEmotion(emotion.id, updatableEmotionData)
 }

 const handleExampleChange = (index: number, value: string) => {
  const newExamples = [...examples]
  newExamples[index] = value
  setExamples(newExamples)
  setHasUnsavedChanges(true)
 }

 const toggleEditMode = () => {
  setIsEditMode(!isEditMode)
 }

 return (
  <Dialog open={isOpen} onOpenChange={handleClose}>
   <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
    <DialogHeader className="relative">
     {/* כפתור X מותאם אישית */}
     <Button
      variant="ghost"
      size="icon"
      onClick={handleClose}
      className="absolute left-0 top-0 h-6 w-6 rounded-sm opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
     >
      <X className="h-4 w-4" />
      <span className="sr-only">סגור</span>
     </Button>
     
     <DialogTitle className="flex items-center gap-2 pr-8">
      <div className="w-4 h-4 rounded-full flex-shrink-0 transition-colors duration-300" style={{backgroundColor: intensityColor}} />
      {isEditMode ? (
       <Input 
        value={emotion.name} 
        onChange={e => handleInputChange('name', e.target.value)} 
        className="text-lg font-semibold leading-none tracking-tight border-0 p-0 h-auto bg-transparent focus-visible:ring-0" 
       />
      ) : (
       emotion.name
      )}
     </DialogTitle>
     <DialogDescription>
      {t('emotionDetailsModal.category', {categoryName: category?.name || '...'})}
     </DialogDescription>
    </DialogHeader>

    {emotionPath.length > 1 && (
     <div className="text-xs text-muted-foreground -mt-3 mb-3 px-6">
      {emotionPath
       .slice(0, -1)
       .map(e => e.name)
       .join(' > ')}
     </div>
    )}

    <div className="space-y-4 py-2 px-6">
     {/* Intensity Control - Always Visible */}
     <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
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
         <span key={10 - i}>{10 - i}</span>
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

     {isEditMode ? (
      <>
       <div>
        <Label htmlFor="emotion-description">{t('emotionDetailsModal.description')}</Label>
        <Textarea 
         id="emotion-description" 
         value={emotion.description} 
         onChange={e => handleInputChange('description', e.target.value)} 
         rows={3} 
        />
       </div>
       <div>
        <Label htmlFor="emotion-reflection">{t('emotionDetailsModal.reflectionPrompt')}</Label>
        <Textarea 
         id="emotion-reflection" 
         value={emotion.reflectionPrompt || ''} 
         onChange={e => handleInputChange('reflectionPrompt', e.target.value)} 
         rows={2} 
         placeholder={t('emotionDetailsModal.reflectionPlaceholder')} 
        />
       </div>
       <div>
        <Label>{t('emotionDetailsModal.color')}</Label>
        <div className="flex items-center gap-2 mt-1">
         <input 
          type="color" 
          value={emotion.color} 
          onChange={e => handleColorChange(e.target.value)} 
          className="w-10 h-10 rounded cursor-pointer border p-0.5 bg-background" 
         />
         <Input 
          value={emotion.color} 
          onChange={e => handleColorChange(e.target.value)} 
          className="font-mono flex-1" 
         />
        </div>
       </div>
       <ToneSlider 
        initialColor={emotion.color} 
        onColorChange={handleColorChange} 
        label={t('emotionDetailsModal.toneAdjust')} 
       />
       <div>
        <Label>{t('emotionDetailsModal.examples')}</Label>
        <ul className="space-y-2 mb-2 mt-1">
         {examples.map((example, index) => (
          <li key={index} className="flex items-center gap-2">
           <Input
            value={example}
            onChange={e => handleExampleChange(index, e.target.value)}
           />
           <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleRemoveExample(index)} 
            className="h-8 w-8 flex-shrink-0"
           >
            <X className="h-4 w-4" />
           </Button>
          </li>
         ))}
        </ul>
        <div className="flex items-center gap-2">
         <Input
          value={newExample}
          onChange={e => setNewExample(e.target.value)}
          placeholder={t('emotionDetailsModal.addExamplePlaceholder')}
          onKeyDown={e => {
           if (e.key === 'Enter') {
            e.preventDefault()
            handleAddExample()
           }
          }}
         />
         <Button onClick={handleAddExample} size="sm" className="flex-shrink-0">
          {t('emotionDetailsModal.addExample')}
         </Button>
        </div>
       </div>
      </>
     ) : (
      <>
       <p className="text-sm whitespace-pre-wrap">{emotion.description}</p>
       {emotion.examples.length > 0 && (
        <div>
         <h3 className="text-sm font-medium mb-1">{t('emotionDetailsModal.examples')}</h3>
         <ul className="list-disc list-inside text-sm space-y-1">
          {emotion.examples.map((example, index) => (
           <li key={index}>{example}</li>
          ))}
         </ul>
        </div>
       )}
       {emotion.reflectionPrompt && (
        <div className="bg-muted p-3 rounded-md">
         <h3 className="text-sm font-medium mb-1">{t('emotionDetailsModal.reflectionPrompt')}</h3>
         <p className="text-sm italic">{emotion.reflectionPrompt}</p>
        </div>
       )}
      </>
     )}
    </div>

    <DialogFooter className="flex justify-between sm:justify-between pt-2 px-6 pb-6">
     {isEditMode ? (
      <>
       <Button variant="destructive" onClick={handleDelete}>
        {t('emotionDetailsModal.delete')}
       </Button>
       <div className="flex gap-2">
        <Button variant="outline" onClick={toggleEditMode}>
         ביטול
        </Button>
        <Button onClick={handleSave} disabled={!hasUnsavedChanges}>
         <Save className="h-4 w-4 mr-2" />
         שמור שינויים
        </Button>
       </div>
      </>
     ) : (
      <div className="flex justify-between w-full">
       <Button variant="outline" onClick={toggleEditMode}>
        <Edit3 className="h-4 w-4 mr-2" />
        ערוך
       </Button>
       <Button variant="destructive" onClick={handleDelete}>
        מחק
       </Button>
      </div>
     )}
    </DialogFooter>
   </DialogContent>
  </Dialog>
 )
}