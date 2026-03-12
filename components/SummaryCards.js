import { Banknote, Receipt, Euro, CreditCard } from 'lucide-react';

export default function SummaryCards({ 
  totalIncome, 
  totalExpensesAll, 
  balance, 
  totalExpense, 
  totalRemaining 
}) {
  const cards = [
    { 
      title: "Banka Bakiyesi", 
      value: balance, 
      bgColor: "bg-blue-100", 
      icon: Euro, 
      iconColor: "text-blue-600",
      borderColor: "border-blue-100"
    },
    { 
      title: "Banka Ödeme", 
      value: totalExpense, 
      bgColor: "bg-red-100", 
      icon: CreditCard, 
      iconColor: "text-red-600",
      borderColor: "border-red-100"
    },
    { 
      title: "Gelir", 
      value: totalIncome, 
      bgColor: "bg-green-100", 
      icon: Banknote, 
      iconColor: "text-green-600",
      borderColor: "border-green-100"
    },
    { 
      title: "Toplam Gider", 
      value: totalExpensesAll, 
      bgColor: "bg-orange-100", 
      icon: Receipt, 
      iconColor: "text-orange-600",
      borderColor: "border-orange-100"
    },
    { 
      title: "Kalan Ödeme", 
      value: totalRemaining, 
      bgColor: "bg-purple-100", 
      icon: Receipt, 
      iconColor: "text-purple-600",
      borderColor: "border-purple-100"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className={`bg-white rounded-xl shadow-sm p-4 border ${card.borderColor}`}>
            <div className="flex items-center gap-3">
              <div className={`${card.bgColor} p-2 rounded-lg`}>
                <Icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500">{card.title}</p>
                <p className="text-lg font-bold text-gray-800">€{card.value.toFixed(2)}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}