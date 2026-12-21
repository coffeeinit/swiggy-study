import { useEffect, useLayoutEffect } from "react";

/**
 * `useLayoutEffect` warns during SSR. The lock only touches the DOM after mount.
 */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const SCROLLABLE_OVERFLOW = new Set(["auto", "scroll", "overlay"]);
const SCROLL_DRIFT_PX = 1;

interface ElementScrollSnapshot {
    element: HTMLElement;
    top: number;
    left: number;
}

let focusLockCount = 0;
let nativeFocus: typeof HTMLElement.prototype.focus | null = null;
let lockedRoot: Element | null = null;

/**
 * `focus()` on a control that is still translated below the viewport scrolls the host page.
 * Skip that scroll. A control already on screen keeps normal focus, so the sheet can still
 * scroll its own form.
 */
const focusWithoutHostScroll: typeof HTMLElement.prototype.focus = function focusWithoutHostScroll(
    this: HTMLElement,
    options?: FocusOptions,
) {
    const rect = this.getBoundingClientRect();
    const isOffScreen = rect.bottom <= 0 || rect.top >= window.innerHeight;
    const isInsideLinkingSheet = lockedRoot?.contains(this) === true;
    nativeFocus?.call(this, isInsideLinkingSheet && isOffScreen ? { ...options, preventScroll: true } : options);
};

const acquireFocusScrollLock = (root: Element): void => {
    focusLockCount += 1;
    lockedRoot = root;
    if (focusLockCount !== 1 || nativeFocus != null) {
        return;
    }
    nativeFocus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = focusWithoutHostScroll;
};

const releaseFocusScrollLock = (): void => {
    focusLockCount = Math.max(0, focusLockCount - 1);
    if (focusLockCount !== 0 || nativeFocus == null) {
        return;
    }
    lockedRoot = null;
    if (HTMLElement.prototype.focus === focusWithoutHostScroll) {
        HTMLElement.prototype.focus = nativeFocus;
    }
    nativeFocus = null;
};

const hasScrollDrift = (current: number, saved: number): boolean => Math.abs(current - saved) > SCROLL_DRIFT_PX;

const isScrollable = (element: HTMLElement): boolean => {
    const { overflowX, overflowY } = window.getComputedStyle(element);
    const scrollsY =
        SCROLLABLE_OVERFLOW.has(overflowY) && element.scrollHeight > element.clientHeight + SCROLL_DRIFT_PX;
    const scrollsX =
        SCROLLABLE_OVERFLOW.has(overflowX) && element.scrollWidth > element.clientWidth + SCROLL_DRIFT_PX;
    return scrollsY || scrollsX;
};

/**
 * Walk up from the portal root. The half card is a descendant, so its own overflow can still scroll.
 * Includes the root when a host puts the portal id on the scrolling node.
 */
const collectScrollableAncestors = (root: Element): HTMLElement[] => {
    const ancestors: HTMLElement[] = [];
    let node: Element | null = root;
    while (node != null) {
        if (node instanceof HTMLElement && isScrollable(node)) {
            ancestors.push(node);
        }
        node = node.parentElement;
    }
    return ancestors;
};

/**
 * Keep the host scroll position while a linking half card is open.
 * The portal root stays where the host placed it. This does not move the sheet to `document.body`.
 *
 * DLS `FocusTrap` calls `focus()` while the sheet is still translated below the viewport.
 * That call skips host scroll. Ancestors are also pinned, because some browsers ignore `preventScroll`.
 * `overflow: hidden` is not used: the sheet is `position: fixed` inside the host scroller,
 * and iOS can clip fixed descendants when that scroller's overflow changes.
 */
export const useLockScrollableAncestors = (rootId: string, active: boolean): void => {
    useIsomorphicLayoutEffect(() => {
        if (!active || typeof document === "undefined") {
            return undefined;
        }

        const root = document.getElementById(rootId);
        if (root == null) {
            return undefined;
        }

        const snapshots: ElementScrollSnapshot[] = collectScrollableAncestors(root).map((element) => ({
            element,
            top: element.scrollTop,
            left: element.scrollLeft,
        }));
        const windowSnapshot = { top: window.scrollY, left: window.scrollX };
        let isPinning = false;

        const pinScroll = (): void => {
            if (isPinning) {
                return;
            }
            isPinning = true;
            for (const snapshot of snapshots) {
                if (hasScrollDrift(snapshot.element.scrollTop, snapshot.top)) {
                    snapshot.element.scrollTop = snapshot.top;
                }
                if (hasScrollDrift(snapshot.element.scrollLeft, snapshot.left)) {
                    snapshot.element.scrollLeft = snapshot.left;
                }
            }
            if (
                hasScrollDrift(window.scrollY, windowSnapshot.top) ||
                hasScrollDrift(window.scrollX, windowSnapshot.left)
            ) {
                window.scrollTo(windowSnapshot.left, windowSnapshot.top);
            }
            isPinning = false;
        };

        acquireFocusScrollLock(root);
        document.addEventListener("scroll", pinScroll, true);
        window.addEventListener("scroll", pinScroll);

        return () => {
            // FocusTrap restores focus in a useEffect cleanup, after this layout cleanup.
            // Hold the lock through that turn so the restored focus cannot move the host page.
            setTimeout(() => {
                document.removeEventListener("scroll", pinScroll, true);
                window.removeEventListener("scroll", pinScroll);
                releaseFocusScrollLock();
            }, 0);
        };
    }, [active, rootId]);
};
