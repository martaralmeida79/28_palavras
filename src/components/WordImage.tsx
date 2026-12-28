import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface WordImageProps {
  id: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export const WordImage: React.FC<WordImageProps> = ({
  id,
  alt,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl bg-[var(--surface-alt)] text-[var(--text-muted)] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-8 w-8 opacity-60" />
        <span className="font-read mt-1 text-xs font-bold">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-xl bg-white p-2 ${className}`}
    >
      <img
        src={`/images/words/${id}.png`}
        alt={alt}
        loading="lazy"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-contain select-none ${imgClassName}`}
      />
    </div>
  );
};
