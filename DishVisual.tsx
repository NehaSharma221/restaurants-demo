import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface DishVisualProps {
  name: string;
  category?: string;
  imageUrl?: string;
  isVeg: boolean;
  className?: string;
}

const CATEGORY_ACCENTS: Record<string, { bg: string; ring: string }> = {
  Starters: { bg: 'from-[#2A221B] via-[#3A2D21] to-[#1E1915]', ring: '#C7A56B' },
  'Indian Cuisine': { bg: 'from-[#2D1F18] via-[#402A1E] to-[#1C1613]', ring: '#D4A359' },
  'Main Course': { bg: 'from-[#1F2421] via-[#2C332F] to-[#171A18]', ring: '#C7A56B' },
  Italian: { bg: 'from-[#25241E] via-[#373429] to-[#1A1916]', ring: '#D6B87C' },
  Chinese: { bg: 'from-[#271C1C] via-[#3B2624] to-[#191414]', ring: '#C89B62' },
  Snacks: { bg: 'from-[#26221C] via-[#362F24] to-[#1A1814]', ring: '#C7A56B' },
  Beverages: { bg: 'from-[#1B2428] via-[#253339] to-[#141A1D]', ring: '#B89B6E' },
  Desserts: { bg: 'from-[#2A1F24] via-[#3B2930] to-[#191416]', ring: '#D5B278' },
  'Special Combos': { bg: 'from-[#23201B] via-[#352F25] to-[#171512]', ring: '#C7A56B' },
  "Chef's Specials": { bg: 'from-[#1B1B1B] via-[#2D2821] to-[#121212]', ring: '#D4B475' },
};

export const DishVisual: React.FC<DishVisualProps> = ({
  name,
  category = 'Main Course',
  imageUrl,
  isVeg,
  className = 'w-full h-48',
}) => {
  const [imgError, setImgError] = useState(false);
  const palette = CATEGORY_ACCENTS[category] || CATEGORY_ACCENTS['Main Course'];

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#1D1B18] ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} flex flex-col items-center justify-center p-5 text-center select-none ${className}`}
    >
      <div
        className="w-24 h-24 rounded-full border flex items-center justify-center mb-2 relative"
        style={{ borderColor: `${palette.ring}55` }}
      >
        <div
          className="w-16 h-16 rounded-full border flex items-center justify-center"
          style={{ borderColor: `${palette.ring}99` }}
        >
          <UtensilsCrossed className="w-6 h-6" style={{ color: palette.ring }} />
        </div>
      </div>
      <span className="font-display text-lg tracking-wide text-[#F8F5EF]/90 line-clamp-1 max-w-[90%]">
        {name}
      </span>
      <span className="text-[11px] tracking-widest uppercase text-[#C7A56B]/80 mt-0.5">
        {category} · {isVeg ? 'Vegetarian' : 'Non-Veg'}
      </span>
    </div>
  );
};
