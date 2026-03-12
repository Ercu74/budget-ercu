import { useState, useEffect } from 'react';
import { Banknote, Receipt, Euro, CreditCard } from 'lucide-react';
import Header from '../components/Header';
import BankTable from '../components/BankTable';
import FixedExpenses from '../components/FixedExpenses';
import ExtraExpenses from '../components/ExtraExpenses';
import NewRecordModal from '../components/NewRecordModal';
import EditModal from '../components/EditModal';
import { auth, googleProvider, db } from '../lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export default function Home() {
  const [user, setUser] = useState(null);
  const [showNewRecordModal, setShowNewRecordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [activeTable, setActiveTable] = useState("");
  const [masterFixedExpenses, setMasterFixedExpenses] = useState([]);
  
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentMonthStr = currentMonth < 10 ? `0${currentMonth}` : `${currentMonth}`;
  const [currentMonthState, setCurrentMonthState] = useState(`${currentYear}-${currentMonthStr}`);
  
  const [monthlyData, setMonthlyData] = useState({});

  const [newRecordType, setNewRecordType] = useState("Gelir");
  const [newRecordDesc, setNewRecordDesc] = useState("");
  const [newRecordAmount, setNewRecordAmount] = useState("");
  const [newRecordDate, setNewRecordDate] = useState("");
  const [selectedExpenseId, setSelectedExpenseId] = useState("");
  const [editScope, setEditScope] = useState("month");

  const [editDesc, setEditDesc] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editPaid, setEditPaid] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  // MASTER verileri yükle
  useEffect(() => {
    const loadMasterData = async () => {
      if (user) {
        try {
          const masterDocRef = doc(db, 'users', user.uid, 'settings', 'fixedExpenses');
          const docSnap = await getDoc(masterDocRef);
          
          if (docSnap.exists()) {
            setMasterFixedExpenses(docSnap.data().list || []);
          }
        } catch (error) {
          console.error('Master veri yükleme hatası:', error);
        }
      }
    };
    loadMasterData();
  }, [user]);

  // Ay değiştiğinde veya master değiştiğinde aylık verileri yükle
  useEffect(() => {
    const loadOrCreateMonthlyData = async () => {
      if (user && currentMonthState) {
        try {
          const monthlyDocRef = doc(db, 'users', user.uid, 'months', currentMonthState);
          const docSnap = await getDoc(monthlyDocRef);
          
          if (docSnap.exists()) {
            setMonthlyData(prev => ({
              ...prev,
              [currentMonthState]: docSnap.data()
            }));
          } else {
            // Yeni ay: master'dan kopyala
            const newMonthlyData = {
              bankTransactions: [],
              fixedExpenses: masterFixedExpenses.map(e => ({
                masterId: e.id,
                name: e.name,
                amount: e.amount,
                paid: false,
                paidAmount: 0,
                date: null
              })),
              extraExpenses: []
            };
            
            setMonthlyData(prev => ({
              ...prev,
              [currentMonthState]: newMonthlyData
            }));
            await setDoc(monthlyDocRef, newMonthlyData);
          }
        } catch (error) {
          console.error('Aylık veri yükleme hatası:', error);
        }
      }
    };
    
    loadOrCreateMonthlyData();
  }, [user, currentMonthState, masterFixedExpenses]);

  const currentData = monthlyData[currentMonthState] || {
    bankTransactions: [],
    fixedExpenses: [],
    extraExpenses: []
  };

  const totalIncome = currentData.bankTransactions.filter(t => t.income).reduce((sum, t) => sum + t.income, 0);
  const totalExpense = currentData.bankTransactions.filter(t => t.expense).reduce((sum, t) => sum + t.expense, 0);
  const balance = totalIncome - totalExpense;
  
  const totalFixedRemaining = currentData.fixedExpenses.filter(e => !e.paid).reduce((sum, e) => sum + (e.amount - e.paidAmount), 0);
  const totalFixedExpenses = currentData.fixedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalExtraRemaining = currentData.extraExpenses.filter(e => !e.paid).reduce((sum, e) => sum + e.amount, 0);
  const totalExtraExpenses = currentData.extraExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRemaining = totalFixedRemaining + totalExtraRemaining;
  const totalExpensesAll = totalExpense + totalRemaining;

  const signIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Giriş hatası:', error);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Çıkış hatası:', error);
    }
  };

  const saveToFirestore = async (data) => {
    if (user) {
      try {
        const monthlyDocRef = doc(db, 'users', user.uid, 'months', currentMonthState);
        await setDoc(monthlyDocRef, data);
      } catch (error) {
        console.error('Firestore kayıt hatası:', error);
      }
    }
  };

  const saveMasterToFirestore = async (masterList) => {
    if (user) {
      try {
        const masterDocRef = doc(db, 'users', user.uid, 'settings', 'fixedExpenses');
        await setDoc(masterDocRef, { list: masterList });
      } catch (error) {
        console.error('Master Firestore kayıt hatası:', error);
      }
    }
  };

  const addNewRecord = async () => {
    const amount = newRecordAmount ? parseFloat(newRecordAmount) : 0;
    const date = newRecordDate || new Date().toISOString().split('T')[0];
    const desc = newRecordDesc || (newRecordType === "Gelir" ? "Yeni Gelir" : newRecordType === "Banka Ödeme" ? "Yeni Ödeme" : newRecordType === "Sabit Gider" ? "Yeni Sabit Gider" : "Yeni Extra");

    const newData = { ...(monthlyData[currentMonthState] || { bankTransactions: [], fixedExpenses: [], extraExpenses: [] }) };

    if (newRecordType === "Gelir") {
      newData.bankTransactions = [...newData.bankTransactions, { 
        id: newData.bankTransactions.length + 1, 
        date, 
        description: desc, 
        income: amount || 0, 
        expense: null 
      }];
    } else if (newRecordType === "Banka Ödeme") {
      newData.bankTransactions = [...newData.bankTransactions, { 
        id: newData.bankTransactions.length + 1, 
        date, 
        description: desc, 
        income: null, 
        expense: amount || 0 
      }];
      
      if (selectedExpenseId) {
        if (selectedExpenseId.startsWith('fixed-')) {
          const expenseId = parseInt(selectedExpenseId.replace('fixed-', ''));
          newData.fixedExpenses = newData.fixedExpenses.map(e => 
            e.masterId === expenseId ? { ...e, paid: true, paidAmount: amount, date: date } : e
          );
        } else if (selectedExpenseId.startsWith('extra-')) {
          const expenseId = parseInt(selectedExpenseId.replace('extra-', ''));
          newData.extraExpenses = newData.extraExpenses.map(e => 
            e.id === expenseId ? { ...e, paid: true, date: date } : e
          );
        } else if (selectedExpenseId === 'new-extra') {
          newData.extraExpenses = [...newData.extraExpenses, { 
            id: newData.extraExpenses.length + 1, 
            date, 
            name: desc, 
            amount: amount || 0, 
            paid: true 
          }];
        }
      }
    } else if (newRecordType === "Sabit Gider") {
      const newMasterId = masterFixedExpenses.length + 1;
      const newMasterItem = {
        id: newMasterId,
        name: desc,
        amount: amount || 0
      };
      
      const updatedMaster = [...masterFixedExpenses, newMasterItem];
      setMasterFixedExpenses(updatedMaster);
      await saveMasterToFirestore(updatedMaster);
      
      newData.fixedExpenses = [...newData.fixedExpenses, { 
        masterId: newMasterId,
        name: desc, 
        amount: amount || 0, 
        paid: false,
        paidAmount: 0,
        date: null
      }];
    } else if (newRecordType === "Extra Gider") {
      newData.extraExpenses = [...newData.extraExpenses, { 
        id: newData.extraExpenses.length + 1, 
        date, 
        name: desc, 
        amount: amount || 0, 
        paid: false 
      }];
    }

    setMonthlyData({ ...monthlyData, [currentMonthState]: newData });
    await saveToFirestore(newData);
    
    setShowNewRecordModal(false);
    setNewRecordDesc("");
    setNewRecordAmount("");
    setNewRecordDate("");
    setSelectedExpenseId("");
    setActiveTable("");
  };

  const openNewRecordModal = (table) => {
    setActiveTable(table);
    if (table === "fixed") {
      setNewRecordType("Sabit Gider");
    } else if (table === "extra") {
      setNewRecordType("Extra Gider");
    } else {
      setNewRecordType("Gelir");
    }
    setShowNewRecordModal(true);
  };

  const openEditModal = (type, item) => {
    setEditingType(type);
    setEditingItem(item);
    setEditScope("month");
    
    if (type === 'bank') {
      setEditDesc(item.description);
      setEditAmount(item.income || item.expense || '');
      setEditDate(item.date);
    } else if (type === 'fixed') {
      setEditDesc(item.name);
      setEditAmount(item.amount);
      setEditDate(item.date || '');
      setEditPaid(item.paid);
    } else if (type === 'extra') {
      setEditDesc(item.name);
      setEditAmount(item.amount);
      setEditDate(item.date);
      setEditPaid(item.paid);
    }
    
    setShowEditModal(true);
  };

  const saveEdit = async () => {
    if (!editingItem || !editingType) return;

    if (editingType === 'fixed' && editScope === 'all') {
      const updatedMaster = masterFixedExpenses.map(e =>
        e.id === editingItem.masterId ? {
          ...e,
          name: editDesc || e.name,
          amount: editAmount ? parseFloat(editAmount) : e.amount
        } : e
      );
      setMasterFixedExpenses(updatedMaster);
      await saveMasterToFirestore(updatedMaster);
    }

    const newData = { ...monthlyData[currentMonthState] };

    if (editingType === 'bank') {
      newData.bankTransactions = newData.bankTransactions.map(t => 
        t.id === editingItem.id ? {
          ...t,
          description: editDesc || t.description,
          date: editDate || t.date,
          income: t.income ? (editAmount ? parseFloat(editAmount) : t.income) : null,
          expense: t.expense ? (editAmount ? parseFloat(editAmount) : t.expense) : null
        } : t
      );
    } else if (editingType === 'fixed') {
      newData.fixedExpenses = newData.fixedExpenses.map(e =>
        e.masterId === editingItem.masterId ? {
          ...e,
          name: editDesc || e.name,
          amount: editAmount ? parseFloat(editAmount) : e.amount,
          date: editDate || e.date,
          paid: editPaid,
          paidAmount: editPaid ? (editAmount ? parseFloat(editAmount) : e.amount) : e.paidAmount
        } : e
      );
    } else if (editingType === 'extra') {
      newData.extraExpenses = newData.extraExpenses.map(e =>
        e.id === editingItem.id ? {
          ...e,
          name: editDesc || e.name,
          amount: editAmount ? parseFloat(editAmount) : e.amount,
          date: editDate || e.date,
          paid: editPaid
        } : e
      );
    }

    setMonthlyData({ ...monthlyData, [currentMonthState]: newData });
    await saveToFirestore(newData);
    
    setShowEditModal(false);
    setEditingItem(null);
  };

  const deleteItem = async (type, id) => {
    try {
      if (type === 'fixed') {
        // MASTER'dan sil
        const updatedMaster = masterFixedExpenses.filter(e => e.id !== id);
        setMasterFixedExpenses(updatedMaster);
        await saveMasterToFirestore(updatedMaster);
        
        // MEVCUT AY'dan sil
        const newData = { ...monthlyData[currentMonthState] };
        newData.fixedExpenses = newData.fixedExpenses.filter(e => e.masterId !== id && e.id !== id);
        
        setMonthlyData({ ...monthlyData, [currentMonthState]: newData });
        await saveToFirestore(newData);
        
        console.log('Sabit gider silindi, ID:', id);
      } else {
        const newData = { ...monthlyData[currentMonthState] };
        
        if (type === 'bank') {
          newData.bankTransactions = newData.bankTransactions.filter(t => t.id !== id);
        } else if (type === 'extra') {
          newData.extraExpenses = newData.extraExpenses.filter(e => e.id !== id);
        }

        setMonthlyData({ ...monthlyData, [currentMonthState]: newData });
        await saveToFirestore(newData);
      }
    } catch (error) {
      console.error('Silme hatası:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });
  };

  const formattedBankTransactions = currentData.bankTransactions.map(t => ({ ...t, displayDate: formatDate(t.date) }));
  const formattedFixedExpenses = currentData.fixedExpenses.map(e => ({ ...e, displayDate: formatDate(e.date) }));
  const formattedExtraExpenses = currentData.extraExpenses.map(e => ({ ...e, displayDate: formatDate(e.date) }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        currentMonth={currentMonthState} 
        setCurrentMonth={setCurrentMonthState} 
        onNewClick={() => openNewRecordModal("header")}
        user={user}
        onSignIn={signIn}
        onSignOut={signOutUser}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-4 border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Euro className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Banka Bakiyesi</p>
                <p className="text-lg font-bold text-gray-800">€{balance.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-red-100">
            <div className="flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <CreditCard className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Banka Ödeme</p>
                <p className="text-lg font-bold text-gray-800">€{totalExpense.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-green-100">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Banknote className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Gelir</p>
                <p className="text-lg font-bold text-gray-800">€{totalIncome.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-orange-100">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Receipt className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Toplam Gider</p>
                <p className="text-lg font-bold text-gray-800">€{totalExpensesAll.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-4 border border-purple-100">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Receipt className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Kalan Ödeme</p>
                <p className="text-lg font-bold text-gray-800">€{totalRemaining.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <BankTable 
            transactions={formattedBankTransactions} 
            onNewClick={() => openNewRecordModal("bank")} 
            onEdit={openEditModal} 
            onDelete={deleteItem}
            currentBalance={balance} 
          />
          <FixedExpenses 
            expenses={formattedFixedExpenses} 
            onNewClick={() => openNewRecordModal("fixed")} 
            onEdit={openEditModal} 
            onDelete={deleteItem}
            totalRemaining={totalFixedRemaining}
            totalAmount={totalFixedExpenses}
          />
          <ExtraExpenses 
            expenses={formattedExtraExpenses} 
            onNewClick={() => openNewRecordModal("extra")} 
            onEdit={openEditModal} 
            onDelete={deleteItem}
            totalRemaining={totalExtraRemaining}
            totalAmount={totalExtraExpenses}
          />
        </div>
      </div>

      <NewRecordModal
        isOpen={showNewRecordModal}
        onClose={() => {
          setShowNewRecordModal(false);
          setNewRecordDesc("");
          setNewRecordAmount("");
          setNewRecordDate("");
          setSelectedExpenseId("");
          setActiveTable("");
        }}
        newRecordType={newRecordType}
        setNewRecordType={setNewRecordType}
        newRecordDesc={newRecordDesc}
        setNewRecordDesc={setNewRecordDesc}
        newRecordAmount={newRecordAmount}
        setNewRecordAmount={setNewRecordAmount}
        newRecordDate={newRecordDate}
        setNewRecordDate={newRecordDate}
        selectedExpenseId={selectedExpenseId}
        setSelectedExpenseId={setSelectedExpenseId}
        fixedExpenses={currentData.fixedExpenses}
        extraExpenses={currentData.extraExpenses}
        onSave={addNewRecord}
        activeTable={activeTable}
      />

      <EditModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingItem(null);
        }}
        editingType={editingType}
        editDesc={editDesc}
        setEditDesc={setEditDesc}
        editAmount={editAmount}
        setEditAmount={setEditAmount}
        editDate={editDate}
        setEditDate={setEditDate}
        editPaid={editPaid}
        setEditPaid={setEditPaid}
        onSave={saveEdit}
        editScope={editScope}
        setEditScope={setEditScope}
      />
    </div>
  );
}