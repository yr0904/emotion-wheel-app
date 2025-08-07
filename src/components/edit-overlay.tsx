import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStorage } from '@/context/storage-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { generateRandomColor } from '@/lib/utils';
import { Plus, X, Save, Edit2, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import type { Emotion, EmotionCategory } from '@/types';
import EmotionNode from './emotion-node'; // Import the new component

interface EditOverlayProps {
  onSave: () => void;
  onCancel: () => void;
}

export function EditOverlay({ onSave, onCancel }: EditOverlayProps) {
  const { activeWheel, addCategory, updateCategory, deleteCategory, addEmotion, updateEmotion, deleteEmotion: deleteStorageEmotion } = useStorage();
  const { t } = useTranslation();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingWheelName, setEditingWheelName] = useState(activeWheel?.name || '');

  useEffect(() => {
    if (activeWheel) {
      setEditingWheelName(activeWheel.name);
    }
  }, [activeWheel]);

  const handleSaveWheelName = () => {
    if (activeWheel && activeWheel.name !== editingWheelName) {
      // This is a workaround as updateWheel is for the whole object.
      // In a real scenario, you might have a specific action for this.
      const updatedWheel = { ...activeWheel, name: editingWheelName };
      // Assuming useStorage().updateWheel updates the activeWheel object reference or triggers a re-fetch.
      // For now, directly modify if possible or call a specific update method if available.
      if (activeWheel) activeWheel.name = editingWheelName; // Direct modification for local state effect
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory({ name: newCategoryName.trim(), color: generateRandomColor() });
      setNewCategoryName('');
    }
  };

  const handleUpdateCategory = (categoryId: string, updates: Partial<Omit<EmotionCategory, 'emotions'>>) => {
    updateCategory(categoryId, updates);
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (window.confirm(t('editOverlay.deleteCategoryConfirmation'))) {
      deleteCategory(categoryId);
    }
  };

  const handleAddEmotionToCategory = (categoryId: string) => {
    const name = prompt(t('editOverlay.newEmotionPlaceholder'));
    if (name && name.trim()) {
      addEmotion(categoryId, null, { name: name.trim(), description: '', color: generateRandomColor(), examples: [] });
    }
  };
  
  const handleAddSubEmotion = (parentId: string, categoryId: string) => {
    const name = prompt(t('editOverlay.newSubEmotionPlaceholder'));
    if (name && name.trim()) {
      addEmotion(categoryId, parentId, { name: name.trim(), description: '', color: generateRandomColor(), examples: [] });
    }
  };

  const handleUpdateEmotion = (emotionId: string, updates: Partial<Omit<Emotion, 'id' | 'parentId' | 'categoryId' | 'children'>>) => {
    updateEmotion(emotionId, updates);
  };

  const handleDeleteEmotion = (emotionId: string) => {
    if (window.confirm(t('emotionDetailsModal.deleteEmotionConfirmation'))) {
      deleteStorageEmotion(emotionId);
    }
  };

  if (!activeWheel) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-20 overflow-y-auto pt-16 pb-6">
      <div className="container max-w-3xl mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{t('editOverlay.title')}</h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel}>{t('editOverlay.cancel')}</Button>
            <Button onClick={() => { handleSaveWheelName(); onSave(); }}>
              <Save className="mr-2 h-4 w-4" /> {t('editOverlay.save')}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-1 block">{t('editOverlay.wheelName')}</label>
            <Input value={editingWheelName} onChange={(e) => setEditingWheelName(e.target.value)} onBlur={handleSaveWheelName} />
          </div>

          <div>
            <h3 className="text-lg font-medium mb-2">{t('editOverlay.categoriesTitle')}</h3>
            <div className="space-y-4 mb-4">
              {activeWheel.categories.map(category => (
                <div key={category.id} className="border rounded-md p-3 bg-background shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <input type="color" value={category.color} onChange={e => handleUpdateCategory(category.id, { color: e.target.value })} className="w-6 h-6 rounded cursor-pointer border" />
                      <Input value={category.name} onChange={e => handleUpdateCategory(category.id, { name: e.target.value })} className="max-w-[200px] font-semibold" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleAddEmotionToCategory(category.id)} title={t('editOverlay.addEmotion')} className="h-7 w-7">
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(category.id)} title={t('editOverlay.delete')} className="h-7 w-7 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {/* Render emotions using EmotionNode for tree structure */} 
                  {category.emotions.map(emotion => (
                    <EmotionNode
                      key={emotion.id}
                      emotion={emotion}
                      categoryId={category.id}
                      onUpdateEmotion={handleUpdateEmotion}
                      onDeleteEmotion={handleDeleteEmotion}
                      onAddSubEmotion={handleAddSubEmotion}
                      level={0}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder={t('editOverlay.newCategoryPlaceholder')}
                value={newCategoryName}
                onChange={e => setNewCategoryName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
              />
              <Button onClick={handleAddCategory} disabled={!newCategoryName.trim()}>
                <Plus className="h-4 w-4 mr-1" /> {t('editOverlay.addCategory')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
