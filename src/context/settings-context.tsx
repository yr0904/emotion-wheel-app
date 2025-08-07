import {createContext, useContext, useState, useEffect, type ReactNode} from 'react'
import type {Settings, SettingsContextType, TextOrientation, TextAlign, TextVerticalAlign} from '@/types'

const defaultSettings: Settings = {
  textOrientation: 'radial', // Changed default to radial
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  textAlign: 'center',
  textVerticalAlign: 'middle',
  fontSize: 10, // Default font size in px
  fontWeight: 'normal',
  fontStyle: 'normal',
  textDecoration: 'none'
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}

interface SettingsProviderProps {
  children: ReactNode
}

export function SettingsProvider({children}: SettingsProviderProps) {
  const [textOrientation, setTextOrientationState] = useState<TextOrientation>(() => {
    return 'radial' // Force radial orientation
  })

  const [fontFamily, setFontFamilyState] = useState<string>(() => {
    return localStorage.getItem('emotionWheel-fontFamily') || defaultSettings.fontFamily
  })

  const [textAlign, setTextAlignState] = useState<TextAlign>(() => {
    return (localStorage.getItem('emotionWheel-textAlign') as TextAlign | null) || defaultSettings.textAlign
  })

  const [textVerticalAlign, setTextVerticalAlignState] = useState<TextVerticalAlign>(() => {
    return (localStorage.getItem('emotionWheel-textVerticalAlign') as TextVerticalAlign | null) || defaultSettings.textVerticalAlign
  })

  const [fontSize, setFontSizeState] = useState<number>(() => {
    const storedSize = localStorage.getItem('emotionWheel-fontSize')
    return storedSize ? Number.parseInt(storedSize, 10) : defaultSettings.fontSize
  })

  const [fontWeight, setFontWeightState] = useState<'normal' | 'bold'>(() => {
    return (localStorage.getItem('emotionWheel-fontWeight') as 'normal' | 'bold' | null) || defaultSettings.fontWeight
  })

  const [fontStyle, setFontStyleState] = useState<'normal' | 'italic'>(() => {
    return (localStorage.getItem('emotionWheel-fontStyle') as 'normal' | 'italic' | null) || defaultSettings.fontStyle
  })

  const [textDecoration, setTextDecorationState] = useState<'none' | 'underline'>(() => {
    return (localStorage.getItem('emotionWheel-textDecoration') as 'none' | 'underline' | null) || defaultSettings.textDecoration
  })

  useEffect(() => {
    // Force radial orientation and don't save changes
  }, [textOrientation])

  useEffect(() => {
    localStorage.setItem('emotionWheel-fontFamily', fontFamily)
    document.documentElement.style.setProperty('--app-font-family', fontFamily)
  }, [fontFamily])

  useEffect(() => {
    localStorage.setItem('emotionWheel-textAlign', textAlign)
  }, [textAlign])

  useEffect(() => {
    localStorage.setItem('emotionWheel-textVerticalAlign', textVerticalAlign)
  }, [textVerticalAlign])

  useEffect(() => {
    localStorage.setItem('emotionWheel-fontSize', fontSize.toString())
  }, [fontSize])

  useEffect(() => {
    localStorage.setItem('emotionWheel-fontWeight', fontWeight)
  }, [fontWeight])

  useEffect(() => {
    localStorage.setItem('emotionWheel-fontStyle', fontStyle)
  }, [fontStyle])

  useEffect(() => {
    localStorage.setItem('emotionWheel-textDecoration', textDecoration)
  }, [textDecoration])

  const value: SettingsContextType = {
    textOrientation: 'radial', // Force radial
    fontFamily,
    textAlign,
    textVerticalAlign,
    fontSize,
    fontWeight,
    fontStyle,
    textDecoration,
    setTextOrientation: () => {}, // Disable changing orientation
    setFontFamily: setFontFamilyState,
    setTextAlign: setTextAlignState,
    setTextVerticalAlign: setTextVerticalAlignState,
    setFontSize: setFontSizeState,
    setFontWeight: setFontWeightState,
    setFontStyle: setFontStyleState,
    setTextDecoration: setTextDecorationState
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}