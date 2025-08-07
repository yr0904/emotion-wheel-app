import React, {useState, useEffect} from 'react'
import {Slider} from '@/components/ui/slider'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'

// Simple HSL to Hex converter without external dependencies
function hslToHex(h: number, s: number, l: number): string {
 const hDecimal = l / 100
 const a = (s * Math.min(hDecimal, 1 - hDecimal)) / 100
 const f = (n: number) => {
  const k = (n + h / 30) % 12
  const color = hDecimal - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  return Math.round(255 * color).toString(16).padStart(2, '0')
 }
 return `#${f(0)}${f(8)}${f(4)}`
}

// Simple Hex to HSL converter
function hexToHsl(hex: string): [number, number, number] {
 const r = parseInt(hex.slice(1, 3), 16) / 255
 const g = parseInt(hex.slice(3, 5), 16) / 255
 const b = parseInt(hex.slice(5, 7), 16) / 255

 const max = Math.max(r, g, b)
 const min = Math.min(r, g, b)
 let h = 0
 let s = 0
 const l = (max + min) / 2

 if (max !== min) {
  const d = max - min
  s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  switch (max) {
   case r:
    h = (g - b) / d + (g < b ? 6 : 0)
    break
   case g:
    h = (b - r) / d + 2
    break
   case b:
    h = (r - g) / d + 4
    break
  }
  h /= 6
 }

 return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

interface ToneSliderProps {
 initialColor: string
 onColorChange: (newColor: string) => void
 label?: string
}

export const ToneSlider: React.FC<ToneSliderProps> = ({initialColor, onColorChange, label}) => {
 const [lightness, setLightness] = useState(50)
 const [baseHue, setBaseHue] = useState(0)
 const [baseSaturation, setBaseSaturation] = useState(0)
 const [currentColor, setCurrentColor] = useState(initialColor)

 useEffect(() => {
  try {
   if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(initialColor)) {
    console.warn(`Invalid initial color for ToneSlider: ${initialColor}`)
    return
   }
   const [h, s, l] = hexToHsl(initialColor)
   setBaseHue(h || 0)
   setBaseSaturation(s || 0)
   setLightness(l)
   setCurrentColor(initialColor)
  } catch (error) {
   console.error('Error parsing initial color:', error)
   // Fallback to a default color or state if initialColor is problematic
   const defaultColor = '#cccccc'
   const [h, s, l] = hexToHsl(defaultColor)
   setBaseHue(h || 0)
   setBaseSaturation(s || 0)
   setLightness(l)
   setCurrentColor(defaultColor)
  }
 }, [initialColor])

 const handleLightnessChange = (value: number[]) => {
  const newLightness = value[0]
  setLightness(newLightness)
  try {
   const newColor = hslToHex(baseHue, baseSaturation, newLightness)
   setCurrentColor(newColor)
   onColorChange(newColor)
  } catch (error) {
   console.error('Error generating new color:', error)
  }
 }

 return (
  <div className="space-y-2">
   {label && <Label htmlFor={`tone-slider-${label}`}>{label}</Label>}
   <div className="flex items-center space-x-2">
    <Slider id={`tone-slider-${label}`} min={0} max={100} step={1} value={[lightness]} onValueChange={handleLightnessChange} className="w-full" />
    <Input type="text" value={currentColor} readOnly className="w-24 h-8 text-xs font-mono" aria-label="Current color hex code" />
    <div className="w-6 h-6 rounded border" style={{backgroundColor: currentColor}} />
   </div>
  </div>
 )
}