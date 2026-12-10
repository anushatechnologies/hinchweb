import React, { useState } from 'react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  priority?: boolean;
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-family="sans-serif" font-size="14">No Image</text></svg>';

export const OptimizedImage: React.FC<OptimizedImageProps> = React.memo(
  ({
    src,
    alt = '',
    priority = false,
    fallbackSrc = DEFAULT_FALLBACK,
    className = '',
    onLoad,
    onError,
    ...rest
  }) => {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    const activeSrc = failed || !src ? fallbackSrc : src;

    return (
      <img
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          if (!failed) {
            setFailed(true);
          }
          setLoaded(true);
          onError?.(e);
        }}
        className={`transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0 bg-slate-100'
        } ${className}`}
        {...rest}
      />
    );
  }
);
