import React, { useState, useEffect, useRef } from 'react';
// We import the initialized db and auth from our new firebase.js file.
import { db, auth } from './firebase.js'; 

// We now use the full CDN URLs for Firebase functions to resolve the import error.
import { signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, writeBatch, serverTimestamp, query, where, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// Importing icons from lucide-react
import { Tag, DollarSign, RefreshCw, Barcode, Home as HomeIcon, Book, Heart, PawPrint, Gamepad2, Sun, Briefcase, MoreHorizontal, Trash2, CarFront, Wrench } from 'lucide-react';

// Import child components
import { DesktopNav, MobileNav } from './components/Navigation';
import AddExpensePage from './components/AddExpensePage';
import YourExpensesPage from './components/YourExpensesPage';
import RecurringExpensesPage from './components/RecurringExpensesPage';
import MarkAsPaidModal from './components/MarkAsPaidModal';
import { formatDate } from './utils/formatDate';
import BubbleControls from './components/BubbleControls';

function App() {
  const [userId, setUserId] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  const [currentPage, setCurrentPage] = useState('Your Expenses');
  const [isMobileView, setIsMobileView] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [expenses, setExpenses] = useState(() => {
    const savedExpenses = localStorage.getItem('localExpenses');
    return savedExpenses ? JSON.parse(savedExpenses) : [];
  });

  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [currentExpense, setCurrentExpense] = useState(null);
  const [isRecurringEditing, setIsRecurringEditing] = useState(false);
  const [currentRecurringExpense, setCurrentRecurringExpense] = useState(null);
  
  // Form states and constants (unchanged)
  const [date, setDate] = useState('');
  const [value, setValue] = useState('');
  const [method, setMethod] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isInstallment, setIsInstallment] = useState(false);
  const [numberOfInstallments, setNumberOfInstallments] = useState(1);
  const [recType, setRecType] = useState('');
  const [recDescription, setRecDescription] = useState('');
  const [recValue, setRecValue] = useState('');
  const [recCategory, setRecCategory] = useState('');
  const [recStatus, setRecStatus] = useState('Projected');
  const [isMarkAsPaidModalOpen, setIsMarkAsPaidModalOpen] = useState(false);
  const [itemToPay, setItemToPay] = useState(null);
  const paymentMethods = ["Cash", "Itaú Debit", "Itaú Credit", "PicPay Debit", "PicPay Credit", "MPago Credit", "EVA Credit"];
  const expenseCategories = ["Salary", "Benefits", "Housing", "Debt", "Food", "Health", "Education", "Pets", "Gaming", "Leisure", "Work", "Transfer", "Other", "Utilities", "Transport"];
  const recurringTypes = ["Earnings", "Expenses"];
  const recurringStatuses = ["Projected", "Paid", "Earned"];
  const [sortBy, setSortBy] = useState('date-desc');
  const [filterByCategory, setFilterByCategory] = useState('');
  const [filterByMonth, setFilterByMonth] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const categoryIcons = {'Food': Tag, 'Housing': HomeIcon, 'Transport': CarFront, 'Health': Heart, 'Education': Book, 'Pets': PawPrint, 'Gaming': Gamepad2, 'Leisure': Sun, 'Work': Briefcase, 'Debt': DollarSign, 'Salary': DollarSign, 'Benefits': DollarSign, 'Transfer': RefreshCw, 'Utilities': Wrench, 'Other': Tag};

  // --- Authentication Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        signInAnonymously(auth).catch(err => console.error("Anonymous sign-in failed:", err));
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('localExpenses', JSON.stringify(expenses));
  }, [expenses]);

  // --- "Smart" Manual Sync Function ---
  const syncWithFirestore = async (isInitialSync = false) => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const now = serverTimestamp();
      
      const batch = writeBatch(db);
      const localOnlyExpenses = expenses.filter(exp => exp.id.startsWith('local_'));
      localOnlyExpenses.forEach(exp => {
        const { id, ...data } = exp;
        const newDocRef = doc(collection(db, `users/${userId}/expenses`));
        batch.set(newDocRef, { ...data, modifiedAt: now });
      });
      await batch.commit();

      const expensesColRef = collection(db, `users/${userId}/expenses`);
      let expensesQuery;
      if (isInitialSync || !lastSync) {
        expensesQuery = expensesColRef;
      } else {
        expensesQuery = query(expensesColRef, where("modifiedAt", ">", lastSync));
      }
      
      const expensesSnapshot = await getDocs(expensesQuery);
      const newExpensesData = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setExpenses(prevExpenses => {
        const updatedExpenses = [...prevExpenses.filter(exp => !exp.id.startsWith('local_'))];
        newExpensesData.forEach(newExp => {
            const index = updatedExpenses.findIndex(exp => exp.id === newExp.id);
            if (index !== -1) {
                updatedExpenses[index] = newExp;
            } else {
                updatedExpenses.push(newExp);
            }
        });
        return updatedExpenses;
      });

      const recurringColRef = collection(db, `users/${userId}/recurring`);
      const recurringSnapshot = await getDocs(recurringColRef);
      const recurringData = recurringSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecurringExpenses(recurringData);

      setLastSync(Timestamp.now());

    } catch (err) {
      console.error("Error syncing with Firestore:", err);
      setError("Failed to sync data. Check Firestore rules and network.");
    } finally {
      setLoading(false);
    }
  };

  // --- Initial Data Fetch ---
  useEffect(() => {
    if (userId) {
      syncWithFirestore(true);
    }
  }, [userId]);

  // --- Local-Only Data Manipulation Functions ---
  const handleSubmitExpense = (e) => {
    e.preventDefault();
    const parsedValue = parseFloat(value);
    if (isNaN(parsedValue) || parsedValue <= 0 || !date || !category || !description.trim()) {
      setError("Please fill out all fields with valid data.");
      return;
    }
    setError(null);

    const newExpense = {
      id: `local_${Date.now()}`,
      date,
      value: parsedValue,
      method,
      category,
      description,
      isInstallment,
      numberOfInstallments: isInstallment ? parseInt(numberOfInstallments, 10) : 1
    };

    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
    setDate(''); setValue(''); setMethod(''); setCategory(''); setDescription('');
  };
  
  const handleSubmitRecurring = async (e) => {
      e.preventDefault();
      if (!userId) return;
      setLoading(true);
      const recurringData = { type: recType, description: recDescription, value: parseFloat(recValue), category: recCategory, status: recStatus, modifiedAt: serverTimestamp() };
      try {
          if (isRecurringEditing) {
              await updateDoc(doc(db, `users/${userId}/recurring`, currentRecurringExpense.id), recurringData);
          } else {
              await addDoc(collection(db, `users/${userId}/recurring`), recurringData);
          }
          await syncWithFirestore();
      } catch (err) {
          setError("Failed to save recurring item.");
      } finally {
          setLoading(false);
      }
  };

  const handleDeleteItem = async (itemId, collectionName) => {
    if (!userId || !window.confirm("Are you sure?")) return;
    
    if (itemId.startsWith('local_')) {
        setExpenses(prev => prev.filter(exp => exp.id !== itemId));
        return;
    }

    setLoading(true);
    try {
      await deleteDoc(doc(db, `users/${userId}/${collectionName}`, itemId));
      await syncWithFirestore();
    } catch (err) {
      setError("Failed to delete item.");
    } finally {
      setLoading(false);
    }
  };

  // --- Temporary Function to Seed Firestore with Test Data ---
  const seedFirestore = async () => {
    if (!userId) {
      setError("Please wait for user to connect before seeding.");
      return;
    }
    const DUMMY_EXPENSES = [
        // June 2025
        { date: '2025-06-05', value: 250.50, method: 'PicPay Credit', category: 'Food', description: 'Weekly Groceries', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-07', value: 80.00, method: 'Cash', category: 'Leisure', description: 'Movie tickets', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-10', value: 120.00, method: 'Itaú Debit', category: 'Transport', description: 'Gasoline', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-12', value: 450.00, method: 'Itaú Credit', category: 'Housing', description: 'New chair for office', isInstallment: true, numberOfInstallments: 3 },
        { date: '2025-06-15', value: 65.70, method: 'PicPay Debit', category: 'Food', description: 'Lunch with friends', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-18', value: 200.00, method: 'MPago Credit', category: 'Health', description: 'Pharmacy', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-20', value: 300.00, method: 'Itaú Debit', category: 'Debt', description: 'Loan payment', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-22', value: 55.00, method: 'Cash', category: 'Leisure', description: 'Bar night', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-25', value: 95.00, method: 'EVA Credit', category: 'Pets', description: 'Pet food and toys', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-28', value: 150.00, method: 'Itaú Credit', category: 'Gaming', description: 'New game release', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-06-30', value: 75.00, method: 'PicPay Credit', category: 'Food', description: 'Pizza delivery', isInstallment: false, numberOfInstallments: 1 },
        // July 2025
        { date: '2025-07-02', value: 280.00, method: 'Itaú Debit', category: 'Food', description: 'Monthly Groceries', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-05', value: 1200.00, method: 'Itaú Credit', category: 'Work', description: 'New monitor', isInstallment: true, numberOfInstallments: 6 },
        { date: '2025-07-08', value: 90.00, method: 'PicPay Debit', category: 'Transport', description: 'Uber rides', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-11', value: 150.00, method: 'Cash', category: 'Health', description: 'Doctor appointment', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-14', value: 45.00, method: 'MPago Credit', category: 'Leisure', description: 'Streaming service subscription', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-17', value: 220.00, method: 'Itaú Credit', category: 'Other', description: 'Gift for friend', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-20', value: 180.00, method: 'EVA Credit', category: 'Education', description: 'Online course', isInstallment: true, numberOfInstallments: 2 },
        { date: '2025-07-23', value: 85.00, method: 'PicPay Credit', category: 'Food', description: 'iFood order', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-26', value: 350.00, method: 'Itaú Debit', category: 'Housing', description: 'Minor repair', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-07-29', value: 60.00, method: 'Cash', category: 'Leisure', description: 'Happy hour', isInstallment: false, numberOfInstallments: 1 },
        // August 2025
        { date: '2025-08-01', value: 310.00, method: 'PicPay Credit', category: 'Food', description: 'Groceries for the month', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-03', value: 70.00, method: 'Itaú Debit', category: 'Transport', description: 'Bus pass', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-06', value: 500.00, method: 'MPago Credit', category: 'Debt', description: 'Credit card bill', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-08', value: 130.00, method: 'Cash', category: 'Leisure', description: 'Concert ticket', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-10', value: 250.00, method: 'Itaú Credit', category: 'Health', description: 'Dentist visit', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-12', value: 95.00, method: 'PicPay Debit', category: 'Food', description: 'Dinner out', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-14', value: 180.00, method: 'EVA Credit', category: 'Pets', description: 'Vet check-up', isInstallment: false, numberOfInstallments: 1 },
        { date: '2025-08-15', value: 220.00, method: 'Itaú Credit', category: 'Gaming', description: 'Gaming chair', isInstallment: true, numberOfInstallments: 4 },
    ];
    const DUMMY_RECURRING = [
        { type: 'Earnings', description: 'Cosmic Corp Salary', value: 3500.00, category: 'Salary', status: 'Earned' },
        { type: 'Earnings', description: 'Galactic Grants', value: 450.00, category: 'Benefits', status: 'Earned' },
        { type: 'Expenses', description: 'NebulaNet Bill', value: 195.00, category: 'Utilities', status: 'Paid' },
        { type: 'Expenses', description: 'AstroPower Bill', value: 280.00, category: 'Utilities', status: 'Projected' },
        { type: 'Expenses', description: 'HydroFlow Bill', value: 75.00, category: 'Utilities', status: 'Paid' },
        { type: 'Expenses', description: 'Starship Maintenance', value: 320.00, category: 'Transport', status: 'Paid' },
        { type: 'Expenses', description: 'Quantum Meds', value: 350.00, category: 'Health', status: 'Projected' },
        { type: 'Expenses', description: 'Synth-Pet Food', value: 160.00, category: 'Pets', status: 'Projected' },
        { type: 'Expenses', description: 'Zero-G Litter', value: 110.00, category: 'Pets', status: 'Projected' },
        { type: 'Expenses', description: 'Galactic Health Plan', value: 45.00, category: 'Health', status: 'Paid' },
        { type: 'Expenses', description: 'Mind-Meld Therapy', value: 150.00, category: 'Health', status: 'Projected' },
        { type: 'Expenses', description: 'AstroTunes Premium', value: 30.00, category: 'Leisure', status: 'Paid' },
        { type: 'Expenses', description: 'VR Gaming Pass', value: 40.00, category: 'Gaming', status: 'Paid' },
        { type: 'Expenses', description: 'Data Crystal Storage', value: 40.00, category: 'Work', status: 'Paid' },
        { type: 'Expenses', description: 'Interstellar Streaming', value: 25.00, category: 'Leisure', status: 'Paid' },
        { type: 'Expenses', description: 'Wormhole Express Pass', value: 40.00, category: 'Leisure', status: 'Paid' },
        { type: 'Expenses', description: 'Synth-Food Delivery', value: 10.00, category: 'Food', status: 'Projected' }
    ];

    setLoading(true);
    setError(null);
    try {
      const batch = writeBatch(db);
      
      const expensesColRef = collection(db, `users/${userId}/expenses`);
      DUMMY_EXPENSES.forEach(expense => {
        const docRef = doc(expensesColRef);
        batch.set(docRef, { ...expense, modifiedAt: serverTimestamp() });
      });

      const recurringColRef = collection(db, `users/${userId}/recurring`);
      DUMMY_RECURRING.forEach(item => {
        const docRef = doc(recurringColRef);
        batch.set(docRef, { ...item, modifiedAt: serverTimestamp() });
      });

      await batch.commit();
      await syncWithFirestore(true);
      alert("Dummy data has been added to Firestore!");
    } catch (err) {
      setError("Failed to seed data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- NEW: Function to Delete All Data ---
  const deleteAllData = async () => {
    if (!userId || !window.confirm("ARE YOU SURE you want to delete ALL data? This cannot be undone.")) return;

    setLoading(true);
    setError(null);
    try {
        const batch = writeBatch(db);

        const expensesColRef = collection(db, `users/${userId}/expenses`);
        const expensesSnapshot = await getDocs(expensesColRef);
        expensesSnapshot.forEach(doc => batch.delete(doc.ref));

        const recurringColRef = collection(db, `users/${userId}/recurring`);
        const recurringSnapshot = await getDocs(recurringColRef);
        recurringSnapshot.forEach(doc => batch.delete(doc.ref));
        
        await batch.commit();

        setExpenses([]);
        setRecurringExpenses([]);
        localStorage.removeItem('localExpenses');
        
        alert("All data has been deleted.");

    } catch (err) {
        setError("Failed to delete all data.");
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  // Other functions remain largely the same
  const handleEditExpense = (expense) => { setIsEditing(true); setCurrentExpense(expense); setDate(expense.date); setValue(expense.value.toString()); setMethod(expense.method); setCategory(expense.category); setDescription(expense.description); setIsInstallment(expense.isInstallment); setNumberOfInstallments(expense.numberOfInstallments); setCurrentPage('Add Expense'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleEditRecurringExpense = (recExpense) => { setIsRecurringEditing(true); setCurrentRecurringExpense(recExpense); setRecType(recExpense.type); setRecDescription(recExpense.description); setRecValue(recExpense.value.toString()); setRecCategory(recExpense.category); setRecStatus(recExpense.status); setCurrentPage('Recurring Expenses'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleMarkAsPaidAndAddToExpenses = async (recExpense, paidValue, paidDate, paidMethod) => { 
      if (!userId) return;
      setLoading(true);
      try {
          const batch = writeBatch(db);
          const recDocRef = doc(db, `users/${userId}/recurring`, recExpense.id);
          batch.update(recDocRef, { status: 'Paid', value: parseFloat(paidValue), modifiedAt: serverTimestamp() });
          const newExpenseRef = doc(collection(db, `users/${userId}/expenses`));
          const newExpensePayload = { date: paidDate, value: parseFloat(paidValue), method: paidMethod, category: recExpense.category, description: `(Recurring) ${recExpense.description}`, isInstallment: false, numberOfInstallments: 1, modifiedAt: serverTimestamp() };
          batch.set(newExpenseRef, newExpensePayload);
          await batch.commit();
          setIsMarkAsPaidModalOpen(false); setItemToPay(null);
          await syncWithFirestore();
      } catch (err) {
          setError("Failed to process payment."); console.error(err);
      } finally {
          setLoading(false);
      }
  };
  const totalExpenses = Array.isArray(expenses) ? expenses.reduce((sum, expense) => sum + parseFloat(expense.value || 0), 0) : 0;
  const totalProjected = Array.isArray(recurringExpenses) ? recurringExpenses.filter(item => item.status === 'Projected').reduce((sum, item) => sum + parseFloat(item.value || 0), 0) : 0;
  const totalPaid = Array.isArray(recurringExpenses) ? recurringExpenses.filter(item => item.status === 'Paid').reduce((sum, item) => sum + parseFloat(item.value || 0), 0) : 0;
  const totalEarned = Array.isArray(recurringExpenses) ? recurringExpenses.filter(item => item.status === 'Earned').reduce((sum, item) => sum + parseFloat(item.value || 0), 0) : 0;
  const dragItem = useRef(null);
  const dragStartX = useRef(0);
  const currentTranslateX = useRef(0);
  const dragThreshold = 50;
  const handleDragStart = (e, item) => { dragItem.current = item; dragStartX.current = e.touches ? e.touches[0].clientX : e.clientX; currentTranslateX.current = 0; e.currentTarget.style.transition = 'none'; };
  const handleDragMove = (e) => { if (!dragItem.current) return; const clientX = e.touches ? e.touches[0].clientX : e.clientX; const dx = clientX - dragStartX.current; currentTranslateX.current = Math.max(0, dx); e.currentTarget.style.transform = `translateX(${currentTranslateX.current}px)`; };
  const handleDragEnd = (e, isRecurring = false) => { if (!dragItem.current) return; e.currentTarget.style.transition = 'transform 0.3s ease-out'; e.currentTarget.style.transform = `translateX(0px)`; if (currentTranslateX.current > dragThreshold && isRecurring && dragItem.current.status === 'Projected' && dragItem.current.type === 'Expenses') { setItemToPay(dragItem.current); setIsMarkAsPaidModalOpen(true); } dragItem.current = null; };

  return (
    <div className="min-h-screen bg-neutral-900 text-gray-100 font-inter">
      {/* --- THIS IS THE FIX: Main layout changed to a grid container --- */}
      <div className="grid grid-cols-[auto_1fr] h-screen">
        {/* --- Column 1: Bubble Controls --- */}
        <div className="p-4">
            <BubbleControls 
                sortBy={sortBy} setSortBy={setSortBy}
                filterByCategory={filterByCategory} setFilterByCategory={setFilterByCategory}
                filterByMonth={filterByMonth} setFilterByMonth={setFilterByMonth}
                uniqueExpenseCategories={Array.isArray(expenses) ? [...new Set(expenses.map(exp => exp.category))].sort() : []}
                uniqueMonths={(() => { if (!Array.isArray(expenses)) return {}; const months = [...new Set(expenses.map(exp => exp.date ? exp.date.substring(0, 7) : ''))].filter(Boolean).sort(); const grouped = {}; months.forEach(monthYear => { const year = monthYear.substring(0, 4); const month = parseInt(monthYear.substring(5, 7), 10); const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'long' }); if (!grouped[year]) grouped[year] = []; grouped[year].push({ value: monthYear, label: monthName }); }); return grouped; })()}
            />
        </div>

        {/* --- Column 2: Main Content (Scrollable) --- */}
        <div className="flex-grow overflow-y-auto">
          <div className="max-w-2xl mx-auto p-4">
            <header className="text-center mb-8 pt-4 flex items-center justify-center">
              <h1 className="text-4xl font-bold text-gray-50 drop-shadow-lg">💰 SpendSmart</h1>
              <button onClick={() => syncWithFirestore(false)} className="ml-4 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white transition-transform transform hover:rotate-180" title="Sync with Cloud">
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              </button>
              <button onClick={seedFirestore} className="ml-2 p-2 rounded-full bg-green-600 hover:bg-green-700 text-white" title="Seed Test Data">
                Seed
              </button>
              <button onClick={deleteAllData} className="ml-2 p-2 rounded-full bg-red-600 hover:bg-red-700 text-white" title="Delete All Data">
                <Trash2 size={20} />
              </button>
            </header>

            {error && <div className="bg-red-600 p-3 rounded-lg mb-4 text-center">{error}</div>}
            
            <main>
              {currentPage === 'Add Expense' && <AddExpensePage {...{isMobileView, date, setDate, value, setValue, method, setMethod, category, setCategory, description, setDescription, isInstallment, setIsInstallment, numberOfInstallments, setNumberOfInstallments, paymentMethods, expenseCategories, handleSubmitExpense, isEditing, currentExpense, loading, setIsEditing, setCurrentExpense}} />}
              
              {currentPage === 'Your Expenses' && <YourExpensesPage {...{isMobileView, expenses, loading, handleEditExpense, handleDeleteItem, sortBy, setSortBy, filterByCategory, setFilterByCategory, filterByMonth, setFilterByMonth, filterDateFrom, setFilterDateFrom, filterDateTo, setFilterDateTo, showSortOptions, setShowSortOptions, showFilterOptions, setShowFilterOptions, categoryIcons, totalExpenses, handleDragStart, handleDragMove, handleDragEnd, formatDate}} />}
              
              {currentPage === 'Recurring Expenses' && <RecurringExpensesPage 
                  isMobileView={isMobileView}
                  recurringExpenses={recurringExpenses}
                  loading={loading}
                  recType={recType} setRecType={setRecType}
                  recDescription={recDescription} setRecDescription={setRecDescription}
                  recValue={recValue} setRecValue={setRecValue}
                  recCategory={recCategory} setRecCategory={setRecCategory}
                  recStatus={recStatus} setRecStatus={setRecStatus}
                  recurringTypes={recurringTypes}
                  expenseCategories={expenseCategories}
                  recurringStatuses={recurringStatuses}
                  handleSubmitRecurring={handleSubmitRecurring} 
                  isRecurringEditing={isRecurringEditing}
                  currentRecurringExpense={currentRecurringExpense}
                  setIsRecurringEditing={setIsRecurringEditing}
                  setCurrentRecurringExpense={setCurrentRecurringExpense}
                  handleMarkAsPaidAndAddToExpenses={handleMarkAsPaidAndAddToExpenses}
                  handleEditRecurringExpense={handleEditRecurringExpense}
                  handleDeleteItem={handleDeleteItem}
                  totalProjected={totalProjected}
                  totalPaid={totalPaid}
                  totalEarned={totalEarned}
                  handleDragStart={handleDragStart}
                  handleDragMove={handleDragMove}
                  handleDragEnd={handleDragEnd}
                  paymentMethods={paymentMethods}
                />}

              {currentPage === 'Charts' && <section className="bg-neutral-800 rounded-xl p-6"><h2 className="text-3xl font-semibold mb-3">Charts</h2><p>Charts will be displayed here.</p></section>}
            </main>

            {isMobileView ? <MobileNav {...{currentPage, setCurrentPage}} /> : <DesktopNav {...{currentPage, setCurrentPage, isSidebarOpen, setIsSidebarOpen}} />}
          </div>
        </div>
      </div>

      <MarkAsPaidModal {...{isOpen: isMarkAsPaidModalOpen, onClose: () => setIsMarkAsPaidModalOpen(false), onConfirm: handleMarkAsPaidAndAddToExpenses, recurringItem: itemToPay, paymentMethods, expenseCategories}} />
    </div>
  );
}

export default App;
