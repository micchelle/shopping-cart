import { useState } from 'react';
import { Package } from 'lucide-react';
import { VISUAL_IMAGE_MAP } from '../data/seedCatalog';
import { VisualAssetKey } from '../types/marketplace';

interface ProductVisualProps {
  visualKey: VisualAssetKey;
  alt: string;
  className?: string;
}

function StudioSvgArtwork({ visualKey }: { visualKey: VisualAssetKey }) {
  if (visualKey === 'svg_lamp') {
    return (
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        aria-hidden="true"
      >
        <rect width="320" height="240" fill="#EFECE4" />
        <ellipse cx="160" cy="196" rx="74" ry="11" fill="#DFD9CB" />
        <rect x="122" y="182" width="76" height="12" rx="4" fill="#B68B49" />
        <path
          d="M160 182 V96 C160 66 196 58 206 86"
          fill="none"
          stroke="#B68B49"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M188 86 H224 L232 114 C232 122 180 122 180 114 Z"
          fill="#C79A54"
        />
        <ellipse cx="206" cy="116" rx="22" ry="5" fill="#F9E9B8" opacity="0.9" />
      </svg>
    );
  }

  if (visualKey === 'svg_carafe') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#EFECE4" />
        <ellipse cx="160" cy="198" rx="68" ry="10" fill="#DFD9CB" />
        <path
          d="M126 110 L114 190 C114 196 206 196 206 190 L194 110 Z"
          fill="#D7D0C3"
          stroke="#8E8779"
          strokeWidth="2.5"
        />
        <path
          d="M120 74 L198 74 L182 110 L138 110 Z"
          fill="#2A2927"
        />
        <path
          d="M196 122 C222 122 224 166 200 172"
          fill="none"
          stroke="#8E8779"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (visualKey === 'svg_stand') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEAE4" />
        <ellipse cx="160" cy="196" rx="84" ry="10" fill="#DBD6CA" />
        <path
          d="M92 184 L228 184 L212 174 L108 174 Z"
          fill="#A9A59D"
        />
        <path
          d="M138 174 L152 112 L176 112 L188 174"
          fill="none"
          stroke="#8C8982"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path
          d="M94 96 L228 122 L222 132 L88 106 Z"
          fill="#C5C2BA"
        />
      </svg>
    );
  }

  return null;
}

export function ProductVisual({ visualKey, alt, className = '' }: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);
  const src = VISUAL_IMAGE_MAP[visualKey];

  if (visualKey.startsWith('svg_')) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#EFECE4] ${className}`}>
        <StudioSvgArtwork visualKey={visualKey} />
      </div>
    );
  }

  if (!src || imgError) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center gap-2 bg-[#EFECE4] text-[#666560] px-4 text-center ${className}`}
      >
        <Package className="w-7 h-7 stroke-[1.5]" />
        <span className="text-xs font-medium leading-snug line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
