import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function FixedExpenses({ expenses, onNewClick, onEdit, onDelete, totalRemaining, totalAmount }) {
  const displayTotal = totalAmount !== undefined ? totalAmount : 0;
  
  const handleDelete = (item) => {
    const itemId = item.masterId || item.id;
    if (itemId) {
      if (confirm('Bu gideri silmek istediğinize emin misiniz?')) {
        onDelete('fixed', itemId);
      }
    } else {
      console.error('Silinecek ID bulunamadı:', item);
      alert('Bu gider silinemiyor (ID hatası)');
    }
  };
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-gray-700">Sabit Giderler</h2>
          <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-lg font-bold text-sm">
            €{displayTotal.toFixed(2)}
          </div>
        </div>
        <button onClick={onNewClick} className="text-blue-600 text-sm hover:bg-blue-50 p-1 rounded">
          <Plus size={16} />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Tarih</th>
              <th className="px-4 py-3 text-left">Açıklama</th>
              <th className="px-4 py-3 text-right">Tutar</th>
              <th className="px-4 py-3 text-center">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(e => {
              const itemId = e.masterId || e.id;
              return (
                <tr key={itemId} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600">{e.displayDate || '-'}</td>
                  <td className="px-4 py-3 font-medium capitalize">{e.name}</td>
                  <td className="px-4 py-3 text-right font-bold">
                    €{e.amount.toFixed(2)} {e.paid && <span className="text-green-600 ml-1">✓</span>}
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <button 
                      onClick={() => onEdit('fixed', e)} 
                      className="inline-flex items-center justify-center w-8 h-8 text-blue-600 hover:bg-blue-50 rounded-lg mx-1"
                      title="Düzenle"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(e)} 
                      className="inline-flex items-center justify-center w-8 h-8 text-red-600 hover:bg-red-50 rounded-lg mx-1"
                      title="Sil"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}