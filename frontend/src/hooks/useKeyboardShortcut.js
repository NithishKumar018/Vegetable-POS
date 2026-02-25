import { useEffect } from 'react';

export const useKeyboardShortcut = (key, callback, deps = []) => {
    useEffect(() => {
        const handleKeyDown = (event) => {
            // F10 key
            if (key === 'F10' && event.key === 'F10') {
                event.preventDefault();
                callback();
            }
            // Other keys can be added here
            else if (event.key === key) {
                callback();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [key, ...deps]);
};
