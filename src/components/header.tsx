import {useState} from 'react'
import {useTranslation} from 'react-i18next'
import {useTheme} from '@/components/theme-provider'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Sun, Moon, Search, Edit, Download, Save, Upload, Settings} from 'lucide-react'
import {LanguageSelector} from '@/components/language-selector'

interface HeaderProps {
 searchQuery: string
 setSearchQuery: (query: string) => void
 isEditMode: boolean
 setIsEditMode: (isEditMode: boolean) => void
 setIsExportMode: (isExportMode: boolean) => void
 setIsExcelImportModalOpen: (isOpen: boolean) => void
 setIsTextSettingsModalOpen: (isOpen: boolean) => void
}

export function Header({searchQuery, setSearchQuery, isEditMode, setIsEditMode, setIsExportMode, setIsExcelImportModalOpen, setIsTextSettingsModalOpen}: HeaderProps) {
 const {theme, setTheme} = useTheme()
 const {t} = useTranslation()
 const [isSearchExpanded, setIsSearchExpanded] = useState(false)

 const toggleTheme = () => {
  setTheme(theme === 'dark' ? 'light' : 'dark')
 }

 return (
  <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
   <div className="container flex h-14 items-center justify-between px-4">
    <div className="flex items-center gap-2">
     <h1 className="text-xl font-bold">{t('header.title')}</h1>
    </div>

    <div className="flex items-center gap-2">
     {/* Search */}
     {isSearchExpanded ? (
      <div className="relative w-48 sm:w-64 md:w-80">
       <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
       <Input
        placeholder={t('header.searchPlaceholder')}
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className="pl-8 pr-4 h-9"
        autoFocus
        onBlur={() => {
         if (!searchQuery) {
          setIsSearchExpanded(false)
         }
        }}
       />
      </div>
     ) : (
      <Button variant="ghost" size="icon" onClick={() => setIsSearchExpanded(true)} aria-label={t('header.searchPlaceholder')} className="h-9 w-9">
       <Search className="h-4 w-4" />
      </Button>
     )}

     {/* Edit Mode Toggle */}
     <Button variant={isEditMode ? 'default' : 'outline'} size="sm" onClick={() => setIsEditMode(!isEditMode)} className="hidden sm:flex items-center gap-2 h-9">
      {isEditMode ? <Save className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
      <span className="hidden md:inline">{isEditMode ? t('header.saveMode') : t('header.editMode')}</span>
     </Button>

     <Button variant={isEditMode ? 'default' : 'outline'} size="icon" onClick={() => setIsEditMode(!isEditMode)} className="sm:hidden h-9 w-9" aria-label={isEditMode ? t('header.saveMode') : t('header.editMode')}>
      {isEditMode ? <Save className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
     </Button>

     {/* Import Excel */}
     <Button variant="outline" size="sm" onClick={() => setIsExcelImportModalOpen(true)} className="hidden md:flex items-center gap-2 h-9">
      <Upload className="h-4 w-4" />
      <span>{t('header.importExcel')}</span>
     </Button>

     <Button variant="outline" size="icon" onClick={() => setIsExcelImportModalOpen(true)} className="md:hidden h-9 w-9" aria-label={t('header.importExcel')}>
      <Upload className="h-4 w-4" />
     </Button>

     {/* Export */}
     <Button variant="outline" size="icon" onClick={() => setIsExportMode(true)} aria-label={t('header.export')} className="h-9 w-9">
      <Download className="h-4 w-4" />
     </Button>

     {/* Language Selector */}
     <LanguageSelector />

     {/* Theme Toggle */}
     <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={t('header.themeToggle')} className="h-9 w-9">
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
     </Button>

     {/* Text Settings */}
     <Button variant="ghost" size="icon" onClick={() => setIsTextSettingsModalOpen(true)} aria-label={t('header.textSettings')} className="h-9 w-9">
      <Settings className="h-4 w-4" />
     </Button>
    </div>
   </div>
  </header>
 )
}