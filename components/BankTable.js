import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function BankTable({ transactions, onNewClick, onEdit, onDelete, currentBalance }) {
  const displayBalance = currentBalance !== undefined ? currentBalance : 0;
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-gray-700">Banka Hesabı</h2>
          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-bold text-sm">
            €{displayBalance.toFixed(2)}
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
            {transactions.map(t => (
              <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-600">{t.displayDate}</td>
                <td className="px-4 py-3">{t.description}</td>
                <td className={`px-4 py-3 text-right font-medium ${t.income ? 'text-green-600' : 'text-red-600'}`}>
                  {t.income ? `+€${t.income.toFixed(2)}` : t.expense ? `-€${t.expense.toFixed(2)}` : '-'}
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => onEdit('bank', t)} className="text-blue-600 hover:bg-blue-50 p-1 rounded mx-1">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => onDelete('bank', t.id)} className="text-red-600 hover:bg-red-50 p-1 rounded mx-1">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}