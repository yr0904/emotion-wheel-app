export interface Emotion {
 id: string
 name: string
 color: string
 description: string
 examples: string[]
 reflectionPrompt?: string
 parentId: string | null
 categoryId: string
 subfamilyId?: string | null
 intensity?: number // 1-10, where 1 is low intensity, 10 is high intensity
 children?: Emotion[]
}

export interface EmotionSubfamily {
 id: string
 name: string
 color: string
 categoryId: string
 emotions: Emotion[]
}

export interface EmotionCategory {
 id: string
 name: string
 color: string
 subfamilies: EmotionSubfamily[]
 emotions: Emotion[]
}

export interface EmotionWheel {
 id: string
 name: string
 categories: EmotionCategory[]
 createdAt: string
 updatedAt: string
}

export interface ExcelRowData {
 CategoryName: string
 SubfamilyName?: string
 EmotionName: string
 ParentEmotionName?: string
 Description?: string
 Examples?: string
 ReflectionPrompt?: string
 EmotionColor?: string
 CategoryColor?: string
 SubfamilyColor?: string
 Intensity?: string // 1-10
}

export interface StorageContextType {
 wheels: EmotionWheel[]
 activeWheelId: string
 activeWheel: EmotionWheel | null
 createWheel: (name: string) => void
 updateWheel: (wheel: EmotionWheel) => void
 deleteWheel: (id: string) => void
 setActiveWheel: (id: string) => void
 addCategory: (category: Omit<EmotionCategory, 'id' | 'emotions' | 'subfamilies'>) => void
 updateCategory: (id: string, category: Partial<Omit<EmotionCategory, 'emotions' | 'subfamilies'>>) => void
 deleteCategory: (id: string) => void
 addSubfamily: (categoryId: string, subfamily: Omit<EmotionSubfamily, 'id' | 'emotions' | 'categoryId'>) => void
 updateSubfamily: (id: string, subfamily: Partial<Omit<EmotionSubfamily, 'id' | 'emotions' | 'categoryId'>>) => void
 deleteSubfamily: (id: string) => void
 addEmotion: (categoryId: string, subfamilyId: string | null, parentId: string | null, emotionData: Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'subfamilyId' | 'children'>) => void
 updateEmotion: (emotionId: string, emotionUpdate: Partial<Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'subfamilyId' | 'children'>>) => void
 deleteEmotion: (emotionId: string) => void
 searchEmotions: (query: string) => Emotion[]
 exportWheel: () => string
 importWheel: (data: string) => void
 getEmotionPath: (emotionId: string) => Emotion[]
 importEmotionsFromExcel: (rows: ExcelRowData[]) => Promise<void>
}

export interface NavigationLayerInfo {
 id: string
 name: string
 type: 'category' | 'subfamily' | 'emotion' | 'root'
}

export type TextOrientation = 'tangential' | 'radial' | 'horizontal'
export type TextAlign = 'left' | 'center' | 'right'
export type TextVerticalAlign = 'top' | 'middle' | 'bottom'

export interface Settings {
 textOrientation: TextOrientation
 fontFamily: string
 textAlign: TextAlign
 textVerticalAlign: TextVerticalAlign
 fontSize: number // in pixels
 fontWeight: 'normal' | 'bold'
 fontStyle: 'normal' | 'italic'
 textDecoration: 'none' | 'underline'
}

export interface SettingsContextType extends Settings {
 setTextOrientation: (orientation: TextOrientation) => void
 setFontFamily: (font: string) => void
 setTextAlign: (align: TextAlign) => void
 setTextVerticalAlign: (align: TextVerticalAlign) => void
 setFontSize: (size: number) => void
 setFontWeight: (weight: 'normal' | 'bold') => void
 setFontStyle: (style: 'normal' | 'italic') => void
 setTextDecoration: (decoration: 'none' | 'underline') => void
}