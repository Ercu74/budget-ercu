import { X } from 'lucide-react';

export default function NewRecordModal({
  isOpen,
  onClose,
  newRecordType,
  setNewRecordType,
  newRecordDesc,
  setNewRecordDesc,
  newRecordAmount,
  setNewRecordAmount,
  newRecordDate,
  setNewRecordDate,
  selectedExpenseId,
  setSelectedExpenseId,
  fixedExpenses,
  extraExpenses,
  onSave,
  activeTable
}) {
  if (!isOpen) return null;

  // Aktif tabloya göre dropdown seçeneklerini belirle
  const getTypeOptions = () => {
    if (activeTable === "fixed") {
      return (
        <select 
          value={newRecordType} 
          onChange={(e) => {
            setNewRecordType(e.target.value);
            setSelectedExpenseId("");
          }} 
          className="w-full p-2 border rounded-lg"
        >
          <option>Sabit Gider</option>
        </select>
      );
    } else if (activeTable === "extra") {
      return (
        <select 
          value={newRecordType} 
          onChange={(e) => {
            setNewRecordType(e.target.value);
            setSelectedExpenseId("");
          }} 
          className="w-full p-2 border rounded-lg"
        >
          <option>Extra Gider</option>
        </select>
      );
    } else {
      return (
        <select 
          value={newRecordType} 
          onChange={(e) => {
            setNewRecordType(e.target.value);
            setSelectedExpenseId("");
          }} 
          className="w-full p-2 border rounded-lg"
        >
          <option>Gelir</option>
          <option>Banka Ödeme</option>
          <option>Sabit Gider</option>
          <option>Extra Gider</option>
        </select>
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Yeni Kayıt Ekle</h3>
          <button onClick={onClose} className="text-gray-500 hover:bg-gray-100 p-1 rounded">
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tür</label>
            {getTypeOptions()}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
            <input 
              type="text" 
              value={newRecordDesc}
              onChange={(e) => setNewRecordDesc(e.target.value)}
              className="w-full p-2 border rounded-lg" 
              placeholder="Boş bırakırsan otomatik doldurulur" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tutar (€)</label>
            <input 
              type="number" 
              value={newRecordAmount}
              onChange={(e) => setNewRecordAmount(e.target.value)}
              className="w-full p-2 border rounded-lg" 
              placeholder="0.00" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarih</label>
            <input 
              type="date" 
              value={newRecordDate}
              onChange={(e) => setNewRecordDate(e.target.value)}
              className="w-full p-2 border rounded-lg" 
            />
          </div>

          {newRecordType === "Banka Ödeme" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bu ödeme hangi gidere ait?
              </label>
              <select 
                value={selectedExpenseId}
                onChange={(e) => setSelectedExpenseId(e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="">Seçiniz...</option>
                {fixedExpenses && fixedExpenses.length > 0 ? (
                  <optgroup label="Sabit Giderler">
                    {fixedExpenses.map(e => (
                      <option key={e.masterId || e.id} value={`fixed-${e.masterId || e.id}`}>
                        {e.name} - €{e.amount.toFixed(2)} {e.paid ? '✓' : ''}
                      </option>
                    ))}
                  </optgroup>
                ) : (
                  <optgroup label="Sabit Giderler">
                    <option disabled>Henüz sabit gider yok</option>
                  </optgroup>
                )}
                
                {extraExpenses && extraExpenses.length > 0 ? (
                  <optgroup label="Extra Giderler">
                    {extraExpenses.map(e => (
                      <option key={e.id} value={`extra-${e.id}`}>
                        {e.name} - €{e.amount.toFixed(2)} {e.paid ? '✓' : ''}
                      </option>
                    ))}
                  </optgroup>
                ) : (
                  <optgroup label="Extra Giderler">
                    <option disabled>Henüz extra gider yok</option>
                  </optgroup>
                )}
                <option value="new-extra">+ Yeni Extra Gider Olarak Ekle</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Seçtiğin gider ödendi olarak işaretlenecek
              </p>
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