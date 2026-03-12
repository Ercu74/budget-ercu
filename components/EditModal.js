import { X } from 'lucide-react';

export default function EditModal({
  isOpen,
  onClose,
  editingType,
  editDesc,
  setEditDesc,
  editAmount,
  setEditAmount,
  editDate,
  setEditDate,
  editPaid,
  setEditPaid,
  onSave,
  editScope,
  setEditScope
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Düzenle</h3>
          <button onClick={onClose} className="text-gray-500 hover:bg-gray-100 p-1 rounded">
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
            <input 
              type="text" 
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full p-2 border rounded-lg" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tutar (€)</label>
            <input 
              type="number" 
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-full p-2 border rounded-lg" 
            />
          </div>
          
          {editingType !== 'fixed' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tarih</label>
              <input 
                type="date" 
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full p-2 border rounded-lg" 
              />
            </div>
          )}
          
          {(editingType === 'fixed' || editingType === 'extra') && (
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id="paidCheck" 
                checked={editPaid}
                onChange={(e) => setEditPaid(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="paidCheck" className="text-sm text-gray-700">Ödendi olarak işaretle</label>
            </div>
          )}

          {/* SABİT GİDERLER İÇİN KAPSAM SEÇENEĞİ */}
          {editingType === 'fixed' && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bu değişiklik:
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="editScope"
                    value="month"
                    checked={editScope === 'month'}
                    onChange={(e) => setEditScope(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Sadece bu ay için geçerli olsun</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="editScope"
                    value="all"
                    checked={editScope === 'all'}
                    onChange={(e) => setEditScope(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Tüm aylar için geçerli olsun (master liste değişsin)</span>
                </label>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex gap-2 mt-6">
          <button 
            onClick={onSave}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            Kaydet
          </button>
          <button 
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
}