import React, { useState, useEffect } from 'react';

function MarkAsPaidModal({ isOpen, onClose, onConfirm, recurringItem, paymentMethods, expenseCategories }) {
  const [paidValue, setPaidValue] = useState(recurringItem?.value || '');
  const [paidDate, setPaidDate] = useState(new Date().toISOString().substring(0, 10)); // Default to today
  const [paidMethod, setPaidMethod] = useState('');

  useEffect(() => {
    if (recurringItem) {
      setPaidValue(recurringItem.value || '');
      setPaidMethod(''); // Reset method on new item
    }
  }, [recurringItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!paidValue || !paidDate || !paidMethod) {
      alert('Please fill all fields.'); // Using alert for simplicity in modal context
      return;
    }
    onConfirm(recurringItem, paidValue, paidDate, paidMethod);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-800 p-6 rounded-xl shadow-2xl w-full max-w-md text-gray-100">
        <h3 className="text-2xl font-semibold mb-4 text-gray-100">Mark as Paid: {recurringItem?.description}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="paidDate" className="block text-sm font-medium text-gray-300 mb-1">Payment Date</label>
            <input
              type="date"
              id="paidDate"
              value={paidDate}
              onChange={(e) => setPaidDate(e.target.value)}
              className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="paidValue" className="block text-sm font-medium text-gray-300 mb-1">Actual Paid Value (R$)</label>
            <input
              type="number"
              id="paidValue"
              value={paidValue}
              onChange={(e) => setPaidValue(e.target.value)}
              className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white text-sm remove-arrow"
              step="0.01"
              required
            />
          </div>
          <div>
            <label htmlFor="paidMethod" className="block text-sm font-medium text-gray-300 mb-1">Payment Method</label>
            <select
              id="paidMethod"
              value={paidMethod}
              onChange={(e) => setPaidMethod(e.target.value)}
              className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white text-sm"
              required
            >
              <option value="" disabled>Select a method</option>
              {paymentMethods.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Confirm Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MarkAsPaidModal;
