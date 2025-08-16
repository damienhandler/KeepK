import React from 'react';
import { Trash2, Edit } from 'lucide-react';

// This component handles the UI for adding, editing, and displaying recurring expenses.
function RecurringExpensesPage({
  isMobileView,
  recurringExpenses,
  loading,
  recType, setRecType,
  recDescription, setRecDescription,
  recValue, setRecValue,
  recCategory, setRecCategory,
  recStatus, setRecStatus,
  recurringTypes,
  expenseCategories,
  recurringStatuses,
  handleSubmitRecurring, // Corrected prop name
  isRecurringEditing,
  setIsRecurringEditing,
  setCurrentRecurringExpense,
  handleEditRecurringExpense,
  handleDeleteItem,
  totalProjected,
  totalPaid,
  totalEarned,
  handleDragStart,
  handleDragMove,
  handleDragEnd,
}) {

  const handleCancelEdit = () => {
    setIsRecurringEditing(false);
    setCurrentRecurringExpense(null);
    setRecType('');
    setRecDescription('');
    setRecValue('');
    setRecCategory('');
    setRecStatus('Projected');
  };

  return (
    <section className={`bg-neutral-800 rounded-xl shadow-2xl max-w-lg mx-auto ${isMobileView ? 'p-3' : 'p-6'}`}>
      <h2 className={`${isMobileView ? 'text-lg' : 'text-3xl'} font-semibold mb-4 text-gray-100 text-center`}>Recurring Items</h2>
      
      <div className="bg-neutral-700 p-4 rounded-lg mb-6">
        {/* --- THIS IS THE FIX --- */}
        <form onSubmit={handleSubmitRecurring} className="space-y-4">
          <div>
            <label htmlFor="recDescription" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <input type="text" id="recDescription" value={recDescription} onChange={(e) => setRecDescription(e.target.value)} className="w-full p-2 rounded-lg bg-neutral-800 border border-neutral-600 text-white focus:ring-2 focus:ring-indigo-500 transition" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
              <div>
                  <label htmlFor="recValue" className="block text-sm font-medium text-gray-300 mb-1">Value</label>
                  <input type="number" id="recValue" value={recValue} onChange={(e) => setRecValue(e.target.value)} className="w-full p-2 rounded-lg bg-neutral-800 border border-neutral-600 text-white focus:ring-2 focus:ring-indigo-500 transition" step="0.01" required />
              </div>
              <div>
                  <label htmlFor="recType" className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                  <select id="recType" value={recType} onChange={(e) => setRecType(e.target.value)} className="w-full p-2 rounded-lg bg-neutral-800 border border-neutral-600 text-white focus:ring-2 focus:ring-indigo-500 transition" required>
                      <option value="" disabled>Select Type</option>
                      {recurringTypes.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
              </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
              <div>
                  <label htmlFor="recCategory" className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                  <select id="recCategory" value={recCategory} onChange={(e) => setRecCategory(e.target.value)} className="w-full p-2 rounded-lg bg-neutral-800 border border-neutral-600 text-white focus:ring-2 focus:ring-indigo-500 transition" required>
                      <option value="" disabled>Select Category</option>
                      {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
              </div>
              <div>
                  <label htmlFor="recStatus" className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                  <select id="recStatus" value={recStatus} onChange={(e) => setRecStatus(e.target.value)} className="w-full p-2 rounded-lg bg-neutral-800 border border-neutral-600 text-white focus:ring-2 focus:ring-indigo-500 transition" required>
                      {recurringStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                  </select>
              </div>
          </div>
          <button type="submit" className="w-full py-2.5 px-5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-transform transform hover:scale-105" disabled={loading}>
            {loading ? 'Processing...' : (isRecurringEditing ? 'Update Item' : 'Add Item')}
          </button>
          {isRecurringEditing && (
            <button type="button" onClick={handleCancelEdit} className="w-full py-2.5 px-5 bg-neutral-600 text-white font-semibold rounded-lg hover:bg-neutral-500 transition mt-2">
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center mb-6 bg-neutral-700 p-3 rounded-lg">
        <div>
            <p className="text-sm text-gray-400">Projected</p>
            <p className="font-bold text-yellow-400 text-lg">R$ {totalProjected.toFixed(2)}</p>
        </div>
        <div>
            <p className="text-sm text-gray-400">Paid</p>
            <p className="font-bold text-green-400 text-lg">R$ {totalPaid.toFixed(2)}</p>
        </div>
        <div>
            <p className="text-sm text-gray-400">Earned</p>
            <p className="font-bold text-blue-400 text-lg">R$ {totalEarned.toFixed(2)}</p>
        </div>
      </div>

      <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
        {recurringExpenses.map((recExpense) => (
          <div
            key={recExpense.id} // Use the Firestore document ID as the key
            className="bg-neutral-700 rounded-lg shadow-md flex items-center transition hover:bg-neutral-600 relative overflow-hidden p-3"
            onTouchStart={(e) => handleDragStart(e, recExpense)}
            onTouchMove={handleDragMove}
            onTouchEnd={(e) => handleDragEnd(e, true)}
            onMouseDown={(e) => handleDragStart(e, recExpense)}
            onMouseMove={handleDragMove}
            onMouseUp={(e) => handleDragEnd(e, true)}
            onMouseLeave={(e) => handleDragEnd(e, true)}
          >
            <div className="flex-grow">
              <p className="font-semibold text-white">{recExpense.description}</p>
              <p className="text-sm text-gray-300">{recExpense.category} - <span className="font-bold">R$ {parseFloat(recExpense.value).toFixed(2)}</span></p>
              <p className="text-xs text-gray-400 mt-1">Status: <span className="font-semibold">{recExpense.status}</span></p>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={() => handleEditRecurringExpense(recExpense)} className="p-2 rounded-full hover:bg-neutral-800 text-blue-400 transition" title="Edit">
                <Edit size={18} />
              </button>
              <button onClick={() => handleDeleteItem(recExpense.id, 'recurring')} className="p-2 rounded-full hover:bg-neutral-800 text-red-400 transition" title="Delete">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecurringExpensesPage;
