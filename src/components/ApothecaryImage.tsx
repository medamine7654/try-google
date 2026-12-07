import React, { useState } from 'react';
import { ProductCategory } from '../types/store';

interface ApothecaryImageProps {
  src?: string;
  alt: string;
  category?: ProductCategory;
  brand?: string;
  className?: string;
}

export const ApothecaryImage: React.FC<ApothecaryImageProps> = ({
  src,
  alt,
  category = 'Skincare',
  brand = 'Verdant',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-variant flex flex-col items-center justify-center p-3 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 64 64"
          className="w-10 h-10 text-light-primary/75 mb-1.5 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="24"
            y="8"
            width="16"
            height="8"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M22 18C22 16.8954 22.8954 16 24 16H40C41.1046 16 42 16.8954 42 18V22L46 27V52C46 54.2091 44.2091 56 42 56H22C19.7909 56 18 54.2091 18 52V27L22 22V18Z"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="22"
            y="31"
            width="20"
            height="15"
            rx="1"
            fill="#003751"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M32 34.5C32 34.5 35.5 37.5 35.5 40.5C35.5 42.433 33.933 44 32 44C30.067 44 28.5 42.433 28.5 40.5C28.5 37.5 32 34.5 32 34.5Z"
            fill="#99462A"
            fillOpacity="0.75"
          />
        </svg>
        <span className="font-label text-[10px] font-semibold tracking-wider uppercase text-light-on-surface-variant truncate max-w-full">
          {brand} · {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
