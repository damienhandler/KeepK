import React from 'react';
// Corrected import path based on the error message
import CircleButton from './UI/Buttons/CircleButton';

// --- Custom Icons ---
const EditIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" />
    <path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" />
    <path d="M16 5l3 3" />
  </svg>
);

const TrashIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
    <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
    <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
  </svg>
);


function YourExpensesPage({
  isMobileView,
  expenses,
  loading,
  handleEditExpense,
  handleDeleteItem,
  sortBy,
  filterByCategory,
  filterByMonth,
  formatDate,
  totalExpenses,
  handleDragStart,
  handleDragMove,
  handleDragEnd,
}) {
  const getFilteredAndSortedExpenses = () => {
    let filtered = Array.isArray(expenses) ? [...expenses] : [];

    if (filterByCategory) {
      filtered = filtered.filter(expense => expense.category === filterByCategory);
    }
    if (filterByMonth) {
      filtered = filtered.filter(expense => expense.date && expense.date.startsWith(filterByMonth));
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc': return b.date.localeCompare(a.date);
        case 'date-asc': return a.date.localeCompare(b.date);
        case 'value-desc': return parseFloat(b.value) - parseFloat(a.value);
        case 'value-asc': return parseFloat(a.value) - parseFloat(b.value);
        default: return 0;
      }
    });
    return filtered;
  };

  const displayedExpenses = getFilteredAndSortedExpenses();

  return (
    <section className={`bg-neutral-800 rounded-xl shadow-2xl p-6`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-3xl font-semibold text-gray-100">Your Expenses</h2>
        <h3 className="text-xl font-medium text-gray-300">Total: <span className="font-bold text-white">R$ {totalExpenses.toFixed(2)}</span></h3>
      </div>

      {/* Expenses List */}
      <div className="space-y-3">
        {displayedExpenses.length === 0 && !loading && (
          <p className="text-gray-400 text-center py-4">No expenses match your criteria.</p>
        )}
        {displayedExpenses.map((expense) => (
          <div
            key={expense.id}
            className="bg-neutral-700 rounded-lg shadow-md flex items-center transition duration-200 hover:bg-neutral-600 relative overflow-hidden p-3 space-x-4"
            onTouchStart={(e) => handleDragStart(e, expense)}
            onTouchMove={handleDragMove}
            onTouchEnd={(e) => handleDragEnd(e, false)}
            onMouseDown={(e) => handleDragStart(e, expense)}
            onMouseMove={handleDragMove}
            onMouseUp={(e) => handleDragEnd(e, false)}
            onMouseLeave={(e) => handleDragEnd(e, false)}
          >
            <CircleButton categoryName={expense.category} size="h-12 w-12" />
            
            <div className="relative z-10 flex-grow">
              <p className="font-semibold text-white">{expense.description}</p>
              <p className="text-sm text-gray-300">
                <span className="font-medium">{expense.category}</span> - R$ {parseFloat(expense.value).toFixed(2)} ({expense.method})
              </p>
              <p className="text-xs text-gray-400">Date: {formatDate(expense.date)}</p>
            </div>
            <div className="flex space-x-2 z-10">
              <button onClick={() => handleEditExpense(expense)} className="p-2 rounded-full hover:bg-neutral-800 transition" title="Edit">
                <EditIcon className="h-5 w-5 text-blue-300" />
              </button>
              <button onClick={() => handleDeleteItem(expense.id, 'expenses')} className="p-2 rounded-full hover:bg-neutral-800 transition" title="Delete">
                <TrashIcon className="h-5 w-5 text-red-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default YourExpensesPage;
