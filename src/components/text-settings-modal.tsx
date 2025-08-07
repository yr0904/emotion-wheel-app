import {useTranslation} from 'react-i18next'
import {useSettings, type TextOrientation, type TextAlign, type TextVerticalAlign} from '@/context/settings-context'
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import {Label} from '@/components/ui/label'
import {RadioGroup, RadioGroupItem} from '@/components/ui/radio-group'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select'
import {Slider} from '@/components/ui/slider'
import {Switch} from '@/components/ui/switch'

interface TextSettingsModalProps {
 isOpen: boolean
 onClose: () => void
}

const fontOptions = [
 {name: 'Inter', value: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'},
 {name: 'Roboto', value: 'Roboto, sans-serif'},
 {name: 'Open Sans', value: '"Open Sans", sans-serif'},
 {name: 'Lato', value: 'Lato, sans-serif'},
 {name: 'Montserrat', value: 'Montserrat, sans-serif'},
 {name: 'Arial', value: 'Arial, Helvetica, sans-serif'},
 {name: 'Georgia', value: 'Georgia, serif'},
 {name: 'Times New Roman', value: '"Times New Roman", Times, serif'},
 {name: 'Courier New', value: '"Courier New", Courier, monospace'},
 {name: 'Verdana', value: 'Verdana, Geneva, sans-serif'},
 {name: 'Comic Sans MS', value: '"Comic Sans MS", cursive, sans-serif'}
]

const textOrientationOptions: {labelKey: string; value: TextOrientation}[] = [
 {labelKey: 'settingsModal.orientationRadial', value: 'radial'},
 {labelKey: 'settingsModal.orientationTangential', value: 'tangential'},
 {labelKey: 'settingsModal.orientationHorizontal', value: 'horizontal'}
]

const textAlignOptions: {labelKey: string; value: TextAlign}[] = [
 {labelKey: 'settingsModal.alignLeft', value: 'left'},
 {labelKey: 'settingsModal.alignCenter', value: 'center'},
 {labelKey: 'settingsModal.alignRight', value: 'right'}
]

const textVerticalAlignOptions: {labelKey: string; value: TextVerticalAlign}[] = [
 {labelKey: 'settingsModal.verticalAlignTop', value: 'top'},
 {labelKey: 'settingsModal.verticalAlignMiddle', value: 'middle'},
 {labelKey: 'settingsModal.verticalAlignBottom', value: 'bottom'}
]

export function TextSettingsModal({isOpen, onClose}: TextSettingsModalProps) {
 const {t} = useTranslation()
 const {
  textOrientation,
  setTextOrientation,
  fontFamily,
  setFontFamily,
  textAlign,
  setTextAlign,
  textVerticalAlign,
  setTextVerticalAlign,
  fontSize,
  setFontSize,
  fontWeight,
  setFontWeight,
  fontStyle,
  setFontStyle,
  textDecoration,
  setTextDecoration
 } = useSettings()

 return (
  <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
   <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
    <DialogHeader>
     <DialogTitle>{t('settingsModal.title')}</DialogTitle>
     <DialogDescription>{t('settingsModal.description')}</DialogDescription>
    </DialogHeader>
    <div className="space-y-6 py-4">
     {/* Text Orientation */}
     <div>
      <Label className="mb-2 block font-medium">{t('settingsModal.textOrientationLabel')}</Label>
      <RadioGroup value={textOrientation} onValueChange={value => setTextOrientation(value as TextOrientation)} className="space-y-2">
       {textOrientationOptions.map(option => (
        <div key={option.value} className="flex items-center space-x-2">
         <RadioGroupItem value={option.value} id={`orientation-${option.value}`} />
         <Label htmlFor={`orientation-${option.value}`} className="font-normal">
          {t(option.labelKey)}
         </Label>
        </div>
       ))}
      </RadioGroup>
     </div>

     {/* Font Family */}
     <div>
      <Label htmlFor="font-family-select" className="mb-2 block font-medium">
       {t('settingsModal.fontFamilyLabel')}
      </Label>
      <Select value={fontFamily} onValueChange={setFontFamily}>
       <SelectTrigger id="font-family-select">
        <SelectValue placeholder={t('settingsModal.selectFontPlaceholder')} />
       </SelectTrigger>
       <SelectContent>
        {fontOptions.map(font => (
         <SelectItem key={font.value} value={font.value} style={{fontFamily: font.value}}>
          {font.name}
         </SelectItem>
        ))}
       </SelectContent>
      </Select>
     </div>

     {/* Font Size */}
     <div>
      <Label htmlFor="font-size-slider" className="mb-2 block font-medium">
       {t('settingsModal.fontSizeLabel')} ({fontSize}px)
      </Label>
      <Slider id="font-size-slider" min={8} max={24} step={1} value={[fontSize]} onValueChange={([val]) => setFontSize(val)} />
     </div>

     {/* Text Alignment (Horizontal) */}
     <div>
      <Label className="mb-2 block font-medium">{t('settingsModal.textAlignLabel')}</Label>
      <RadioGroup value={textAlign} onValueChange={value => setTextAlign(value as TextAlign)} className="grid grid-cols-3 gap-2">
       {textAlignOptions.map(option => (
        <div key={option.value} className="flex items-center space-x-2">
         <RadioGroupItem value={option.value} id={`textAlign-${option.value}`} />
         <Label htmlFor={`textAlign-${option.value}`} className="font-normal">
          {t(option.labelKey)}
         </Label>
        </div>
       ))}
      </RadioGroup>
     </div>

     {/* Text Vertical Alignment */}
     <div>
      <Label className="mb-2 block font-medium">{t('settingsModal.textVerticalAlignLabel')}</Label>
      <RadioGroup value={textVerticalAlign} onValueChange={value => setTextVerticalAlign(value as TextVerticalAlign)} className="grid grid-cols-3 gap-2">
       {textVerticalAlignOptions.map(option => (
        <div key={option.value} className="flex items-center space-x-2">
         <RadioGroupItem value={option.value} id={`textVerticalAlign-${option.value}`} />
         <Label htmlFor={`textVerticalAlign-${option.value}`} className="font-normal">
          {t(option.labelKey)}
         </Label>
        </div>
       ))}
      </RadioGroup>
     </div>

     {/* Text Styles (Bold, Italic, Underline) */}
     <div>
      <Label className="mb-2 block font-medium">{t('settingsModal.textStyleLabel')}</Label>
      <div className="space-y-2">
       <div className="flex items-center space-x-2">
        <Switch id="fontWeight-toggle" checked={fontWeight === 'bold'} onCheckedChange={checked => setFontWeight(checked ? 'bold' : 'normal')} />
        <Label htmlFor="fontWeight-toggle" className="font-normal">
         {t('settingsModal.styleBold')}
        </Label>
       </div>
       <div className="flex items-center space-x-2">
        <Switch id="fontStyle-toggle" checked={fontStyle === 'italic'} onCheckedChange={checked => setFontStyle(checked ? 'italic' : 'normal')} />
        <Label htmlFor="fontStyle-toggle" className="font-normal">
         {t('settingsModal.styleItalic')}
        </Label>
       </div>
       <div className="flex items-center space-x-2">
        <Switch id="textDecoration-toggle" checked={textDecoration === 'underline'} onCheckedChange={checked => setTextDecoration(checked ? 'underline' : 'none')} />
        <Label htmlFor="textDecoration-toggle" className="font-normal">
         {t('settingsModal.styleUnderline')}
        </Label>
       </div>
      </div>
     </div>
    </div>
    <DialogFooter>
     <Button onClick={onClose}>{t('settingsModal.close')}</Button>
    </DialogFooter>
   </DialogContent>
  </Dialog>
 )
}
