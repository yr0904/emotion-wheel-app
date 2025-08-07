import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type Language = 'en' | 'he'

interface LanguageContextType {
  currentLanguage: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string>) => string
  dir: () => 'ltr' | 'rtl'
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

interface LanguageProviderProps {
  children: ReactNode
}

// מאגר התרגומים - מקומי לחלוטין
const translations = {
  en: {
    appName: 'Emotion Wheel',
    'header.title': 'Emotion Wheel',
    'header.searchPlaceholder': 'Search emotions...',
    'header.learningMode': 'Learning',
    'header.editMode': 'Edit',
    'header.saveMode': 'Save',
    'header.export': 'Export',
    'header.themeToggle': 'Toggle theme',
    'header.languageSelectorLabel': 'Language',
    'header.textSettings': 'Text Settings',
    'emotionWheel.dragRotate': 'Drag to rotate',
    'emotionWheel.scrollZoom': 'Scroll to zoom',
    'emotionWheel.clickExplore': 'Click to explore emotions',
    'emotionWheel.editInstructions': 'Click on any section to edit emotions',
    'emotionWheel.noWheel': 'Loading emotion wheel...',
    'emotionWheel.noEmotionsInLayer': 'No emotions in this layer.',
    'emotionDetailsModal.category': 'Category: {{categoryName}}',
    'emotionDetailsModal.description': 'Description',
    'emotionDetailsModal.reflectionPrompt': 'Reflection Prompt',
    'emotionDetailsModal.reflectionPlaceholder': 'Add a reflection question...',
    'emotionDetailsModal.color': 'Color',
    'emotionDetailsModal.examples': 'Examples:',
    'emotionDetailsModal.addExample': 'Add Example',
    'emotionDetailsModal.addExamplePlaceholder': 'Add a new example...',
    'emotionDetailsModal.deleteEmotionConfirmation': 'Are you sure you want to delete this emotion?',
    'emotionDetailsModal.delete': 'Delete',
    'emotionDetailsModal.cancel': 'Cancel',
    'emotionDetailsModal.saveChanges': 'Save Changes',
    'emotionDetailsModal.close': 'Close',
    'editOverlay.title': 'Edit Emotion Wheel',
    'editOverlay.wheelName': 'Wheel Name',
    'editOverlay.categoriesTitle': 'Emotion Categories',
    'editOverlay.addCategory': 'Add Category',
    'editOverlay.newCategoryPlaceholder': 'New category name',
    'editOverlay.deleteCategoryConfirmation': 'Are you sure you want to delete this category and all its emotions?',
    'editOverlay.addEmotion': 'Add Emotion',
    'editOverlay.newEmotionPlaceholder': 'New emotion name',
    'editOverlay.newSubEmotionPlaceholder': 'New sub-emotion name',
    'editOverlay.briefDescriptionPlaceholder': 'Brief description',
    'editOverlay.save': 'Save Changes',
    'editOverlay.cancel': 'Cancel',
    'editOverlay.edit': 'Edit',
    'editOverlay.delete': 'Delete',
    'editOverlay.addSubEmotion': 'Add Sub-emotion',
    'exportScreen.title': 'Save & Share',
    'exportScreen.exportOptions': 'Export Options',
    'exportScreen.downloadJson': 'Download as JSON',
    'exportScreen.copyData': 'Copy Data',
    'toaster.changesSaved': 'Changes saved',
    'toaster.wheelUpdated': 'Your emotion wheel has been updated.',
    'languages.en': 'English',
    'languages.he': 'עברית',
    'settingsModal.title': 'Text & Font Settings',
    'settingsModal.description': 'Customize the appearance of text in the emotion wheel.',
    'settingsModal.textOrientationLabel': 'Text Orientation',
    'settingsModal.orientationTangential': 'Tangential (follows curve, points out)',
    'settingsModal.orientationRadial': 'Radial (points from center, out)',
    'settingsModal.orientationHorizontal': 'Horizontal (standard reading)',
    'settingsModal.fontFamilyLabel': 'Font Family',
    'settingsModal.selectFontPlaceholder': 'Select a font',
    'settingsModal.fontSizeLabel': 'Font Size',
    'settingsModal.textAlignLabel': 'Text Alignment (Horizontal)',
    'settingsModal.alignLeft': 'Left',
    'settingsModal.alignCenter': 'Center',
    'settingsModal.alignRight': 'Right',
    'settingsModal.textVerticalAlignLabel': 'Text Alignment (Vertical)',
    'settingsModal.verticalAlignTop': 'Top',
    'settingsModal.verticalAlignMiddle': 'Middle',
    'settingsModal.verticalAlignBottom': 'Bottom',
    'settingsModal.textStyleLabel': 'Text Styles',
    'settingsModal.styleBold': 'Bold',
    'settingsModal.styleItalic': 'Italic',
    'settingsModal.styleUnderline': 'Underline',
    'settingsModal.close': 'Close'
  },
  he: {
    appName: 'גלגל הרגשות',
    'header.title': 'גלגל הרגשות',
    'header.searchPlaceholder': 'חפש רגשות...',
    'header.learningMode': 'למידה',
    'header.editMode': 'עריכה',
    'header.saveMode': 'שמירה',
    'header.export': 'ייצוא',
    'header.themeToggle': 'החלף ערכת נושא',
    'header.languageSelectorLabel': 'שפה',
    'header.textSettings': 'הגדרות טקסט',
    'emotionWheel.dragRotate': 'גרור לסיבוב',
    'emotionWheel.scrollZoom': 'גלול לשינוי מרחק',
    'emotionWheel.clickExplore': 'לחץ לחקירת רגשות',
    'emotionWheel.editInstructions': 'לחץ על כל חלק לעריכת רגשות',
    'emotionWheel.noWheel': 'טוען גלגל רגשות...',
    'emotionWheel.noEmotionsInLayer': 'אין רגשות בשכבה זו.',
    'emotionDetailsModal.category': 'קטגוריה: {{categoryName}}',
    'emotionDetailsModal.description': 'תיאור',
    'emotionDetailsModal.reflectionPrompt': 'שאלת השתקפות',
    'emotionDetailsModal.reflectionPlaceholder': 'הוסף שאלת השתקפות...',
    'emotionDetailsModal.color': 'צבע',
    'emotionDetailsModal.examples': 'דוגמאות:',
    'emotionDetailsModal.addExample': 'הוסף דוגמה',
    'emotionDetailsModal.addExamplePlaceholder': 'הוסף דוגמה חדשה...',
    'emotionDetailsModal.deleteEmotionConfirmation': 'האם אתה בטוח שברצונך למחוק רגש זה?',
    'emotionDetailsModal.delete': 'מחק',
    'emotionDetailsModal.cancel': 'ביטול',
    'emotionDetailsModal.saveChanges': 'שמור שינויים',
    'emotionDetailsModal.close': 'סגור',
    'editOverlay.title': 'ערוך גלגל רגשות',
    'editOverlay.wheelName': 'שם הגלגל',
    'editOverlay.categoriesTitle': 'קטגוריות רגש',
    'editOverlay.addCategory': 'הוסף קטגוריה',
    'editOverlay.newCategoryPlaceholder': 'שם קטגוריה חדשה',
    'editOverlay.deleteCategoryConfirmation': 'האם אתה בטוח שברצונך למחוק קטגוריה זו ואת כל הרגשות שלה?',
    'editOverlay.addEmotion': 'הוסף רגש',
    'editOverlay.newEmotionPlaceholder': 'שם רגש חדש',
    'editOverlay.newSubEmotionPlaceholder': 'שם תת-רגש חדש',
    'editOverlay.briefDescriptionPlaceholder': 'תיאור קצר',
    'editOverlay.save': 'שמור שינויים',
    'editOverlay.cancel': 'ביטול',
    'editOverlay.edit': 'ערוך',
    'editOverlay.delete': 'מחק',
    'editOverlay.addSubEmotion': 'הוסף תת-רגש',
    'exportScreen.title': 'שמור ושתף',
    'exportScreen.exportOptions': 'אפשרויות ייצוא',
    'exportScreen.downloadJson': 'הורד כ-JSON',
    'exportScreen.copyData': 'העתק נתונים',
    'toaster.changesSaved': 'השינויים נשמרו',
    'toaster.wheelUpdated': 'גלגל הרגשות שלך עודכן.',
    'languages.en': 'English',
    'languages.he': 'עברית',
    'settingsModal.title': 'הגדרות טקסט וגופן',
    'settingsModal.description': 'התאם אישית את מראה הטקסט בגלגל הרגשות.',
    'settingsModal.textOrientationLabel': 'כיוון הטקסט',
    'settingsModal.orientationTangential': 'משיקי (עוקב אחר העקומה, פונה החוצה)',
    'settingsModal.orientationRadial': 'רדיאלי (מהמרכז החוצה, פונה החוצה)',
    'settingsModal.orientationHorizontal': 'אופקי (קריאה רגילה)',
    'settingsModal.fontFamilyLabel': 'משפחת גופנים',
    'settingsModal.selectFontPlaceholder': 'בחר גופן',
    'settingsModal.fontSizeLabel': 'גודל גופן',
    'settingsModal.textAlignLabel': 'יישור טקסט (אופקי)',
    'settingsModal.alignLeft': 'שמאל',
    'settingsModal.alignCenter': 'מרכז',
    'settingsModal.alignRight': 'ימין',
    'settingsModal.textVerticalAlignLabel': 'יישור טקסט (אנכי)',
    'settingsModal.verticalAlignTop': 'עליון',
    'settingsModal.verticalAlignMiddle': 'אמצע',
    'settingsModal.verticalAlignBottom': 'תחתון',
    'settingsModal.textStyleLabel': 'סגנונות טקסט',
    'settingsModal.styleBold': 'מודגש',
    'settingsModal.styleItalic': 'נטוי',
    'settingsModal.styleUnderline': 'קו תחתון',
    'settingsModal.close': 'סגור'
  }
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('emotion-wheel-language') as Language
    return stored || 'he' // ברירת מחדל לעברית
  })

  useEffect(() => {
    localStorage.setItem('emotion-wheel-language', currentLanguage)
    document.documentElement.dir = currentLanguage === 'he' ? 'rtl' : 'ltr'
    document.documentElement.lang = currentLanguage
  }, [currentLanguage])

  const setLanguage = (lang: Language) => {
    setCurrentLanguage(lang)
  }

  // פונקציית תרגום מקומית
  const t = (key: string, params?: Record<string, string>): string => {
    const translation = translations[currentLanguage]
    let result = translation[key as keyof typeof translation] || key

    // החלפת פרמטרים אם קיימים
    if (params) {
      Object.keys(params).forEach(param => {
        result = result.replace(`{{${param}}}`, params[param])
      })
    }

    return result
  }

  const dir = (): 'ltr' | 'rtl' => {
    return currentLanguage === 'he' ? 'rtl' : 'ltr'
  }

  const value: LanguageContextType = {
    currentLanguage,
    setLanguage,
    t,
    dir
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}