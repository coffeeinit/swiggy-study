// deps
import { useEffect, useRef } from "react";

// internal-deps
import { useIsomorphicLayoutEffect } from "@swiggy-private/core-ui";

/**
 * Subscribes once for the component's lifetime and forwards each popstate to the latest handler.
 * Re-subscribing whenever the handler changes lets a re-render committed during a popstate dispatch
 * (React 18 flushes those effects synchronously) remove the listener before its turn, dropping the event.
 */
export const usePopStateListener = (handler: (event: PopStateEvent) => void): void => {
    const handlerRef = useRef(handler);

    useIsomorphicLayoutEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        const listener = (event: PopStateEvent): void => handlerRef.current(event);
        window.addEventListener("popstate", listener);

        return (): void => {
            window.removeEventListener("popstate", listener);
        };
    }, []);
};
