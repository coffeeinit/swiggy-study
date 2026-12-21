import { useCallback, useEffect, useRef, useState, type AnimationEvent } from "react";

import { SAVINGS_PILL_ATTENTION_EVENT } from "./constants";

const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the pill bounce and text shimmer, and can start that pair again
 * without remounting the icon. CSS restarts only after the previous animation
 * is removed for a frame.
 */
export const useSavingsPillAttention = (
    isStaticPillVisible: boolean,
): {
    playAttention: boolean;
    startAttention: () => void;
    stopAttention: (event: AnimationEvent<HTMLElement>) => void;
} => {
    const [playAttention, setPlayAttention] = useState(false);
    const acceptEndRef = useRef(false);
    const replayFrameRef = useRef<number | null>(null);

    const cancelReplay = useCallback(() => {
        if (replayFrameRef.current == null) {
            return;
        }
        window.cancelAnimationFrame(replayFrameRef.current);
        replayFrameRef.current = null;
    }, []);

    const stopAttention = useCallback((event: AnimationEvent<HTMLElement>) => {
        if (!acceptEndRef.current || !event.currentTarget.isConnected) {
            return;
        }
        acceptEndRef.current = false;
        setPlayAttention(false);
    }, []);

    const startAttention = useCallback(() => {
        if (prefersReducedMotion()) {
            return;
        }

        cancelReplay();
        acceptEndRef.current = false;
        setPlayAttention(false);
        replayFrameRef.current = window.requestAnimationFrame(() => {
            setPlayAttention(true);
            replayFrameRef.current = window.requestAnimationFrame(() => {
                replayFrameRef.current = null;
                acceptEndRef.current = true;
            });
        });
    }, [cancelReplay]);

    useEffect(() => {
        if (!isStaticPillVisible) {
            cancelReplay();
            setPlayAttention(false);
            return;
        }

        window.addEventListener(SAVINGS_PILL_ATTENTION_EVENT, startAttention);
        return () => {
            window.removeEventListener(SAVINGS_PILL_ATTENTION_EVENT, startAttention);
            cancelReplay();
        };
    }, [cancelReplay, isStaticPillVisible, startAttention]);

    return { playAttention, startAttention, stopAttention };
};
