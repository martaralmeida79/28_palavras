import React from 'react';
import { Star } from 'lucide-react';

interface StarsProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const Stars: React.FC<StarsProps> = ({ value, max = 3, size = 'md' }) => {
  const dim = size === 'lg' ? 'h-8 w-8' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const gap = size === 'lg' ? 'gap-1.5' : 'gap-0.5';

  return (
    <span
      className={`inline-flex items-center ${gap}`}
      aria-label={`${value} de ${max} estrelas`}
      role="img"
    >
      {Array.from({ length: max }, (_, idx) => {
        const filled = idx < value;
        return (
          <Star
            key={idx}
            className={`${dim} transition-transform ${
              filled
                ? 'fill-amber-400 text-amber-500'
                : 'fill-transparent text-[var(--border)] dark:text-slate-600'
            }`}
            strokeWidth={filled ? 1.8 : 1.6}
          />
        );
      })}
    </span>
  );
};
