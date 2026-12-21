import { RefObject, useEffect } from "react";

export interface UseDismissOnOutsideInteractionOptions {
    enabled: boolean;
    onDismiss: VoidFunction;
    /** Floating layer. Taps inside it do not dismiss. */
    containerRef: RefObject<HTMLElement | null>;
    /**
     * Element that opened the layer. Taps on it do not dismiss (it toggles itself).
     * Also used to find the scroll container, since the layer is usually rendered in a portal.
     */
    triggerRef: RefObject<HTMLElement | null>;
}

const getScrollParent = (element: HTMLElement | null): HTMLElement | Window => {
    let parent = element?.parentElement;
    while (parent) {
        const { overflowY } = window.getComputedStyle(parent);
        const canScroll = overflowY === "auto" || overflowY === "scroll";
        if (canScroll && parent.scrollHeight > parent.clientHeight) {
            return parent;
        }
        parent = parent.parentElement;
    }

    return window;
};

export const useDismissOnOutsideInteraction = ({
    enabled,
    onDismiss,
    containerRef,
    triggerRef,
}: UseDismissOnOutsideInteractionOptions): void => {
    useEffect(() => {
        if (!enabled || typeof window === "undefined") {
            return;
        }

        const onPointerDown = (event: PointerEvent): void => {
            const target = event.target as Node | null;
            const isInsideContainer = Boolean(containerRef.current?.contains(target));
            const isOnTrigger = Boolean(triggerRef.current?.contains(target));
            if (isInsideContainer || isOnTrigger) {
                return;
            }
            onDismiss();
        };

        const onScroll = (): void => {
            onDismiss();
        };

        const scrollParent = getScrollParent(triggerRef.current);

        window.addEventListener("pointerdown", onPointerDown);
        scrollParent.addEventListener("scroll", onScroll);

        return (): void => {
            window.removeEventListener("pointerdown", onPointerDown);
            scrollParent.removeEventListener("scroll", onScroll);
        };
    }, [enabled, onDismiss, containerRef, triggerRef]);
};
