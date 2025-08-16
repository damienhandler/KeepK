import React from 'react';
import { Menu, X, PlusCircle, List, Repeat, BarChart, Home } from 'lucide-react';

// Desktop Navigation (Hamburger Menu)
export function DesktopNav({ currentPage, setCurrentPage, isSidebarOpen, setIsSidebarOpen }) {
  const navItems = [
    { name: 'Add Expense', icon: PlusCircle },
    { name: 'Your Expenses', icon: List },
    { name: 'Recurring Expenses', icon: Repeat },
    { name: 'Charts', icon: BarChart },
  ];

  return (
    <>
      {/* Hamburger Icon for Desktop View */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed top-4 left-4 p-2 rounded-full bg-neutral-700 hover:bg-neutral-600 text-gray-100 z-50 transition-colors duration-200"
        title="Toggle Menu"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Overlay (visible when sidebar is open) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar Navigation */}
      <nav
        className={`fixed top-0 left-0 h-full bg-neutral-800 text-white w-64 p-5 shadow-lg transform transition-transform duration-300 ease-in-out z-50
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex justify-end mb-8">
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-full text-gray-100 hover:bg-neutral-700"
          >
            <X size={24} />
          </button>
        </div>
        <ul className="space-y-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <button
                  onClick={() => {
                    setCurrentPage(item.name);
                    setIsSidebarOpen(false); // Close sidebar on item click
                  }}
                  className={`flex items-center w-full p-3 rounded-lg text-lg font-medium transition-colors duration-200
                    ${currentPage === item.name ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-300 hover:bg-neutral-700 hover:text-white'}`}
                >
                  <Icon size={20} className="mr-3" />
                  {item.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

// Mobile Navigation (Bottom Icons)
export function MobileNav({ currentPage, setCurrentPage }) {
  const navItems = [
    { name: 'Add Expense', icon: PlusCircle },
    { name: 'Your Expenses', icon: Home },
    { name: 'Recurring Expenses', icon: Repeat },
    { name: 'Charts', icon: BarChart },
  ];

  return (
    <nav className="absolute bottom-0 w-full bg-neutral-800 border-t border-neutral-700 shadow-lg z-50 flex justify-around py-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.name}
            onClick={() => setCurrentPage(item.name)}
            className={`flex flex-col items-center justify-center p-1 rounded-lg text-xxs font-medium transition-colors duration-200 w-1/4
              ${currentPage === item.name ? 'text-indigo-400' : 'text-gray-400 hover:text-white'}`}
          >
            <Icon size={18} className="mb-0.5" />
            {item.name}
          </button>
        );
      })}
    </nav>
  );
}
