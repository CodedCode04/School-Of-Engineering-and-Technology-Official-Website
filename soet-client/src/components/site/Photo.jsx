import React from 'react';
import PHOTOS from '../../constants/photos.json';

/**
 * Responsive campus photo. `name` is a key in constants/photos.json; the files
 * live in /assets/photos as <name>-800.webp and <name>-1600.webp.
 */
export default function Photo({ name, alt, caption, sizes = '100vw', eager = false, className = '', fit }) {
    const { w, h } = PHOTOS[name];
    const small = Math.min(800, w);
    const srcSet = w > small
        ? `/assets/photos/${name}-800.webp ${small}w, /assets/photos/${name}-1600.webp ${w}w`
        : undefined;

    return (
        <figure className={`so-photo ${fit === 'contain' ? 'so-photo--contain' : ''} ${className}`.trim()}>
            <img
                src={`/assets/photos/${name}-800.webp`}
                srcSet={srcSet}
                sizes={srcSet ? sizes : undefined}
                width={w}
                height={h}
                alt={alt}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
            />
            {caption && <figcaption>{caption}</figcaption>}
        </figure>
    );
}
