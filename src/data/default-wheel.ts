import type {EmotionWheel} from '@/types'
import {v4 as uuidv4} from 'uuid'

const wheelId = '1e9a8b7c-6d5e-4f3c-2d1b-0a9b8c7d6e5f'

const joyId = uuidv4()
const sadnessId = uuidv4()
const angerId = uuidv4()
const fearId = uuidv4()

const happyEmotionId = uuidv4()
const ecstaticEmotionId = uuidv4()

export const defaultEmotionWheel: EmotionWheel = {
 id: wheelId,
 name: 'Default Emotion Wheel',
 categories: [
  {
   id: joyId,
   name: 'Joy',
   color: '#FFD700', // Gold
   subfamilies: [],
   emotions: [
    {
     id: happyEmotionId,
     name: 'Happy',
     color: '#FFEB3B',
     description: 'A feeling of pleasure and contentment.',
     examples: ['Receiving good news', 'Achieving a goal'],
     reflectionPrompt: 'What brings you happiness?',
     parentId: null,
     categoryId: joyId,
     intensity: 5, // Default intensity (middle of 1-10)
     children: [
      {
       id: ecstaticEmotionId,
       name: 'Ecstatic',
       color: '#FFF176',
       description: 'Overwhelming happiness or joyful excitement.',
       examples: ['Winning a major prize', 'A dream coming true'],
       reflectionPrompt: 'When did you last feel ecstatic?',
       parentId: happyEmotionId,
       categoryId: joyId,
       intensity: 9, // High intensity
       children: []
      },
      {
       id: uuidv4(),
       name: 'Pleased',
       color: '#FFEE58',
       description: 'Feeling or showing pleasure and satisfaction, especially at an event or a situation.',
       examples: ['A project going well', 'Positive feedback'],
       reflectionPrompt: 'What small things please you?',
       parentId: happyEmotionId,
       categoryId: joyId,
       intensity: 3, // Lower intensity
       children: []
      }
     ]
    },
    {
     id: uuidv4(),
     name: 'Grateful',
     color: '#FF9800',
     description: 'Feeling thankful and appreciative.',
     examples: ['Help from others', 'Good health'],
     reflectionPrompt: 'What are you grateful for today?',
     parentId: null,
     categoryId: joyId,
     intensity: 5, // Medium intensity
     children: []
    }
   ]
  },
  {
   id: sadnessId,
   name: 'Sadness',
   color: '#1E88E5', // Blue
   subfamilies: [],
   emotions: [
    {
     id: uuidv4(),
     name: 'Disappointed',
     color: '#2196F3',
     description: 'Sad because something did not meet expectations.',
     examples: ['Plans falling through', 'Not getting a desired outcome'],
     reflectionPrompt: 'How do you cope with disappointment?',
     parentId: null,
     categoryId: sadnessId,
     intensity: 5, // Medium intensity
     children: []
    }
   ]
  },
  {
   id: angerId,
   name: 'Anger',
   color: '#E53935', // Red
   subfamilies: [],
   emotions: [
    {
     id: uuidv4(),
     name: 'Frustrated',
     color: '#EF5350',
     description: 'Feeling upset due to inability to change something.',
     examples: ['Traffic jams', 'Technical issues'],
     reflectionPrompt: 'What situations typically frustrate you?',
     parentId: null,
     categoryId: angerId,
     intensity: 7, // High-medium intensity
     children: []
    }
   ]
  },
  {
   id: fearId,
   name: 'Fear',
   color: '#7B1FA2', // Purple
   subfamilies: [],
   emotions: [
    {
     id: uuidv4(),
     name: 'Anxious',
     color: '#9C27B0',
     description: 'Feeling worried or uneasy.',
     examples: ['Upcoming presentation', 'Uncertain future'],
     reflectionPrompt: 'What helps you manage anxiety?',
     parentId: null,
     categoryId: fearId,
     intensity: 7, // High-medium intensity
     children: []
    }
   ]
  }
 ],
 createdAt: new Date().toISOString(),
 updatedAt: new Date().toISOString()
}