import React from 'react';
import { PlusCircle } from 'lucide-react'; // Example icon, adjust as needed

function AddExpensePage({
  isMobileView,
  date, setDate,
  value, setValue,
  method, setMethod,
  category, setCategory,
  description, setDescription,
  isInstallment, setIsInstallment,
  numberOfInstallments, setNumberOfInstallments,
  paymentMethods,
  expenseCategories,
  handleSubmitExpense,
  isEditing,
  loading,
  setIsEditing,
  setCurrentExpense,
}) {
  const installmentOptions = Array.from({ length: 6 }, (_, i) => i + 1);

  const handleCancelEdit = () => {
    setIsEditing(false);
    setCurrentExpense(null);
    setDate('');
    setValue('');
    setMethod('');
    setCategory('');
    setDescription('');
    setIsInstallment(false);
    setNumberOfInstallments(1);
  };

  return (
    <section className={`bg-neutral-800 rounded-xl shadow-2xl max-w-lg mx-auto ${isMobileView ? 'p-3' : 'p-6'}`}>
      <h2 className={`${isMobileView ? 'text-lg' : 'text-3xl'} font-semibold mb-3 text-gray-100`}>
        {isEditing ? 'Edit Expense' : 'Add New Expense'}
      </h2>
      <form onSubmit={handleSubmitExpense} className="space-y-3">
        <div>
          <label htmlFor="date" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Date</label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
            required
          />
        </div>
        <div>
          <label htmlFor="value" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Value</label>
          <input
            type="number"
            id="value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 remove-arrow text-sm"
            placeholder="e.g., 25.50"
            step="0.01"
            required
          />
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="isInstallment"
            checked={isInstallment}
            onChange={(e) => setIsInstallment(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-500 rounded border-gray-600 focus:ring-blue-500 bg-gray-700"
          />
          <label htmlFor="isInstallment" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300`}>Paid in Installments?</label>
        </div>
        {isInstallment && (
          <div>
            <label htmlFor="numInstallments" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Number of Installments</label>
            <select
              id="numInstallments"
              value={numberOfInstallments}
              onChange={(e) => setNumberOfInstallments(parseInt(e.target.value, 10))}
              className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white text-sm"
              required={isInstallment}
            >
              {installmentOptions.map(num => (
                <option key={num} value={num}>{num}x</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="method" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Method</label>
          <select
            id="method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white text-sm"
            required
          >
            <option value="" disabled>Select a method</option>
            {paymentMethods.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white text-sm"
            required
          >
            <option value="" disabled>Select a category</option>
            {expenseCategories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="description" className={`${isMobileView ? 'text-xs' : 'text-sm'} font-medium text-gray-300 mb-1`}>Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 resize-y text-sm"
            placeholder="e.g., Groceries at SuperMart"
            required
          ></textarea>
        </div>
        {/* --- THIS IS THE FIX --- */}
        <button
          type="submit"
          className="w-full py-2.5 px-5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-indigo-700 transition duration-300 ease-in-out transform hover:scale-105 text-base"
          disabled={loading}
        >
          {loading ? 'Processing...' : (isEditing ? 'Update Expense' : 'Add Expense')}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={handleCancelEdit}
            className="w-full py-2.5 px-5 bg-gray-600 text-white font-semibold rounded-lg shadow-lg hover:bg-gray-700 transition duration-300 ease-in-out transform hover:scale-105 mt-2"
            disabled={loading}
          >
            Cancel Edit
          </button>
        )}
      </form>
    </section>
  );
}

export default AddExpensePage;
