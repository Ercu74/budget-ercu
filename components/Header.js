import { Plus, Calendar } from 'lucide-react';
import { useState } from 'react';

export default function Header({ currentMonth, setCurrentMonth, onNewClick, user, onSignIn, onSignOut }) {
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  
  const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  
  const years = [];
  for (let i = 2020; i <= 2030; i++) {
    years.push(i);
  }
  
  const [selectedYear, setSelectedYear] = useState(2026);
  
  const handleMonthSelect = (monthIndex) => {
    const monthNum = monthIndex + 1;
    const monthStr = monthNum < 10 ? `0${monthNum}` : `${monthNum}`;
    setCurrentMonth(`${selectedYear}-${monthStr}`);
    setShowMonthPicker(false);
  };

  const displayMonth = currentMonth.split('-');
  const displayYear = parseInt(displayMonth[0]);
  const displayMonthIndex = parseInt(displayMonth[1]) - 1;

  return (
    <div className="bg-white shadow-sm border-b sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="relative">
            <button
              onClick={() => setShowMonthPicker(!showMonthPicker)}
              className="text-2xl font-bold text-gray-800 hover:bg-gray-100 px-3 py-1 rounded-lg flex items-center gap-2"
            >
              {monthNames[displayMonthIndex]} {displayYear}
              <Calendar size={20} className="text-gray-500" />
            </button>
            
            {showMonthPicker && (
              <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 p-4 z-50 w-64">
                <div className="mb-4">
                  <select 
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="w-full p-2 border rounded-lg text-sm"
                  >
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  {monthNames.map((month, index) => (
                    <button
                      key={month}
                      onClick={() => handleMonthSelect(index)}
                      className="p-2 text-sm rounded-lg hover:bg-blue-100 border border-gray-200"
                    >
                      {month}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {/* GİRİŞ/ÇIKIŞ BUTONLARI */}
            {user ? (
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                {user.photoURL && (
                  <img src={user.photoURL} className="w-8 h-8 rounded-full" alt="profil" />
                )}
                <span className="text-sm hidden md:inline font-medium">{user.displayName}</span>
                <button 
                  onClick={onSignOut} 
                  className="text-sm text-red-600 hover:text-red-800 ml-2 font-medium"
                >
                  Çıkış
                </button>
              </div>
            ) : (
              <button 
                onClick={onSignIn} 
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
              >
                Google ile Giriş
              </button>
            )}
            
            {/* YENİ KAYIT BUTONU */}
            <button 
              onClick={onNewClick} 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} /> Yeni Kayıt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}