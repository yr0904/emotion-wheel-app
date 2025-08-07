import type React from 'react'
import {useState, useRef} from 'react'
import {useTranslation} from 'react-i18next'
import * as XLSX from 'xlsx'
import {useStorage} from '@/context/storage-context'
import type {ExcelRowData} from '@/types'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription} from '@/components/ui/dialog'
import {useToast} from '@/components/ui/use-toast'
import {Upload} from 'lucide-react'

interface ExcelImportModalProps {
 isOpen: boolean
 onClose: () => void
}

// Updated header maps to include SubfamilyName
const HEBREW_TO_ENGLISH_HEADER_MAP: Record<string, keyof ExcelRowData> = {
 'שם קטגוריה': 'CategoryName',
 'שם תת קבוצה': 'SubfamilyName',
 'שם רגש': 'EmotionName',
 'שם רגש הורה': 'ParentEmotionName',
 תיאור: 'Description',
 דוגמאות: 'Examples',
 'צבע רגש': 'EmotionColor',
 'צבע קטגוריה': 'CategoryColor',
 'צבע תת קבוצה': 'SubfamilyColor',
 'שאלת השתקפות': 'ReflectionPrompt',
 'עוצמת רגש': 'Intensity'
}

const ENGLISH_TO_INTERNAL_HEADER_MAP: Record<string, keyof ExcelRowData> = {
 CategoryName: 'CategoryName',
 SubfamilyName: 'SubfamilyName',
 EmotionName: 'EmotionName',
 ParentEmotionName: 'ParentEmotionName',
 Description: 'Description',
 Examples: 'Examples',
 EmotionColor: 'EmotionColor',
 CategoryColor: 'CategoryColor',
 SubfamilyColor: 'SubfamilyColor',
 ReflectionPrompt: 'ReflectionPrompt',
 Intensity: 'Intensity'
}

// Unified map for parsing, with normalized (lowercase, no quotes) keys
const NORMALIZED_HEADER_TO_INTERNAL_KEY: Record<string, keyof ExcelRowData> = {
 // Hebrew lowercase
 'שם קטגוריה': 'CategoryName',
 'שם תת קבוצה': 'SubfamilyName',
 'שם רגש': 'EmotionName',
 'שם רגש הורה': 'ParentEmotionName',
 תיאור: 'Description',
 דוגמאות: 'Examples',
 'צבע רגש': 'EmotionColor',
 'צבע קטגוריה': 'CategoryColor',
 'צבע תת קבוצה': 'SubfamilyColor',
 'שאלת השתקפות': 'ReflectionPrompt',
 'עוצמת רגש': 'Intensity',
 // English lowercase
 categoryname: 'CategoryName',
 subfamilyname: 'SubfamilyName',
 emotionname: 'EmotionName',
 parentemotionname: 'ParentEmotionName',
 description: 'Description',
 examples: 'Examples',
 emotioncolor: 'EmotionColor',
 categorycolor: 'CategoryColor',
 subfamilycolor: 'SubfamilyColor',
 reflectionprompt: 'ReflectionPrompt',
 intensity: 'Intensity'
}

// Sort keys by length (descending) to prioritize more specific matches
const sortedNormalizedKeys = Object.keys(NORMALIZED_HEADER_TO_INTERNAL_KEY).sort((a, b) => b.length - a.length)

export function ExcelImportModal({isOpen, onClose}: ExcelImportModalProps) {
 const {t} = useTranslation()
 const {importEmotionsFromExcel} = useStorage()
 const {toast} = useToast()
 const [file, setFile] = useState<File | null>(null)
 const [isLoading, setIsLoading] = useState(false)
 const fileInputRef = useRef<HTMLInputElement>(null)

 const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  if (event.target.files?.[0]) {
   setFile(event.target.files[0])
  }
 }

 const handleImport = async () => {
  if (!file) return
  setIsLoading(true)
  try {
   const reader = new FileReader()
   reader.onload = async e => {
    try {
     const data = e.target?.result
     if (!data) throw new Error('Failed to read file data.')
     const workbook = XLSX.read(data, {type: 'array'})
     const sheetName = workbook.SheetNames[0]
     if (!sheetName) throw new Error(t('excelImportModal.importError', {message: 'No sheets found in Excel file'}))
     const worksheet = workbook.Sheets[sheetName]

     const rowsAsArrays: any[][] = XLSX.utils.sheet_to_json(worksheet, {header: 1})

     if (rowsAsArrays.length < 1) {
      toast({
       title: t('excelImportModal.importWarningTitle'),
       description: t('excelImportModal.emptySheetWarning')
      })
      onClose()
      return
     }

     const headerRow = rowsAsArrays[0] as string[]
     const dataRows = rowsAsArrays.slice(1)

     if (dataRows.length === 0 && headerRow.length > 0) {
      toast({
       title: t('excelImportModal.importWarningTitle'),
       description: t('excelImportModal.emptySheetWarning')
      })
      onClose()
      return
     }
     if (headerRow.length === 0 && dataRows.length === 0) {
      toast({
       title: t('excelImportModal.importWarningTitle'),
       description: t('excelImportModal.emptySheetWarning')
      })
      onClose()
      return
     }

     const columnMap: Partial<Record<keyof ExcelRowData, number>> = {}

     headerRow.forEach((headerCell, index) => {
      const processedHeader = headerCell ? String(headerCell).trim().replace(/^"|"$/g, '').toLowerCase() : ''
      if (!processedHeader) return

      for (const normalizedKey of sortedNormalizedKeys) {
       if (processedHeader.includes(normalizedKey)) {
        const internalKey = NORMALIZED_HEADER_TO_INTERNAL_KEY[normalizedKey]
        columnMap[internalKey] = index
        break
       }
      }
     })

     const requiredInternalHeaders: (keyof ExcelRowData)[] = ['CategoryName', 'EmotionName']
     const missingRequiredKeys = requiredInternalHeaders.filter(h => columnMap[h] === undefined)

     if (missingRequiredKeys.length > 0) {
      const missingOriginalHeaders = missingRequiredKeys.map(mh => {
       let originalKey = Object.keys(HEBREW_TO_ENGLISH_HEADER_MAP).find(k => HEBREW_TO_ENGLISH_HEADER_MAP[k] === mh)
       if (originalKey) return `"${originalKey}"`
       originalKey = Object.keys(ENGLISH_TO_INTERNAL_HEADER_MAP).find(k => ENGLISH_TO_INTERNAL_HEADER_MAP[k] === mh)
       if (originalKey) return `"${originalKey}"`
       return mh
      })
      throw new Error(`${t('excelImportModal.missingColumnsError')}: ${missingOriginalHeaders.join(', ')}`)
     }

     const jsonData: ExcelRowData[] = dataRows
      .map(rowArray => {
       const rowObject: Partial<ExcelRowData> = {}
       ;(Object.keys(columnMap) as Array<keyof ExcelRowData>).forEach(internalKey => {
        const columnIndex = columnMap[internalKey]
        if (columnIndex !== undefined && rowArray[columnIndex] !== undefined && rowArray[columnIndex] !== null) {
         rowObject[internalKey] = String(rowArray[columnIndex])
        }
       })
       if (!rowObject.CategoryName) rowObject.CategoryName = ''
       if (!rowObject.EmotionName) rowObject.EmotionName = ''
       return rowObject as ExcelRowData
      })
      .filter(row => row.CategoryName && row.EmotionName)

     if (jsonData.length === 0 && dataRows.length > 0) {
      toast({
       title: t('excelImportModal.importWarningTitle'),
       description: t('excelImportModal.emptySheetWarning')
      })
      onClose()
      return
     }
     if (jsonData.length === 0 && dataRows.length === 0) {
      toast({
       title: t('excelImportModal.importWarningTitle'),
       description: t('excelImportModal.emptySheetWarning')
      })
      onClose()
      return
     }

     await importEmotionsFromExcel(jsonData)
     toast({
      title: t('excelImportModal.importSuccessTitle'),
      description: t('excelImportModal.importSuccess')
     })
     onClose()
    } catch (err) {
     console.error('Import error:', err)
     toast({
      variant: 'destructive',
      title: t('excelImportModal.importErrorTitle'),
      description: t('excelImportModal.importError', {message: (err as Error).message})
     })
    } finally {
     setIsLoading(false)
     setFile(null)
     if (fileInputRef.current) fileInputRef.current.value = ''
    }
   }
   reader.readAsArrayBuffer(file)
  } catch (err) {
   toast({
    variant: 'destructive',
    title: t('excelImportModal.importErrorTitle'),
    description: t('excelImportModal.importError', {message: (err as Error).message})
   })
   setIsLoading(false)
  }
 }

 return (
  <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
   <DialogContent>
    <DialogHeader>
     <DialogTitle>{t('excelImportModal.title')}</DialogTitle>
     <DialogDescription>
      <div className="space-y-3">
       <div>{t('excelImportModal.fileFormatInfo')}</div>
       <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
        <div className="text-sm font-medium mb-2">📊 עמודות האקסל הנדרשות:</div>
        <ul className="text-sm space-y-1">
         <li>
          <strong>שם קטגוריה</strong> או <strong>CategoryName</strong> - חובה
         </li>
         <li>
          <strong>שם רגש</strong> או <strong>EmotionName</strong> - חובה
         </li>
         <li>
          <strong>עוצמת רגש</strong> או <strong>Intensity</strong> - אופציונלי (1-10, ברירת מחדל: 5)
         </li>
         <li>
          <strong>שם תת קבוצה</strong> או <strong>SubfamilyName</strong> - אופציונלי
         </li>
         <li>
          <strong>שם רגש הורה</strong> או <strong>ParentEmotionName</strong> - אופציונלי
         </li>
         <li>
          <strong>תיאור</strong> או <strong>Description</strong> - אופציונלי
         </li>
         <li>
          <strong>דוגמאות</strong> או <strong>Examples</strong> - אופציונלי (מופרד בפסיקים)
         </li>
         <li>
          <strong>שאלת השתקפות</strong> או <strong>ReflectionPrompt</strong> - אופציונלי
         </li>
        </ul>
       </div>
       <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="text-sm font-medium mb-1">💡 עוצמת הרגש:</div>
        <div className="text-sm">כתוב מספר בין 1-10 בעמודה "עוצמת רגש" או "Intensity":</div>
        <ul className="text-xs mt-1 space-y-0.5">
         <li>• 1-3: עוצמה נמוכה</li>
         <li>• 4-6: עוצמה בינונית</li>
         <li>• 7-10: עוצמה גבוהה</li>
        </ul>
       </div>
      </div>
     </DialogDescription>
    </DialogHeader>
    <div className="py-4 space-y-4">
     <Input
      type="file"
      accept=".xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      onChange={handleFileChange}
      ref={fileInputRef}
      className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
     />
     {file && (
      <p className="text-sm text-muted-foreground">
       {t('excelImportModal.selectedFileLabel')}: {file.name}
      </p>
     )}
    </div>
    <DialogFooter>
     <Button variant="outline" onClick={onClose} disabled={isLoading}>
      {t('emotionDetailsModal.cancel')}
     </Button>
     <Button onClick={handleImport} disabled={!file || isLoading}>
      {isLoading ? (
       t('excelImportModal.processing')
      ) : (
       <>
        <Upload className="mr-2 h-4 w-4" /> {t('excelImportModal.importButton')}
       </>
      )}
     </Button>
    </DialogFooter>
   </DialogContent>
  </Dialog>
 )
}