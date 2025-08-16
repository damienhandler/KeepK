import React from 'react';
import { categories } from '../../../constants/categoryStyles.jsx';

// Added customIcon prop to render special icons
const CircleButton = ({ categoryName, size = 'h-20 w-20', customIcon: CustomIcon }) => {
  const category = categories[categoryName] || categories['Neutral'];
  // Use the custom icon if provided, otherwise use the category's default icon
  const Icon = CustomIcon || category.icon;
  const { colors, type } = category;

  const gradientId = `grad-${category.name.toLowerCase()}-${Math.random()}`;
  const mainColor = `var(--color-${colors.main})`;
  const accentColor = `var(--color-${colors.accent})`;

  // Manual Sizing Logic
  let iconSizeClass = 'h-8 w-8'; // Default size
  if (!CustomIcon && ['Pets', 'Gaming', 'Leisure', 'Debt', 'Salary'].includes(category.name)) {
    iconSizeClass = 'h-7 w-7'; // Slightly smaller for specific category icons
  } else if (CustomIcon) {
    iconSizeClass = 'h-8 w-8'; // Size for control icons like Filter/Sort
  }


  const iconProps = {
    className: iconSizeClass,
    ...(type === 'stroke' || CustomIcon ? { stroke: `url(#${gradientId})` } : { fill: `url(#${gradientId})` }),
  };

  return (
    <div
      className={`${size} rounded-full p-[3px] transition-transform duration-200 hover:scale-110`}
      style={{ background: `linear-gradient(135deg, ${mainColor}, ${accentColor})` }}
    >
      <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={mainColor} />
              <stop offset="100%" stopColor={accentColor} />
            </linearGradient>
          </defs>
        </svg>
        <Icon {...iconProps} />
      </div>
    </div>
  );
};

export default CircleButton;
