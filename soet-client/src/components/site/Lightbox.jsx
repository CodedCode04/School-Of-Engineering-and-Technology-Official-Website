import React, { useEffect, useRef } from 'react';
import Photo from './Photo';

/** Full-size photo viewer on a native modal dialog. Arrow keys move between photos. */
export default function Lightbox({ items, index, onChange, onClose }) {
    const ref = useRef(null);
    const isOpen = index !== null;
    const item = isOpen ? items[index] : null;

    useEffect(() => {
        const dialog = ref.current;
        if (isOpen && !dialog.open) dialog.showModal();
        if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);

    const move = (by) => onChange((index + by + items.length) % items.length);
    const onKeyDown = (e) => {
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
    };

    return (
        <dialog
            ref={ref}
            className="so-lightbox"
            aria-label={item ? `Photo: ${item.caption}` : undefined}
            onClose={onClose}
            onKeyDown={onKeyDown}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}
        >
            {item && (
                <>
                    <Photo name={item.photo} alt={item.alt} caption={item.caption} sizes="100vw" fit="contain" eager />
                    <div className="so-lightbox__controls">
                        <button type="button" onClick={() => move(-1)}>Previous</button>
                        <button type="button" onClick={() => move(1)}>Next</button>
                        <button type="button" onClick={onClose}>Close</button>
                    </div>
                </>
            )}
        </dialog>
    );
}
