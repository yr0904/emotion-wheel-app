// פונקציות עזר אופליין - מחליפות את הספריות החיצוניות

// מחליף את uuid
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

// מחליף את cn (class-variance-authority + clsx + tailwind-merge)
export function cn(...inputs: (string | undefined | null | boolean)[]): string {
  return inputs.filter(Boolean).join(' ')
}

// מחליף את chroma-js - פונקציות בסיסיות לעבודה עם צבעים
export function generateRandomColor(): string {
  const hue = Math.floor(Math.random() * 360)
  const saturation = 70 + Math.floor(Math.random() * 20) // 70-90%
  const lightness = 60 + Math.floor(Math.random() * 20) // 60-80%
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

// פונקציה לחישוב ניגודיות
export function getContrastColor(color: string): string {
  // פשוט: אם הצבע כהה, החזר לבן, אחרת החזר שחור
  if (color.includes('hsl')) {
    const lightnessMatch = color.match(/(\d+)%\)/)
    if (lightnessMatch) {
      const lightness = parseInt(lightnessMatch[1])
      return lightness > 50 ? '#000000' : '#ffffff'
    }
  }
  
  // עבור hex
  if (color.startsWith('#')) {
    const hex = color.slice(1)
    const r = parseInt(hex.substr(0, 2), 16)
    const g = parseInt(hex.substr(2, 2), 16)
    const b = parseInt(hex.substr(4, 2), 16)
    const brightness = (r * 299 + g * 587 + b * 114) / 1000
    return brightness > 125 ? '#000000' : '#ffffff'
  }
  
  return '#000000' // ברירת מחדל
}

// פונקציות להורדת קבצים
export function downloadJson(data: any, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// מחליף את framer-motion - אנימציות CSS פשוטות
export function fadeIn(element: HTMLElement): void {
  element.style.opacity = '0'
  element.style.transition = 'opacity 0.3s ease-in-out'
  setTimeout(() => {
    element.style.opacity = '1'
  }, 10)
}

export function slideIn(element: HTMLElement, direction: 'left' | 'right' | 'up' | 'down' = 'up'): void {
  const transforms = {
    left: 'translateX(-100%)',
    right: 'translateX(100%)',
    up: 'translateY(-100%)',
    down: 'translateY(100%)'
  }
  
  element.style.transform = transforms[direction]
  element.style.transition = 'transform 0.3s ease-in-out'
  setTimeout(() => {
    element.style.transform = 'translateX(0) translateY(0)'
  }, 10)
}