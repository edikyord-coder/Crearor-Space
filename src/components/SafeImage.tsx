import React, { useState } from 'react';
import { Code2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#15151D] via-[#1C1C26] to-[#111322] text-zinc-400 p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Code2 className="w-6 h-6 text-[#8B5CF6]/70 mb-2" />
        {fallbackLabel && (
          <span className="text-xs text-zinc-400 text-center line-clamp-2">{fallbackLabel}</span>
        )}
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
}
