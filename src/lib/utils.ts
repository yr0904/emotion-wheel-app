import {type ClassValue, clsx} from 'clsx'
import {twMerge} from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
 return twMerge(clsx(inputs))
}

export function generateRandomColor(): string {
 // Generate pastel colors that are visually distinct
 const hue = Math.floor(Math.random() * 360) // 0-359 degrees on the color wheel
 const saturation = 70 + Math.floor(Math.random() * 20) // 70-90%
 const lightness = 60 + Math.floor(Math.random() * 20) // 60-80%

 return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

export function downloadJson(data: any, filename: string): void {
 const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'})
 const url = URL.createObjectURL(blob)
 const a = document.createElement('a')
 a.href = url
 a.download = filename
 document.body.appendChild(a)
 a.click()
 document.body.removeChild(a)
 URL.revokeObjectURL(url)
}

export function downloadSvg(svgElement: SVGSVGElement, filename: string): void {
 // Clone the SVG to avoid modifying the original
 const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement

 // Ensure the SVG has proper namespaces
 clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
 clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')

 // Convert SVG to a data URL
 const svgData = new XMLSerializer().serializeToString(clonedSvg)
 const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'})
 const url = URL.createObjectURL(svgBlob)

 // Create a download link and trigger it
 const a = document.createElement('a')
 a.href = url
 a.download = filename
 document.body.appendChild(a)
 a.click()
 document.body.removeChild(a)
 URL.revokeObjectURL(url)
}

// Helper function to calculate intensity-based color
export function calculateIntensityColor(baseColor: string, intensity: number = 3): string {
 try {
  // Parse HSL from string if it's in HSL format
  if (baseColor.startsWith('hsl(')) {
   const match = baseColor.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/)
   if (match) {
    const [, h, s, l] = match.map(Number)
    // Adjust saturation and lightness based on intensity (1-5 scale)
    // Higher intensity = higher saturation, slightly darker
    const newSaturation = Math.min(100, s + (intensity - 3) * 10) // +/- 20%
    const newLightness = Math.max(20, Math.min(80, l - (intensity - 3) * 5)) // +/- 10%
    return `hsl(${h}, ${newSaturation}%, ${newLightness}%)`
   }
  }
  
  // If it's a hex color, convert to HSL, adjust, and convert back
  if (baseColor.startsWith('#')) {
   const hex = baseColor.slice(1)
   const r = parseInt(hex.substr(0, 2), 16) / 255
   const g = parseInt(hex.substr(2, 2), 16) / 255
   const b = parseInt(hex.substr(4, 2), 16) / 255
   
   const max = Math.max(r, g, b)
   const min = Math.min(r, g, b)
   let h = 0, s = 0, l = (max + min) / 2
   
   if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    
    switch (max) {
     case r: h = (g - b) / d + (g < b ? 6 : 0); break
     case g: h = (b - r) / d + 2; break
     case b: h = (r - g) / d + 4; break
    }
    h /= 6
   }
   
   // Adjust saturation and lightness based on intensity
   const newSaturation = Math.min(1, s + (intensity - 3) * 0.1)
   const newLightness = Math.max(0.2, Math.min(0.8, l - (intensity - 3) * 0.05))
   
   // Convert back to HSL string
   return `hsl(${Math.round(h * 360)}, ${Math.round(newSaturation * 100)}%, ${Math.round(newLightness * 100)}%)`
  }
  
  // If we can't parse the color, return the original
  return baseColor
 } catch (error) {
  console.warn('Error calculating intensity color:', error)
  return baseColor
 }
}