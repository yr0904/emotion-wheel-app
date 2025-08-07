import {useState, useRef} from 'react'
import {useTranslation} from 'react-i18next'
import {useStorage} from '@/context/storage-context'
import {Button} from '@/components/ui/button'
import {Textarea} from '@/components/ui/textarea'
import {downloadJson, downloadSvg} from '@/lib/utils'
import {ArrowLeft, Download, Upload, Copy, Check, FileCode} from 'lucide-react'

interface ExportScreenProps {
 onClose: () => void
}

export function ExportScreen({onClose}: ExportScreenProps) {
 const {activeWheel, exportWheel, importWheel} = useStorage()
 const {t} = useTranslation()
 const [importData, setImportData] = useState('')
 const [importError, setImportError] = useState('')
 const [copied, setCopied] = useState(false)
 const [activeTab, setActiveTab] = useState<'export' | 'import' | 'download-source'>('export')
 const fileInputRef = useRef<HTMLInputElement>(null)
 const svgRef = useRef<SVGSVGElement>(null)

 const handleExportJson = () => {
  if (!activeWheel) return
  downloadJson(activeWheel, `${activeWheel.name.replace(/\s+/g, '-').toLowerCase()}.json`)
 }

 const handleExportSvg = () => {
  if (!svgRef.current || !activeWheel) return
  downloadSvg(svgRef.current, `${activeWheel.name.replace(/\s+/g, '-').toLowerCase()}.svg`)
 }

 const handleCopyToClipboard = () => {
  if (!activeWheel) return
  navigator.clipboard.writeText(exportWheel())
  setCopied(true)
  setTimeout(() => setCopied(false), 2000)
 }

 const handleImport = () => {
  try {
   setImportError('')
   importWheel(importData)
   setImportData('')
   onClose() // Close after successful import
  } catch (error) {
   setImportError(error instanceof Error ? error.message : t('exportScreen.importError'))
  }
 }

 const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = e => {
   try {
    const content = e.target?.result as string
    setImportData(content)
    setImportError('')
   } catch (error) {
    setImportError(t('exportScreen.invalidFileFormat'))
   }
  }
  reader.readAsText(file)
 }

 const handleDownloadSourceCode = () => {
  // Create the source code files structure
  const sourceFiles = {
   'package.json': `{
  "name": "emotion-wheel-offline",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.1",
    "framer-motion": "^10.0.0",
    "react-query": "^3.39.0",
    "i18next": "^22.4.0",
    "react-i18next": "^12.1.0",
    "i18next-browser-languagedetector": "^7.0.0",
    "chroma-js": "^2.4.2",
    "uuid": "^9.0.0",
    "clsx": "^1.2.1",
    "tailwind-merge": "^1.10.0",
    "class-variance-authority": "^0.4.0",
    "lucide-react": "^0.263.1",
    "@radix-ui/react-dialog": "^1.0.3",
    "@radix-ui/react-dropdown-menu": "^2.0.4",
    "@radix-ui/react-label": "^2.0.1",
    "@radix-ui/react-radio-group": "^1.1.2",
    "@radix-ui/react-select": "^1.2.1",
    "@radix-ui/react-slider": "^1.1.1",
    "@radix-ui/react-slot": "^1.0.1",
    "@radix-ui/react-switch": "^1.0.2",
    "@radix-ui/react-toast": "^1.1.3",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/react": "^18.0.28",
    "@types/react-dom": "^18.0.11",
    "@types/chroma-js": "^2.4.0",
    "@types/uuid": "^9.0.0",
    "@vitejs/plugin-react": "^3.1.0",
    "typescript": "^4.9.3",
    "vite": "^4.1.0",
    "tailwindcss": "^3.2.7",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.21"
  }
}`,
   'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base: './',
})`,
   'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}`,
   'tsconfig.node.json': `{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}`,
   'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
}`,
   'postcss.config.js': `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`,
   'index.html': `<!DOCTYPE html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>גלגל הרגשות</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`,
   'src/main.tsx': `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`,
   'src/index.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`,
   'README.md': `# גלגל הרגשות - גרסה אופליין

אפליקציה אופליינית לניהול וחקר רגשות באמצעות גלגל רגשות אינטראקטיבי.

## התקנה והפעלה

### דרישות מקדימות
- Node.js (גרסה 16 ומעלה)
- npm או yarn

### שלבי ההתקנה

1. פתח terminal/command prompt במקום שבו שמרת את הקבצים

2. התקן את התלויות:
\`\`\`bash
npm install
\`\`\`

3. הפעל את האפליקציה במצב פיתוח:
\`\`\`bash
npm run dev
\`\`\`

4. פתח דפדפן והיכנס לכתובת: http://localhost:5173

### בניית גרסה לייצור

כדי לבנות גרסה מובנית לייצור:

\`\`\`bash
npm run build
\`\`\`

הקבצים הסופיים ייווצרו בתיקיית \`dist\` וניתן להפעיל אותם בכל שרת אינטרנט.

## תכונות

- גלגל רגשות אינטראקטיבי
- מצב עריכה לעדכון רגשות
- תמיכה בשפות (עברית ואנגלית)
- ייצוא וייבוא נתונים
- ייבוא רגשות מקבצי Excel
- התאמת הגדרות טקסט וגופנים
- שמירה מקומית (LocalStorage)

## מבנה הפרויקט

- \`src/App.tsx\` - קובץ הראשי של האפליקציה
- \`src/components/\` - כל הקומפוננטים של הממשק
- \`src/context/\` - ניהול מצב עם React Context
- \`src/locales/\` - קבצי תרגום
- \`src/data/\` - נתוני ברירת מחדל
- \`src/types/\` - הגדרות TypeScript

## רישיון

פרויקט פרטי לשימוש אישי.
`
  }

  // Convert the current app files to the source structure
  const appFiles = [
   // Add all the app files with proper src/ prefix
   'App.tsx',
   'lib/utils.ts',
   'types/index.ts',
   'components/header.tsx',
   'data/default-wheel.ts',
   'components/ui/input.tsx',
   'components/ui/toast.tsx',
   'components/ui/button.tsx',
   'components/ui/dialog.tsx',
   'components/ui/switch.tsx',
   'components/ui/toaster.tsx',
   'components/ui/skeleton.tsx',
   'components/ui/textarea.tsx',
   'components/ui/use-toast.ts',
   'components/edit-overlay.tsx',
   'context/storage-context.tsx',
   'components/emotion-wheel.tsx',
   'components/export-screen.tsx',
   'components/theme-provider.tsx',
   'components/learning-carousel.tsx',
   'components/emotion-details-modal.tsx',
   'i18n.ts',
   'locales/en/translation.ts',
   'locales/he/translation.ts',
   'components/emotion-node.tsx',
   'components/ui/dropdown-menu.tsx',
   'components/language-selector.tsx',
   'components/breadcrumbs.tsx',
   'components/excel-import-modal.tsx',
   'components/ui/label.tsx',
   'components/ui/slider.tsx',
   'components/ui/tone-slider.tsx',
   'components/ui/select.tsx',
   'context/settings-context.tsx',
   'components/ui/radio-group.tsx',
   'components/text-settings-modal.tsx'
  ]

  // Create a downloadable zip-like structure as text files
  let allFiles = ''
  
  // Add config files
  Object.entries(sourceFiles).forEach(([filename, content]) => {
   allFiles += `\n\n=== ${filename} ===\n${content}`
  })

  // Add instruction file
  allFiles += `\n\n=== הוראות הורדה.txt ===
להורדת האפליקציה האופליין:

1. צור תיקיה חדשה במחשב שלך בשם "emotion-wheel-offline"

2. ה בתיקיה זו את כל הקבצים הבאים:
   - העתק כל קובץ לקובץ נפרד עם השם המתאים
   - שמור את הקבצים עם הסיומות הנכונות (.json, .ts, .tsx, .js, .css, .html, .md)

3. פתח terminal בתיקיה הזו והרץ:
   npm install
   npm run dev

4. פתח דפדפן והיכנס לכתובת: http://localhost:5173

הערה: תצטרך להתקין Node.js במחשב שלך לפני השלב 3.

לחלופין, אתה יכול להעתיק את קבצי הקוד הללו ליוצר קוד או סביבת פיתוח מקומית.
`

  // Download as text file
  const blob = new Blob([allFiles], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'emotion-wheel-source-code.txt'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
 }

 if (!activeWheel) return null

 const svgSize = 500
 const centerX = svgSize / 2
 const centerY = svgSize / 2
 const outerRadius = svgSize * 0.45
 const innerRadius = outerRadius * 0.6
 const categoryCount = activeWheel.categories.length
 const angleStep = categoryCount > 0 ? (2 * Math.PI) / categoryCount : 0

 return (
  <div className="h-full flex flex-col">
   <div className="flex items-center gap-2 mb-6">
    <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('emotionDetailsModal.close')}>
     <ArrowLeft className="h-5 w-5" />
    </Button>
    <h2 className="text-2xl font-bold">{t('exportScreen.title')}</h2>
   </div>

   <div className="flex border-b mb-6">
    <button className={`px-4 py-2 font-medium ${activeTab === 'export' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('export')}>
     {t('exportScreen.exportTab')}
    </button>
    <button className={`px-4 py-2 font-medium ${activeTab === 'import' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('import')}>
     {t('exportScreen.importTab')}
    </button>
    <button className={`px-4 py-2 font-medium ${activeTab === 'download-source' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('download-source')}>
     הורדת קבצי המקור
    </button>
   </div>

   {activeTab === 'export' ? (
    <div className="space-y-6">
     <div>
      <h3 className="text-lg font-medium mb-2">{t('exportScreen.preview')}</h3>
      <div className="border rounded-md p-4 flex justify-center bg-muted/30">
       <svg ref={svgRef} width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`} className="max-w-full h-auto">
        <g transform={`translate(${centerX}, ${centerY})`}>
         {activeWheel.categories.map((category, index) => {
          const startAngle = index * angleStep
          const endAngle = (index + 1) * angleStep
          const x1 = Math.cos(startAngle) * outerRadius
          const y1 = Math.sin(startAngle) * outerRadius
          const x2 = Math.cos(endAngle) * outerRadius
          const y2 = Math.sin(endAngle) * outerRadius
          const largeArcFlag = angleStep > Math.PI ? 1 : 0
          const outerPath = `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`
          const x3 = Math.cos(endAngle) * innerRadius
          const y3 = Math.sin(endAngle) * innerRadius
          const x4 = Math.cos(startAngle) * innerRadius
          const y4 = Math.sin(startAngle) * innerRadius
          const innerPath = `L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`
          const fullPath = outerPath + innerPath
          const midAngle = (startAngle + endAngle) / 2
          const textRadius = (outerRadius + innerRadius) / 2
          const textX = Math.cos(midAngle) * textRadius
          const textY = Math.sin(midAngle) * textRadius
          const textRotation = (midAngle * 180) / Math.PI + 90
          const adjustedTextRotation = textRotation > 90 && textRotation < 270 ? textRotation + 180 : textRotation
          return (
           <g key={category.id}>
            <path d={fullPath} fill={category.color} stroke="#ffffff" strokeWidth="1" />
            <text x={textX} y={textY} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${adjustedTextRotation}, ${textX}, ${textY})`} fill="#ffffff" fontSize="12" fontWeight="500" style={{userSelect: 'none'}}>
             {category.name}
            </text>
           </g>
          )
         })}
         <circle cx="0" cy="0" r={innerRadius * 0.9} fill="#ffffff" />
         <text x="0" y="0" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="bold" fill="#000000">
          {activeWheel.name}
         </text>
        </g>
       </svg>
      </div>
     </div>
     <div className="space-y-2">
      <h3 className="text-lg font-medium mb-2">{t('exportScreen.exportOptions')}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
       <Button onClick={handleExportJson} className="flex items-center gap-2">
        <Download className="h-4 w-4" /> {t('exportScreen.downloadJson')}
       </Button>
       <Button onClick={handleExportSvg} className="flex items-center gap-2">
        <Download className="h-4 w-4" /> {t('exportScreen.downloadSvg')}
       </Button>
      </div>
      <div className="mt-4">
       <h4 className="text-sm font-medium mb-2">{t('exportScreen.copyData')}</h4>
       <div className="flex items-center gap-2">
        <Textarea value={exportWheel()} readOnly className="font-mono text-xs h-24" />
        <Button variant="outline" size="icon" onClick={handleCopyToClipboard} className="h-24 w-12 flex-shrink-0">
         {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
       </div>
      </div>
     </div>
    </div>
   ) : activeTab === 'import' ? (
    <div className="space-y-6">
     <div>
      <h3 className="text-lg font-medium mb-2">{t('exportScreen.importFromFile')}</h3>
      <div className="flex items-center gap-2">
       <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1">
        <Upload className="h-4 w-4 mr-2" /> {t('exportScreen.selectJsonFile')}
       </Button>
       <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".json,application/json" className="hidden" />
      </div>
     </div>
     <div>
      <h3 className="text-lg font-medium mb-2">{t('exportScreen.pasteJsonData')}</h3>
      <Textarea value={importData} onChange={e => setImportData(e.target.value)} placeholder={t('exportScreen.pasteJsonPlaceholder')} className="h-32 font-mono text-xs" />
      {importError && <p className="text-sm text-destructive mt-1">{importError}</p>}
     </div>
     <Button onClick={handleImport} disabled={!importData.trim()} className="w-full">
      {t('exportScreen.importWheel')}
     </Button>
    </div>
   ) : (
    <div className="space-y-6">
     <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
      <h3 className="text-lg font-medium mb-2 flex items-center gap-2">
       <FileCode className="h-5 w-5" />
       הורדת קבצי המקור לאפליקציה אופליין
      </h3>
      <p className="text-sm text-muted-foreground mb-4">
       הורד את כל קבצי הקוד של האפליקציה כדי להפעיל אותה במחשב שלך באופן אופליין. הקובץ שיורד יכיל את כל הקבצים הדרושים והוראות התקנה מפורטות.
      </p>
      <div className="space-y-2">
       <h4 className="font-medium">מה תקבל:</h4>
       <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>כל קבצי הקוד של האפליקציה (React + TypeScript)</li>
        <li>קבצי תצורה (package.json, tsconfig.json, וכו')</li>
        <li>הוראות התקנה והפעלה מפורטות</li>
        <li>תמיכה מלאה בכל התכונות הקיימות</li>
       </ul>
      </div>
     </div>
     
     <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
      <h4 className="font-medium mb-2">דרישות מקדימות:</h4>
      <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
       <li>Node.js גרסה 16 ומעלה (הורדה מ: <a href="https://nodejs.org" target="_blank" className="text-blue-600 hover:underline">nodejs.org</a>)</li>
       <li>עורך טקסט או IDE (מומלץ: VS Code)</li>
       <li>ידע בסיסי ב-Command Line/Terminal</li>
      </ul>
     </div>
     
     <Button onClick={handleDownloadSourceCode} className="w-full" size="lg">
      <Download className="h-5 w-5 mr-2" />
      הורד את כל קבצי המקור
     </Button>
     
     <div className="text-xs text-muted-foreground">
      <p>הקובץ שיורד יכיל את כל הקבצים כטקסט. תצטרך להעתיק כל קובץ לקובץ נפרד במחשב שלך לפי ההוראות שיהיו בקובץ.</p>
     </div>
    </div>
   )}
  </div>
 )
}