import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

const MENU_ITEM = '[role="menuitem"]:not([aria-disabled="true"]):not([disabled])';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * WAI-ARIA menu-button pattern for custom dropdowns (the ones not built
 * on Radix). Spread `triggerProps` on the button, `menuProps` on the
 * popup container, and `itemProps` on each actionable item; attach
 * `containerRef` to the element wrapping trigger + popup so
 * click-outside can be detected.
 *
 * Behaviour: aria-haspopup="menu" / aria-expanded on the trigger,
 * role="menu" / role="menuitem" (items are tabIndex={-1}, reached by
 * arrow keys), ArrowDown/ArrowUp/Home/End move between items (wrapping),
 * ArrowDown on the trigger opens and focuses the first item (ArrowUp:
 * last), Escape closes and returns focus to the trigger, Tab closes and
 * moves focus to the next/previous focusable element after the trigger,
 * and pointer-down outside the container closes.
 */
export function useMenu() {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    // Which item to focus once the popup has rendered after opening.
    const pendingFocus = useRef<'first' | 'last' | null>(null);

    const items = useCallback(() => (menuRef.current ? Array.from(menuRef.current.querySelectorAll<HTMLElement>(MENU_ITEM)) : []), []);

    const close = useCallback((returnFocus = false) => {
        pendingFocus.current = null;
        setOpen(false);
        if (returnFocus) triggerRef.current?.focus();
    }, []);

    const openMenu = useCallback((focus: 'first' | 'last' | null = null) => {
        pendingFocus.current = focus;
        setOpen(true);
    }, []);

    const toggle = useCallback(() => {
        if (open) {
            close();
        } else {
            openMenu();
        }
    }, [open, close, openMenu]);

    // After opening via keyboard, move focus into the menu.
    useEffect(() => {
        if (!open || !pendingFocus.current) return;
        const list = items();
        const target = pendingFocus.current === 'last' ? list[list.length - 1] : list[0];
        pendingFocus.current = null;
        target?.focus();
    }, [open, items]);

    // Click / tap outside closes (replaces the old invisible backdrop).
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                close();
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open, close]);

    const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (open) {
                items()[0]?.focus();
            } else {
                openMenu('first');
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (open) {
                const list = items();
                list[list.length - 1]?.focus();
            } else {
                openMenu('last');
            }
        } else if (event.key === 'Escape' && open) {
            event.preventDefault();
            close(true);
        }
    };

    const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const list = items();
        const current = list.indexOf(document.activeElement as HTMLElement);
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                list[(current + 1) % list.length]?.focus();
                break;
            case 'ArrowUp':
                event.preventDefault();
                list[(current - 1 + list.length) % list.length]?.focus();
                break;
            case 'Home':
                event.preventDefault();
                list[0]?.focus();
                break;
            case 'End':
                event.preventDefault();
                list[list.length - 1]?.focus();
                break;
            case 'Escape':
                event.preventDefault();
                close(true);
                break;
            case 'Tab': {
                // Close, then continue tabbing from the trigger's position
                // in the page (items themselves are not in the tab order).
                event.preventDefault();
                close();
                const trigger = triggerRef.current;
                if (!trigger) break;
                const focusables = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
                    (el) => el.offsetParent !== null && !menuRef.current?.contains(el),
                );
                const at = focusables.indexOf(trigger);
                const next = event.shiftKey ? focusables[at - 1] : focusables[at + 1];
                (next ?? trigger).focus();
                break;
            }
        }
    };

    return {
        open,
        close,
        openMenu,
        toggle,
        containerRef,
        triggerProps: {
            ref: triggerRef,
            'aria-haspopup': 'menu' as const,
            'aria-expanded': open,
            onClick: toggle,
            onKeyDown: onTriggerKeyDown,
        },
        menuProps: {
            ref: menuRef,
            role: 'menu' as const,
            onKeyDown: onMenuKeyDown,
        },
        itemProps: {
            role: 'menuitem' as const,
            tabIndex: -1,
        },
    };
}
