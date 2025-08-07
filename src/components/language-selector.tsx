import {useTranslation} from 'react-i18next'
import {Button} from '@/components/ui/button'
import {Globe} from 'lucide-react'
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from '@/components/ui/dropdown-menu'

export function LanguageSelector() {
 const {i18n, t} = useTranslation()

 const changeLanguage = (lng: string) => {
  i18n.changeLanguage(lng)
 }

 const languages = [
  {code: 'en', name: t('languages.en')},
  {code: 'he', name: t('languages.he')}
 ]

 return (
  <DropdownMenu>
   <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon" aria-label={t('header.languageSelectorLabel')}>
     <Globe className="h-5 w-5" />
    </Button>
   </DropdownMenuTrigger>
   <DropdownMenuContent align="end">
    {languages.map(lang => (
     <DropdownMenuItem key={lang.code} onClick={() => changeLanguage(lang.code)} disabled={i18n.resolvedLanguage === lang.code}>
      {lang.name}
     </DropdownMenuItem>
    ))}
   </DropdownMenuContent>
  </DropdownMenu>
 )
}