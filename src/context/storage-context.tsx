import {createContext, useContext, useState, useEffect, type ReactNode, useCallback} from 'react'
import {v4 as uuidv4} from 'uuid'
import type {EmotionWheel, EmotionCategory, EmotionSubfamily, Emotion, StorageContextType, ExcelRowData} from '@/types'
import {defaultEmotionWheel} from '@/data/default-wheel'
import {generateRandomColor} from '@/lib/utils'

const StorageContext = createContext<StorageContextType | undefined>(undefined)

export function useStorage() {
 const context = useContext(StorageContext)
 if (context === undefined) {
  throw new Error('useStorage must be used within a StorageProvider')
 }
 return context
}

interface StorageProviderProps {
 children: ReactNode
}

// Recursive helper functions for managing nested emotions
const findEmotionRecursive = (emotions: Emotion[], emotionId: string): Emotion | null => {
 for (const emotion of emotions) {
  if (emotion.id === emotionId) return emotion
  if (emotion.children) {
   const found = findEmotionRecursive(emotion.children, emotionId)
   if (found) return found
  }
 }
 return null
}

const addEmotionRecursive = (emotions: Emotion[], parentId: string | null, newEmotion: Emotion): Emotion[] => {
 if (parentId === null) {
  return [...emotions, newEmotion]
 }
 return emotions.map(emotion => {
  if (emotion.id === parentId) {
   return {...emotion, children: [...(emotion.children || []), newEmotion]}
  }
  if (emotion.children) {
   return {...emotion, children: addEmotionRecursive(emotion.children, parentId, newEmotion)}
  }
  return emotion
 })
}

const updateEmotionRecursive = (emotions: Emotion[], emotionId: string, emotionUpdate: Partial<Emotion>): Emotion[] => {
 return emotions.map(emotion => {
  if (emotion.id === emotionId) {
   return {...emotion, ...emotionUpdate}
  }
  if (emotion.children) {
   return {...emotion, children: updateEmotionRecursive(emotion.children, emotionId, emotionUpdate)}
  }
  return emotion
 })
}

const deleteEmotionRecursive = (emotions: Emotion[], emotionId: string): Emotion[] => {
 return emotions
  .filter(emotion => emotion.id !== emotionId)
  .map(emotion => {
   if (emotion.children) {
    return {...emotion, children: deleteEmotionRecursive(emotion.children, emotionId)}
   }
   return emotion
  })
}

const searchEmotionsRecursive = (emotions: Emotion[], normalizedQuery: string, categoryId: string): Emotion[] => {
 let results: Emotion[] = []
 for (const emotion of emotions) {
  if (emotion.name.toLowerCase().includes(normalizedQuery) || emotion.description.toLowerCase().includes(normalizedQuery)) {
   results.push({...emotion, categoryId})
  }
  if (emotion.children) {
   results = results.concat(searchEmotionsRecursive(emotion.children, normalizedQuery, categoryId))
  }
 }
 return results
}

const getEmotionPathRecursive = (emotions: Emotion[], emotionId: string, currentPath: Emotion[]): Emotion[] | null => {
 for (const emotion of emotions) {
  const newPath = [...currentPath, emotion]
  if (emotion.id === emotionId) {
   return newPath
  }
  if (emotion.children) {
   const foundPath = getEmotionPathRecursive(emotion.children, emotionId, newPath)
   if (foundPath) return foundPath
  }
 }
 return null
}

export function StorageProvider({children}: StorageProviderProps) {
 const [wheels, setWheels] = useState<EmotionWheel[]>([])
 const [activeWheelId, setActiveWheelId] = useState<string>('')

 useEffect(() => {
  const storedWheels = localStorage.getItem('emotion-wheels')
  const storedActiveWheelId = localStorage.getItem('active-wheel-id')

  if (storedWheels) {
   setWheels(JSON.parse(storedWheels))
  } else {
   setWheels([defaultEmotionWheel])
  }

  if (storedActiveWheelId) {
   setActiveWheelId(storedActiveWheelId)
  } else if (defaultEmotionWheel) {
   setActiveWheelId(defaultEmotionWheel.id)
  }
 }, [])

 useEffect(() => {
  if (wheels.length > 0) {
   localStorage.setItem('emotion-wheels', JSON.stringify(wheels))
  }
  if (activeWheelId) {
   localStorage.setItem('active-wheel-id', activeWheelId)
  }
 }, [wheels, activeWheelId])

 const activeWheel = wheels.find(wheel => wheel.id === activeWheelId) || null

 const updateWheelTimestamp = (wheel: EmotionWheel) => {
  return {...wheel, updatedAt: new Date().toISOString()}
 }

 const createWheel = (name: string) => {
  const newWheel: EmotionWheel = {
   id: uuidv4(),
   name,
   categories: [],
   createdAt: new Date().toISOString(),
   updatedAt: new Date().toISOString()
  }
  setWheels(prev => [...prev, newWheel])
  setActiveWheelId(newWheel.id)
 }

 const updateWheel = (updatedWheelData: EmotionWheel) => {
  setWheels(prev => prev.map(wheel => (wheel.id === updatedWheelData.id ? updateWheelTimestamp(updatedWheelData) : wheel)))
 }

 const deleteWheel = (id: string) => {
  setWheels(prev => {
   const remainingWheels = prev.filter(wheel => wheel.id !== id)
   if (activeWheelId === id && remainingWheels.length > 0) {
    setActiveWheelId(remainingWheels[0].id)
   } else if (remainingWheels.length === 0) {
    setActiveWheelId('')
   }
   return remainingWheels
  })
 }

 const setActiveWheelCb = useCallback((id: string) => {
  setActiveWheelId(id)
 }, [])

 const addCategory = (categoryData: Omit<EmotionCategory, 'id' | 'emotions' | 'subfamilies'>) => {
  if (!activeWheel) return
  const newCategory: EmotionCategory = {...categoryData, id: uuidv4(), emotions: [], subfamilies: []}
  const updatedWheel = {...activeWheel, categories: [...activeWheel.categories, newCategory]}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const updateCategory = (id: string, categoryUpdate: Partial<Omit<EmotionCategory, 'emotions' | 'subfamilies'>>) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.map(cat => (cat.id === id ? {...cat, ...categoryUpdate} : cat))
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const deleteCategory = (id: string) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.filter(cat => cat.id !== id)
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const addSubfamily = (categoryId: string, subfamilyData: Omit<EmotionSubfamily, 'id' | 'emotions' | 'categoryId'>) => {
  if (!activeWheel) return
  const newSubfamily: EmotionSubfamily = {...subfamilyData, id: uuidv4(), emotions: [], categoryId}
  const updatedCategories = activeWheel.categories.map(cat => {
   if (cat.id === categoryId) {
    return {...cat, subfamilies: [...(cat.subfamilies || []), newSubfamily]}
   }
   return cat
  })
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const updateSubfamily = (id: string, subfamilyUpdate: Partial<Omit<EmotionSubfamily, 'id' | 'emotions' | 'categoryId'>>) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.map(cat => ({
   ...cat,
   subfamilies: (cat.subfamilies || []).map(subfamily => (subfamily.id === id ? {...subfamily, ...subfamilyUpdate} : subfamily))
  }))
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const deleteSubfamily = (id: string) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.map(cat => ({
   ...cat,
   subfamilies: (cat.subfamilies || []).filter(subfamily => subfamily.id !== id)
  }))
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const addEmotion = (categoryId: string, subfamilyId: string | null, parentId: string | null, emotionData: Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'subfamilyId' | 'children'>) => {
  if (!activeWheel) return
  const newEmotion: Emotion = {
   ...emotionData,
   id: uuidv4(),
   parentId,
   categoryId,
   subfamilyId,
   intensity: emotionData.intensity || 5, // Default intensity for new scale (5 out of 10)
   children: []
  }

  const updatedCategories = activeWheel.categories.map(cat => {
   if (cat.id === categoryId) {
    if (subfamilyId) {
     // Add to subfamily
     const updatedSubfamilies = (cat.subfamilies || []).map(subfamily => {
      if (subfamily.id === subfamilyId) {
       return {...subfamily, emotions: addEmotionRecursive(subfamily.emotions, parentId, newEmotion)}
      }
      return subfamily
     })
     return {...cat, subfamilies: updatedSubfamilies}
    }
    // Add to category directly
    return {...cat, emotions: addEmotionRecursive(cat.emotions, parentId, newEmotion)}
   }
   return cat
  })
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const updateEmotion = (emotionId: string, emotionUpdate: Partial<Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'subfamilyId' | 'children'>>) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.map(cat => ({
   ...cat,
   emotions: updateEmotionRecursive(cat.emotions, emotionId, emotionUpdate as Partial<Emotion>),
   subfamilies: (cat.subfamilies || []).map(subfamily => ({
    ...subfamily,
    emotions: updateEmotionRecursive(subfamily.emotions, emotionId, emotionUpdate as Partial<Emotion>)
   }))
  }))
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const deleteEmotion = (emotionId: string) => {
  if (!activeWheel) return
  const updatedCategories = activeWheel.categories.map(cat => ({
   ...cat,
   emotions: deleteEmotionRecursive(cat.emotions, emotionId),
   subfamilies: (cat.subfamilies || []).map(subfamily => ({
    ...subfamily,
    emotions: deleteEmotionRecursive(subfamily.emotions, emotionId)
   }))
  }))
  const updatedWheel = {...activeWheel, categories: updatedCategories}
  updateWheel(updateWheelTimestamp(updatedWheel))
 }

 const searchEmotions = (query: string): Emotion[] => {
  if (!activeWheel || !query.trim()) return []
  const normalizedQuery = query.toLowerCase().trim()
  let allResults: Emotion[] = []
  activeWheel.categories.forEach(category => {
   allResults = allResults.concat(searchEmotionsRecursive(category.emotions, normalizedQuery, category.id))
   if (category.subfamilies) {
    category.subfamilies.forEach(subfamily => {
     allResults = allResults.concat(searchEmotionsRecursive(subfamily.emotions, normalizedQuery, category.id))
    })
   }
  })
  return allResults
 }

 const getEmotionPath = useCallback(
  (emotionId: string): Emotion[] => {
   if (!activeWheel) return []
   for (const category of activeWheel.categories) {
    const path = getEmotionPathRecursive(category.emotions, emotionId, [])
    if (path) return [{id: category.id, name: category.name, color: category.color, description: '', examples: [], parentId: null, categoryId: category.id, children: []},...path]

    if (category.subfamilies) {
     for (const subfamily of category.subfamilies) {
      const path = getEmotionPathRecursive(subfamily.emotions, emotionId, [])
      if (path)
       return [
        {id: category.id, name: category.name, color: category.color, description: '', examples: [], parentId: null, categoryId: category.id, children: []},
        {id: subfamily.id, name: subfamily.name, color: subfamily.color, description: '', examples: [], parentId: null, categoryId: category.id, subfamilyId: subfamily.id, children: []},
        ...path
       ]
     }
    }
   }
   return []
  },
  [activeWheel]
 )

 const exportWheel = (): string => {
  if (!activeWheel) return ''
  return JSON.stringify(activeWheel, null, 2)
 }

 const importWheel = (data: string) => {
  try {
   const importedWheel = JSON.parse(data) as EmotionWheel
   if (!importedWheel.id || !importedWheel.name || !Array.isArray(importedWheel.categories)) {
    throw new Error('Invalid wheel data format')
   }
   const newWheel: EmotionWheel = {
    ...importedWheel,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
   }
   setWheels(prev => [...prev, newWheel])
   setActiveWheelId(newWheel.id)
  } catch (error) {
   console.error('Failed to import wheel:', error)
   throw new Error('Failed to import wheel. Please check the format of your data.')
  }
 }

 const importEmotionsFromExcel = useCallback(
  async (rows: ExcelRowData[]): Promise<void> => {
   if (!activeWheel) {
    throw new Error('No active wheel to import into.')
   }

   const updatedWheel = JSON.parse(JSON.stringify(activeWheel)) as EmotionWheel

   const findEmotionByNameRecursiveLocal = (emotions: Emotion[], name: string): Emotion | null => {
    for (const emotion of emotions) {
     if (emotion.name === name) return emotion
     if (emotion.children) {
      const found = findEmotionByNameRecursiveLocal(emotion.children, name)
      if (found) return found
     }
    }
    return null
   }

   for (const row of rows) {
    if (!row.CategoryName || !row.EmotionName) {
     console.warn('Skipping row due to missing CategoryName or EmotionName:', row)
     continue
    }

    // Find or create category
    let category = updatedWheel.categories.find(c => c.name === row.CategoryName)
    if (!category) {
     category = {
      id: uuidv4(),
      name: row.CategoryName,
      color: row.CategoryColor || generateRandomColor(),
      emotions: [],
      subfamilies: []
     }
     updatedWheel.categories.push(category)
    }

    // Find or create subfamily if SubfamilyName is provided
    let subfamily: EmotionSubfamily | null = null
    if (row.SubfamilyName) {
     subfamily = category.subfamilies.find(s => s.name === row.SubfamilyName) || null
     if (!subfamily) {
      subfamily = {
       id: uuidv4(),
       name: row.SubfamilyName,
       color: row.SubfamilyColor || generateRandomColor(),
       categoryId: category.id,
       emotions: []
      }
      category.subfamilies.push(subfamily)
     }
    }

    const emotionData: Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'subfamilyId' | 'children'> = {
     name: row.EmotionName,
     color: row.EmotionColor || generateRandomColor(),
     description: row.Description || '',
     examples: row.Examples ? row.Examples.split(',').map(e => e.trim()) : [],
     reflectionPrompt: row.ReflectionPrompt || '',
     intensity: row.Intensity ? Number.parseInt(row.Intensity, 10) : 5 // Parse intensity or default to 5 (middle of 1-10)
    }

    let parentId: string | null = null
    if (row.ParentEmotionName) {
     let parentEmotion: Emotion | null = null
     if (subfamily) {
      parentEmotion = findEmotionByNameRecursiveLocal(subfamily.emotions, row.ParentEmotionName)
     } else {
      parentEmotion = findEmotionByNameRecursiveLocal(category.emotions, row.ParentEmotionName)
     }

     if (parentEmotion) {
      parentId = parentEmotion.id
     } else {
      console.warn(`Parent emotion "${row.ParentEmotionName}" not found for "${row.EmotionName}" in category "${category.name}". Adding as top-level.`)
     }
    }

    // Check if emotion already exists
    let existingEmotion: Emotion | null = null
    if (subfamily) {
     if (parentId) {
      const parent = findEmotionByNameRecursiveLocal(subfamily.emotions, row.ParentEmotionName!)
      existingEmotion = parent?.children?.find(e => e.name === emotionData.name) || null
     } else {
      existingEmotion = subfamily.emotions.find(e => e.name === emotionData.name && !e.parentId) || null
     }
    } else {
     if (parentId) {
      const parent = findEmotionByNameRecursiveLocal(category.emotions, row.ParentEmotionName!)
      existingEmotion = parent?.children?.find(e => e.name === emotionData.name) || null
     } else {
      existingEmotion = category.emotions.find(e => e.name === emotionData.name && !e.parentId) || null
     }
    }

    if (existingEmotion) {
     console.warn(`Emotion "${emotionData.name}" already exists. Skipping.`)
     continue
    }

    const newEmotion: Emotion = {
     ...emotionData,
     id: uuidv4(),
     parentId,
     categoryId: category.id,
     subfamilyId: subfamily?.id || null,
     children: []
    }

    if (subfamily) {
     // Add to subfamily
     if (parentId) {
      const addAsChildRecursive = (emotions: Emotion[], pId: string, child: Emotion): boolean => {
       for (let i = 0; i < emotions.length; i++) {
        if (emotions[i].id === pId) {
         emotions[i].children = [...(emotions[i].children || []), child]
         return true
        }
        if (emotions[i].children && addAsChildRecursive(emotions[i].children!, pId, child)) {
         return true
        }
       }
       return false
      }
      if (!addAsChildRecursive(subfamily.emotions, parentId, newEmotion)) {
       console.error(`Failed to add "${newEmotion.name}" as child to parent ID "${parentId}".`)
      }
     } else {
      subfamily.emotions.push(newEmotion)
     }
    } else {
     // Add to category directly
     if (parentId) {
      const addAsChildRecursive = (emotions: Emotion[], pId: string, child: Emotion): boolean => {
       for (let i = 0; i < emotions.length; i++) {
        if (emotions[i].id === pId) {
         emotions[i].children = [...(emotions[i].children || []), child]
         return true
        }
        if (emotions[i].children && addAsChildRecursive(emotions[i].children!, pId, child)) {
         return true
        }
       }
       return false
      }
      if (!addAsChildRecursive(category.emotions, parentId, newEmotion)) {
       console.error(`Failed to add "${newEmotion.name}" as child to parent ID "${parentId}".`)
      }
     } else {
      category.emotions.push(newEmotion)
     }
    }
   }

   setWheels(prevWheels => prevWheels.map(wheel => (wheel.id === updatedWheel.id ? updateWheelTimestamp(updatedWheel) : wheel)))
  },
  [activeWheel, setWheels]
 )

 const value: StorageContextType = {
  wheels,
  activeWheelId,
  activeWheel,
  createWheel,
  updateWheel,
  deleteWheel,
  setActiveWheel: setActiveWheelCb,
  addCategory,
  updateCategory,
  deleteCategory,
  addSubfamily,
  updateSubfamily,
  deleteSubfamily,
  addEmotion,
  updateEmotion,
  deleteEmotion,
  searchEmotions,
  exportWheel,
  importWheel,
  getEmotionPath,
  importEmotionsFromExcel
 }

 return <StorageContext.Provider value={value}>{children}</StorageContext.Provider>
}