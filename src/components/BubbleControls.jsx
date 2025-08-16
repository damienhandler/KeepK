import React, { useState } from 'react';
// Corrected import paths based on the file structure
import CircleButton from './UI/Buttons/CircleButton';
import { categories } from '../constants/categoryStyles.jsx';

// --- Custom Icons for Controls ---
const FilterIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M5.5 5h13a1 1 0 0 1 .5 1.5l-5 5.5v7l-4 -3v-4l-5 -5.5a1 1 0 0 1 .5 -1.5" />
  </svg>
);

const SortIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M3 9l4-4l4 4m-4 -4v14" />
    <path d="M21 15l-4 4l-4-4m4 4v-14" />
  </svg>
);

const AllCategoriesIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M4 4h6v6h-6z" />
        <path d="M14 4h6v6h-6z" />
        <path d="M4 14h6v6h-6z" />
        <path d="M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
    </svg>
);

const DateIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <rect x="4" y="5" width="16" height="16" rx="2" />
        <line x1="16" y1="3" x2="16" y2="7" />
        <line x1="8" y1="3" x2="8" y2="7" />
        <line x1="4" y1="11" x2="20" y2="11" />
        <line x1="11" y1="15" x2="12" y2="15" />
        <line x1="12" y1="15" x2="12" y2="18" />
    </svg>
);

const ValueIcon = (props) => (
     <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M16.7 8a3 3 0 0 0 -2.7 -2h-4a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6h-4a3 3 0 0 1 -2.7 -2" />
        <path d="M12 3v18" />
    </svg>
);

function BubbleControls({
  sortBy, setSortBy,
  filterByCategory, setFilterByCategory,
  uniqueExpenseCategories,
}) {
  const [activeMenu, setActiveMenu] = useState(null);

  const toggleMenu = (menu) => {
    setActiveMenu(prev => (prev === menu ? null : menu));
  };

  const handleCategorySelect = (category) => {
    setFilterByCategory(category);
    setActiveMenu(null);
  };
  
  const handleSortSelect = (sortType) => {
    if (sortBy.includes(sortType)) {
      setSortBy(sortBy.endsWith('desc') ? `${sortType}-asc` : `${sortType}-desc`);
    } else {
      setSortBy(`${sortType}-desc`);
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4 transition-all duration-300 ease-in-out pt-48">
        {/* Main Filter Bubble */}
        <div onClick={() => toggleMenu('filter')}>
            <CircleButton categoryName="Neutral" size="h-16 w-16" customIcon={FilterIcon} />
        </div>

        {/* Filter Sub-bubbles */}
        <div className={`flex flex-col items-center space-y-3 transition-all duration-300 ease-in-out overflow-hidden ${activeMenu === 'filter' ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
            <div onClick={() => handleCategorySelect('')}>
                <CircleButton categoryName="Neutral" size="h-12 w-12" customIcon={AllCategoriesIcon} />
            </div>
            {uniqueExpenseCategories.map(cat => (
                <div key={cat} onClick={() => handleCategorySelect(cat)}>
                    <CircleButton categoryName={cat} size="h-12 w-12" />
                </div>
            ))}
        </div>

        {/* Main Sort Bubble */}
        <div onClick={() => toggleMenu('sort')}>
            <CircleButton categoryName="Neutral" size="h-16 w-16" customIcon={SortIcon} />
        </div>
        
        {/* Sort Sub-bubbles */}
        <div className={`flex flex-col items-center space-y-3 transition-all duration-300 ease-in-out overflow-hidden ${activeMenu === 'sort' ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div onClick={() => handleSortSelect('date')}>
                <CircleButton categoryName="Neutral" size="h-12 w-12" customIcon={DateIcon} />
            </div>
            <div onClick={() => handleSortSelect('value')}>
                <CircleButton categoryName="Neutral" size="h-12 w-12" customIcon={ValueIcon} />
            </div>
        </div>
    </div>
  );
}

export default BubbleControls;
