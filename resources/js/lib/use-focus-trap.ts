import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Focus trap for custom modal surfaces (drawers / sheets) that are not
 * built on Radix Dialog (ui/modal already traps via Radix).
 *
 * While `active`: focus moves to the first focusable element inside the
 * container (or the container itself), Tab / Shift+Tab cycle inside it,
 * Escape calls `onClose`, and on deactivate focus returns to the element
 * that had it before opening (usually the trigger button).
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean, onClose: () => void) {
    const containerRef = useRef<T | null>(null);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!active) return;
        const container = containerRef.current;
        if (!container) return;

        const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

        const focusables = () =>
            Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);

        const first = focusables()[0];
        if (first) {
            first.focus();
        } else {
            container.focus();
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCloseRef.current();
                return;
            }
            if (event.key !== 'Tab') return;
            const items = focusables();
            if (items.length === 0) {
                event.preventDefault();
                return;
            }
            const firstItem = items[0];
            const lastItem = items[items.length - 1];
            const current = document.activeElement;
            if (event.shiftKey && (current === firstItem || !container.contains(current))) {
                event.preventDefault();
                lastItem.focus();
            } else if (!event.shiftKey && (current === lastItem || !container.contains(current))) {
                event.preventDefault();
                firstItem.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.removeEventListener('keydown', onKeyDown, true);
            if (previouslyFocused && document.contains(previouslyFocused)) {
                previouslyFocused.focus();
            }
        };
    }, [active]);

    return containerRef;
}
