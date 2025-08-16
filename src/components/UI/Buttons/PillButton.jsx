import React from 'react';
import { categories } from '../../../constants/categoryStyles';

const PillButton = ({ categoryName }) => {
  const category = categories[categoryName] || categories['Neutral'];
  const { colors, name } = category;

  const mainColor = `var(--color-${colors.main})`;
  const accentColor = `var(--color-${colors.accent})`;

  const gradientStyle = {
    background: `linear-gradient(135deg, ${mainColor}, ${accentColor})`,
  };

  return (
    <div className="h-16 w-48 rounded-full p-[3px]" style={gradientStyle}>
      <div className="w-full h-full bg-white rounded-full flex items-center justify-center font-bold">
        <span
          style={{
            ...gradientStyle,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {name.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

export default PillButton;
