import {useState, useRef, useEffect, useMemo} from 'react'
import {motion} from 'framer-motion'
import {useTranslation} from 'react-i18next'
import chroma from 'chroma-js'
import {useStorage} from '@/context/storage-context'
import {useSettings} from '@/context/settings-context'
import {calculateIntensityColor} from '@/lib/utils'
import type {Emotion, EmotionCategory, EmotionSubfamily, NavigationLayerInfo, TextAlign as AppTextAlign} from '@/types'
import {Skeleton} from '@/components/ui/skeleton'
import {Button} from '@/components/ui/button'
import {Plus, Minus} from 'lucide-react'

interface EmotionWheelProps {
 searchQuery: string
 isEditMode: boolean
 currentNavigationPath: NavigationLayerInfo[]
 setCurrentNavigationPath: React.Dispatch<React.SetStateAction<NavigationLayerInfo[]>>
 onItemEditRequest: (emotion: Emotion) => void
 onItemViewDoubleClick: (emotion: Emotion) => void
}

// Mapping app's TextAlign to SVG's text-anchor
const textAlignToSVGAnchor = (align: AppTextAlign): 'start' | 'middle' | 'end' => {
 switch (align) {
  case 'left':
   return 'start'
  case 'center':
   return 'middle'
  case 'right':
   return 'end'
  default:
   return 'middle'
 }
}

export function EmotionWheel({searchQuery, isEditMode, currentNavigationPath, setCurrentNavigationPath, onItemEditRequest, onItemViewDoubleClick}: EmotionWheelProps) {
 const {activeWheel, searchEmotions} = useStorage()
 const {fontFamily, textAlign, textVerticalAlign, fontSize, fontWeight, fontStyle, textDecoration} = useSettings()
 const {t} = useTranslation()
 const [rotation, setRotation] = useState(0)
 const [scale, setScale] = useState(1)
 const [isDragging, setIsDragging] = useState(false)
 const [dragMoved, setDragMoved] = useState(false)
 const [startPoint, setStartPoint] = useState({x: 0, y: 0})
 const [startRotation, setStartRotation] = useState(0)
 const [containerSize, setContainerSize] = useState({width: 600, height: 600})
 const svgRef = useRef<SVGSVGElement>(null)
 const containerRef = useRef<HTMLDivElement>(null)

 // Hook to track container size
 useEffect(() => {
  const updateSize = () => {
   if (containerRef.current) {
    const rect = containerRef.current.getBoundingClientRect()
    // Account for zoom controls space and instruction text at bottom
    const availableHeight = rect.height - 80 // Reduced margin for instructions
    const availableWidth = rect.width - 60 // Reduced margin for zoom controls
    
    // Use most of the available space
    const minSize = Math.min(availableWidth, availableHeight) * 0.95
    // More flexible size constraints
    const size = Math.min(Math.max(350, minSize), 800) // Bigger range
    setContainerSize({width: size, height: size})
   }
  }

  // Initial size
  updateSize()

  // Listen for resize
  const resizeObserver = new ResizeObserver(updateSize)
  if (containerRef.current) {
   resizeObserver.observe(containerRef.current)
  }

  // Cleanup
  return () => {
   resizeObserver.disconnect()
  }
 }, [])

 const searchResults = useMemo(() => (searchQuery ? searchEmotions(searchQuery) : []), [searchQuery, searchEmotions])
 const hasSearchResults = searchResults.length > 0

 useEffect(() => {
  setRotation(0)
  setScale(1)
 }, [currentNavigationPath])

 const {itemsToDisplay, currentWheelTitle, parentColorForCenter} = useMemo(() => {
  if (!activeWheel) return {itemsToDisplay: [], currentWheelTitle: t('appName'), parentColorForCenter: '#cccccc'}

  if (currentNavigationPath.length === 0) {
   return {
    itemsToDisplay: activeWheel.categories,
    currentWheelTitle: activeWheel.name || t('appName'),
    parentColorForCenter: '#cccccc'
   }
  }

  const findEmotionRecursive = (emotions: Emotion[], id: string): Emotion | null => {
   for (const e of emotions) {
    if (e.id === id) return e
    if (e.children) {
     const found = findEmotionRecursive(e.children, id)
     if (found) return found
    }
   }
   return null
  }

  const findSubfamilyRecursive = (subfamilies: EmotionSubfamily[], id: string): EmotionSubfamily | null => {
   return subfamilies.find(s => s.id === id) || null
  }

  const lastPathSegment = currentNavigationPath[currentNavigationPath.length - 1]
  let items: (EmotionCategory | EmotionSubfamily | Emotion)[] = []
  const title = lastPathSegment.name
  let resolvedParentColor = '#cccccc'

  if (lastPathSegment.type === 'category') {
   const category = activeWheel.categories.find(c => c.id === lastPathSegment.id)
   if (category) {
    // Show subfamilies if they exist, otherwise show direct emotions
    if (category.subfamilies && category.subfamilies.length > 0) {
     items = category.subfamilies
    } else {
     items = category.emotions
    }
    resolvedParentColor = category.color
   }
  } else if (lastPathSegment.type === 'subfamily') {
   // Find subfamily and show its emotions
   for (const category of activeWheel.categories) {
    const subfamily = findSubfamilyRecursive(category.subfamilies || [], lastPathSegment.id)
    if (subfamily) {
     items = subfamily.emotions
     resolvedParentColor = subfamily.color
     break
    }
   }
  } else {
   // Show child emotions of a specific emotion
   let parentEmotion: Emotion | null = null
   for (const category of activeWheel.categories) {
    // Check direct emotions in category
    parentEmotion = findEmotionRecursive(category.emotions, lastPathSegment.id)
    if (parentEmotion) {
     resolvedParentColor = calculateIntensityColor(parentEmotion.color, parentEmotion.intensity || 3)
     break
    }
    // Check emotions in subfamilies
    if (category.subfamilies) {
     for (const subfamily of category.subfamilies) {
      parentEmotion = findEmotionRecursive(subfamily.emotions, lastPathSegment.id)
      if (parentEmotion) {
       resolvedParentColor = calculateIntensityColor(parentEmotion.color, parentEmotion.intensity || 3)
       break
      }
     }
     if (parentEmotion) break
    }
   }
   if (parentEmotion?.children) {
    items = parentEmotion.children
   }
  }
  return {itemsToDisplay: items, currentWheelTitle: title, parentColorForCenter: resolvedParentColor}
 }, [activeWheel, currentNavigationPath, t])

 if (!activeWheel) {
  return (
   <div className="flex-1 flex flex-col items-center justify-center h-full">
    <Skeleton className="h-[500px] w-[500px] rounded-full" />
    <p className="mt-4 text-muted-foreground">{t('emotionWheel.noWheel')}</p>
   </div>
  )
 }

 const handleWheelPointerDown = (e: React.PointerEvent) => {
  if (isEditMode || !e.isPrimary) return
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  setIsDragging(true)
  setDragMoved(false)
  const svg = svgRef.current
  if (!svg) return
  const rect = svg.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  setStartPoint({x: e.clientX - centerX, y: e.clientY - centerY})
  setStartRotation(rotation)
 }

 const handleWheelPointerMove = (e: React.PointerEvent) => {
  if (!isDragging || isEditMode || !e.isPrimary) return
  setDragMoved(true)
  const svg = svgRef.current
  if (!svg) return
  const rect = svg.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  const currentPoint = {x: e.clientX - centerX, y: e.clientY - centerY}
  const startAngle = Math.atan2(startPoint.y, startPoint.x)
  const currentAngle = Math.atan2(currentPoint.y, currentPoint.x)
  const angleDiff = (currentAngle - startAngle) * (180 / Math.PI)
  setRotation(startRotation + angleDiff)
 }

 const handleWheelPointerUpOrCancel = (e: React.PointerEvent) => {
  if (!e.isPrimary) return
  if (e.target && (e.target as HTMLElement).hasPointerCapture && (e.target as HTMLElement).hasPointerCapture(e.pointerId)) {
   ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
  }
  setIsDragging(false)
 }

 const handleZoomIn = () => {
  setScale(prevScale => Math.min(3, prevScale + 0.2)) // Increased max to 3
 }

 const handleZoomOut = () => {
  setScale(prevScale => Math.max(0.3, prevScale - 0.2)) // Decreased min to 0.3
 }

 // Dynamic sizing based on container
 const svgSize = Math.min(containerSize.width, containerSize.height)
 const wheelCenterX = svgSize / 2
 const wheelCenterY = svgSize / 2
 const outerRadius = svgSize * 0.45
 const innerRadiusRatio = 0.4
 const segmentInnerRadius = outerRadius * innerRadiusRatio

 const isItemOrDescendantHighlighted = (item: EmotionCategory | EmotionSubfamily | Emotion, results: Emotion[]): boolean => {
  if (results.some(sr => sr.id === item.id)) return true
  if ('subfamilies' in item) {
   // Category
   return item.subfamilies.some(subfamily => isItemOrDescendantHighlighted(subfamily, results)) || item.emotions.some(emotion => isItemOrDescendantHighlighted(emotion, results))
  }
  if ('emotions' in item && !('subfamilies' in item)) {
   // Subfamily
   return item.emotions.some(emotion => isItemOrDescendantHighlighted(emotion, results))
  }
  if ('children' in item) {
   // Emotion
   return item.children ? item.children.some(child => isItemOrDescendantHighlighted(child, results)) : false
  }
  return false
 }

 const renderWheelSegments = (items: (EmotionCategory | EmotionSubfamily | Emotion)[]) => {
  if (!items || items.length === 0) {
   return (
    <text x="0" y="0" textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground" style={{fontFamily, fontSize: `${fontSize}px`}}>
     {t('emotionWheel.noEmotionsInLayer')}
    </text>
   )
  }
  const angleStep = (2 * Math.PI) / items.length

  return items.map((item, index) => {
   const startAngleRad = index * angleStep - Math.PI / 2
   const endAngleRad = (index + 1) * angleStep - Math.PI / 2

   const itemIsHighlighted = hasSearchResults && isItemOrDescendantHighlighted(item, searchResults)
   const opacity = hasSearchResults && !itemIsHighlighted ? 0.3 : 1

   const x1 = Math.cos(startAngleRad) * outerRadius
   const y1 = Math.sin(startAngleRad) * outerRadius
   const x2 = Math.cos(endAngleRad) * outerRadius
   const y2 = Math.sin(endAngleRad) * outerRadius
   const largeArcFlag = angleStep > Math.PI ? 1 : 0

   // Get the display color - use intensity if it's an emotion
   const displayColor = 'intensity' in item ? calculateIntensityColor(item.color, item.intensity || 3) : item.color

   // Create subfamilies division effect for categories
   let pathData: string
   let strokeWidth = 1
   let strokeColor = '#ffffff'

   if ('subfamilies' in item && item.subfamilies.length > 0) {
    // Category with subfamilies - create divided segments
    const subfamilyAngleStep = angleStep / item.subfamilies.length
    const segments: string[] = []

    item.subfamilies.forEach((subfamily, subIndex) => {
     const subStartAngle = startAngleRad + subIndex * subfamilyAngleStep
     const subEndAngle = startAngleRad + (subIndex + 1) * subfamilyAngleStep

     const subX1 = Math.cos(subStartAngle) * outerRadius
     const subY1 = Math.sin(subStartAngle) * outerRadius
     const subX2 = Math.cos(subEndAngle) * outerRadius
     const subY2 = Math.sin(subEndAngle) * outerRadius

     const subPath = [
      `M ${subX1} ${subY1}`,
      `A ${outerRadius} ${outerRadius} 0 0 1 ${subX2} ${subY2}`,
      `L ${Math.cos(subEndAngle) * segmentInnerRadius} ${Math.sin(subEndAngle) * segmentInnerRadius}`,
      `A ${segmentInnerRadius} ${segmentInnerRadius} 0 0 0 ${Math.cos(subStartAngle) * segmentInnerRadius} ${Math.sin(subStartAngle) * segmentInnerRadius}`,
      'Z'
     ].join(' ')

     segments.push(subPath)
    })

    pathData = segments.join(' ')
    strokeWidth = 2
    strokeColor = '#ffffff'
   } else {
    // Regular segment
    pathData = [
     `M ${x1} ${y1}`,
     `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
     `L ${Math.cos(endAngleRad) * segmentInnerRadius} ${Math.sin(endAngleRad) * segmentInnerRadius}`,
     `A ${segmentInnerRadius} ${segmentInnerRadius} 0 ${largeArcFlag} 0 ${Math.cos(startAngleRad) * segmentInnerRadius} ${Math.sin(startAngleRad) * segmentInnerRadius}`,
     'Z'
    ].join(' ')
   }

   const midAngleRad = (startAngleRad + endAngleRad) / 2
   const textRadius = outerRadius * 0.8
   const textX = Math.cos(midAngleRad) * textRadius
   const textY = Math.sin(midAngleRad) * textRadius

   // Force radial orientation
   const currentWheelRotationDeg = rotation
   const sliceAngleInWheelDeg = midAngleRad * (180 / Math.PI)
   const sliceScreenAngleDeg = sliceAngleInWheelDeg + currentWheelRotationDeg

   let targetScreenAngleDeg = sliceScreenAngleDeg
   const normalizedAngle = ((targetScreenAngleDeg % 360) + 360) % 360
   if (normalizedAngle > 90 && normalizedAngle < 270) {
    targetScreenAngleDeg += 180
   }
   const finalLabelRotation = targetScreenAngleDeg - currentWheelRotationDeg

   let textColor = '#000000'
   try {
    textColor = chroma.contrast(displayColor, '#000000') > chroma.contrast(displayColor, '#FFFFFF') ? '#000000' : '#FFFFFF'
   } catch (e) {
    /* Use default */
   }

   // Dynamic text sizing based on wheel size
   const dynamicFontSize = Math.max(8, fontSize * (svgSize / 600))
   const MAX_CHARS_PER_LINE = Math.max(5, Math.floor(20 - dynamicFontSize * 0.8))
   const nameLines: string[] = []
   const itemName = item.name

   if (itemName.length <= MAX_CHARS_PER_LINE) {
    nameLines.push(itemName)
   } else {
    const words = itemName.split(' ')
    let currentLine = ''
    for (const word of words) {
     if (nameLines.length === 2) break
     const testLine = currentLine + (currentLine ? ' ' : '') + word
     if (testLine.length > MAX_CHARS_PER_LINE && currentLine !== '') {
      nameLines.push(currentLine)
      currentLine = word
      if (currentLine.length > MAX_CHARS_PER_LINE && nameLines.length < 2) {
       nameLines.push(`${currentLine.substring(0, MAX_CHARS_PER_LINE - 1)}…`)
       currentLine = ''
      }
     } else {
      currentLine = testLine
     }
    }
    if (currentLine && nameLines.length < 2) {
     if (currentLine.length > MAX_CHARS_PER_LINE) {
      nameLines.push(`${currentLine.substring(0, MAX_CHARS_PER_LINE - 1)}…`)
     } else {
      nameLines.push(currentLine)
     }
    }
    if (nameLines.length === 0 && itemName.length > 0) {
     nameLines.push(`${itemName.substring(0, MAX_CHARS_PER_LINE - 1)}…`)
    }
   }

   const numLines = nameLines.length
   const lineHeightFactor = 1.2
   let firstLineDy = '0em'
   let dominantBaselineValue: 'text-before-edge' | 'middle' | 'text-after-edge' = 'middle'

   switch (textVerticalAlign) {
    case 'top':
     dominantBaselineValue = 'text-before-edge'
     firstLineDy = '0.1em'
     break
    case 'middle':
     dominantBaselineValue = 'middle'
     firstLineDy = numLines > 1 ? `${((-(numLines - 1) / 2) * lineHeightFactor).toFixed(2)}em` : '0em'
     break
    case 'bottom':
     dominantBaselineValue = 'text-after-edge'
     firstLineDy = numLines > 1 ? `${(-(numLines - 1) * lineHeightFactor + 0.1).toFixed(2)}em` : '0em'
     break
   }

   return (
    <g
     key={item.id}
     onClick={() => {
      if (dragMoved) return
      if (isEditMode && !('subfamilies' in item) && !('emotions' in item)) {
       onItemEditRequest(item as Emotion)
      } else if (!isEditMode) {
       if ('subfamilies' in item) {
        // Category
        setCurrentNavigationPath([{id: item.id, name: item.name, type: 'category'}])
       } else if ('emotions' in item) {
        // Subfamily
        setCurrentNavigationPath(prev => [...prev, {id: item.id, name: item.name, type: 'subfamily'}])
       } else if ('children' in item && item.children && item.children.length > 0) {
        // Emotion with children
        setCurrentNavigationPath(prev => [...prev, {id: item.id, name: item.name, type: 'emotion'}])
       }
      }
     }}
     onDoubleClick={() => {
      if (dragMoved) return
      if (!isEditMode && !('subfamilies' in item) && !('emotions' in item)) {
       onItemViewDoubleClick(item as Emotion)
      }
     }}
     className="cursor-pointer group"
    >
     <path d={pathData} fill={displayColor} stroke={isEditMode ? 'var(--foreground)' : strokeColor} strokeWidth={isEditMode ? 0.5 : strokeWidth} opacity={opacity} className="transition-all duration-300 group-hover:opacity-90" />
     <text
      x={textX}
      y={textY}
      textAnchor={textAlignToSVGAnchor(textAlign)}
      dominantBaseline={dominantBaselineValue}
      transform={`rotate(${finalLabelRotation}, ${textX}, ${textY})`}
      className="pointer-events-none select-none"
      fill={textColor}
      style={{
       fontFamily,
       fontSize: `${dynamicFontSize}px`,
       fontWeight: fontWeight,
       fontStyle: fontStyle,
       textDecoration: textDecoration
      }}
     >
      {nameLines.map((line, lineIndex) => (
       <tspan key={lineIndex} x={textX} dy={lineIndex === 0 ? firstLineDy : `${lineHeightFactor}em`}>
        {line}
       </tspan>
      ))}
     </text>
    </g>
   )
  })
 }

 const handleBackNavigation = () => {
  if (dragMoved) return
  setCurrentNavigationPath(prev => prev.slice(0, -1))
 }

 let centerTextColor = '#000000'
 try {
  centerTextColor = chroma.contrast(parentColorForCenter, '#000000') > chroma.contrast(parentColorForCenter, '#FFFFFF') ? '#000000' : '#FFFFFF'
 } catch (e) {
  /* Use default */
 }

 const backButtonText = currentNavigationPath.length > 1 ? currentNavigationPath[currentNavigationPath.length - 2].name : activeWheel?.name || t('appName')

 // Dynamic center text size
 const centerFontSize = Math.max(8, 10 * (svgSize / 600))

 return (
  <div ref={containerRef} className="flex-1 flex flex-col items-center justify-center overflow-hidden select-none relative p-2">
   {/* Zoom Controls - positioned to avoid overlapping */}
   <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
    <Button variant="outline" size="icon" onClick={handleZoomIn} disabled={scale >= 3} className="h-8 w-8 shadow-md">
     <Plus className="h-4 w-4" />
    </Button>
    <Button variant="outline" size="icon" onClick={handleZoomOut} disabled={scale <= 0.3} className="h-8 w-8 shadow-md">
     <Minus className="h-4 w-4" />
    </Button>
   </div>

   {/* Wheel container with proper spacing */}
   <div className="flex-1 flex items-center justify-center min-h-0 overflow-visible">
    <motion.svg
     ref={svgRef}
     width={svgSize}
     height={svgSize}
     viewBox={`0 0 ${svgSize} ${svgSize}`}
     preserveAspectRatio="xMidYMid meet"
     className={`cursor-${isDragging ? 'grabbing' : 'grab'} touch-none max-w-full max-h-full`}
     style={{
      transform: scale > 1 ? 'none' : undefined, // Allow natural overflow when zoomed
      maxWidth: scale > 1 ? 'none' : '100%',
      maxHeight: scale > 1 ? 'none' : '100%'
     }}
     onPointerDown={handleWheelPointerDown}
     onPointerMove={handleWheelPointerMove}
     onPointerUp={handleWheelPointerUpOrCancel}
     onPointerCancel={handleWheelPointerUpOrCancel}
     onPointerLeave={handleWheelPointerUpOrCancel}
     initial={{opacity: 0}}
     animate={{opacity: 1}}
     transition={{duration: 0.5}}
    >
     <g transform={`translate(${wheelCenterX}, ${wheelCenterY}) scale(${scale}) rotate(${rotation})`}>
      {renderWheelSegments(itemsToDisplay)}
      <g onClick={currentNavigationPath.length > 0 ? handleBackNavigation : undefined} className={`${currentNavigationPath.length > 0 ? 'cursor-pointer group' : ''}`}>
       <circle cx="0" cy="0" r={segmentInnerRadius * 0.95} fill={parentColorForCenter} stroke="#ffffff" strokeWidth="1" className="transition-colors group-hover:opacity-90" />
       <text x="0" y="0" textAnchor="middle" dominantBaseline="middle" className="select-none" fill={centerTextColor} style={{fontFamily, fontSize: `${centerFontSize}px`, fontWeight: 'bold'}}>
        {currentNavigationPath.length > 0 ? `← ${backButtonText}` : currentWheelTitle}
       </text>
      </g>
     </g>
    </motion.svg>
   </div>
   
   {/* Instructions text at bottom */}
   <div className="text-center text-sm text-muted-foreground mt-1 pb-1 flex-shrink-0" style={{fontFamily}}>
    {isEditMode ? t('emotionWheel.editInstructions') : `${t('emotionWheel.dragRotate')} • ${t('emotionWheel.clickExplore')}`}
   </div>
  </div>
 )
}