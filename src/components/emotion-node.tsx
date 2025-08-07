import type React from 'react'
import {useState} from 'react'
import {useTranslation} from 'react-i18next'
import type {Emotion} from '@/types'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Textarea} from '@/components/ui/textarea'
import {Plus, Edit2, Trash2, ChevronDown, ChevronRight} from 'lucide-react'
import {ToneSlider} from '@/components/ui/tone-slider' // Added import
import {Label} from '@/components/ui/label';

interface EmotionNodeProps {
 emotion: Emotion
 categoryId: string
 onUpdateEmotion: (emotionId: string, updates: Partial<Emotion>) => void
 onDeleteEmotion: (emotionId: string) => void
 onAddSubEmotion: (parentId: string, categoryId: string) => void
 level: number
}

const EmotionNode: React.FC<EmotionNodeProps> = ({emotion, categoryId, onUpdateEmotion, onDeleteEmotion, onAddSubEmotion, level}) => {
 const {t} = useTranslation()
 const [isEditing, setIsEditing] = useState(false)
 const [editedName, setEditedName] = useState(emotion.name)
 const [editedDescription, setEditedDescription] = useState(emotion.description)
 const [editedColor, setEditedColor] = useState(emotion.color); // Added for color editing
 const [isExpanded, setIsExpanded] = useState(true)

 const handleSave = () => {
  onUpdateEmotion(emotion.id, {name: editedName, description: editedDescription, color: editedColor})
  setIsEditing(false)
 }

 const handleColorChange = (newColor: string) => {
  setEditedColor(newColor);
  // Optionally, call onUpdateEmotion immediately if live updates are desired without hitting 'Save'
  // onUpdateEmotion(emotion.id, { color: newColor });
 };

 return (
  <div style={{marginLeft: `${level * 20}px`}} className="my-2 p-2 border rounded-md bg-card">
   <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
     {emotion.children && emotion.children.length > 0 && (
      <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)} className="h-6 w-6">
       {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </Button>
     )}
     <div className="w-3 h-3 rounded-full flex-shrink-0" style={{backgroundColor: isEditing ? editedColor : emotion.color}} />
     {isEditing ? <Input value={editedName} onChange={e => setEditedName(e.target.value)} className="h-8" /> : <span className="font-medium">{emotion.name}</span>}
    </div>
    <div className="flex items-center gap-1">
     <Button variant="ghost" size="icon" onClick={() => onAddSubEmotion(emotion.id, categoryId)} title={t('editOverlay.addSubEmotion')} className="h-7 w-7">
      <Plus className="h-4 w-4" />
     </Button>
     <Button variant="ghost" size="icon" onClick={() => {
       setIsEditing(!isEditing);
       if (!isEditing) { // When entering edit mode, sync state
         setEditedName(emotion.name);
         setEditedDescription(emotion.description);
         setEditedColor(emotion.color);
       }
      }} title={t('editOverlay.edit')} className="h-7 w-7">
      <Edit2 className="h-4 w-4" />
     </Button>
     <Button variant="ghost" size="icon" onClick={() => onDeleteEmotion(emotion.id)} title={t('editOverlay.delete')} className="h-7 w-7 text-destructive">
      <Trash2 className="h-4 w-4" />
     </Button>
    </div>
   </div>
   {isEditing && (
    <div className="mt-2 space-y-2">
     <Label htmlFor={`desc-${emotion.id}`}>{t('emotionDetailsModal.description')}</Label>
     <Textarea id={`desc-${emotion.id}`} value={editedDescription} onChange={e => setEditedDescription(e.target.value)} placeholder={t('editOverlay.briefDescriptionPlaceholder')} rows={2} />
     
     <Label htmlFor={`color-input-${emotion.id}`}>{t('emotionDetailsModal.color')}</Label>
      <div className="flex items-center gap-2">
        <input type="color" id={`color-input-${emotion.id}`} value={editedColor} onChange={e => handleColorChange(e.target.value)} className="w-8 h-8 rounded cursor-pointer border p-0.5 bg-background" />
        <Input value={editedColor} onChange={e => handleColorChange(e.target.value)} className="font-mono flex-1 h-8" />
      </div>

     <ToneSlider initialColor={editedColor} onColorChange={handleColorChange} label={t('emotionDetailsModal.toneAdjust')} />
     
     <div className="flex gap-2 pt-2">
        <Button size="sm" onClick={handleSave}>
        {t('editOverlay.save')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
        {t('editOverlay.cancel')}
        </Button>
     </div>
    </div>
   )}
   {isExpanded && emotion.children && emotion.children.length > 0 && (
    <div className="mt-2">
     {emotion.children.map(child => (
      <EmotionNode key={child.id} emotion={child} categoryId={categoryId} onUpdateEmotion={onUpdateEmotion} onDeleteEmotion={onDeleteEmotion} onAddSubEmotion={onAddSubEmotion} level={level + 1} />
     ))}
    </div>
   )}
  </div>
 )
}

export default EmotionNode

