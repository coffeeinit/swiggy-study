import { useEffect, useRef, useState } from "react";
import { LocalStorage } from "@swiggy-private/core-ui";
import { logMROEventsIntoNR } from "@cart-client/helpers/MROFoodCart";
import { EVENT_SRC_TYPE } from "@cart-client/constants/MROConstants";
import { getSessionId } from "@cart-client/helpers/Cart";


/**
 * Persisted counter shape (stored in localStorage):
 *
 * epochAtWindowStart  — epoch ms when the current rolling window began.
 *                       Used to detect when resetWindowMs has elapsed and
 *                       the per-window count should reset.
 *
 * countInCurrentWindow — number of times FTUE was shown inside the current
 *                        rolling window. Resets to 0 when the window expires.
 *                        Capped at counterMaxCount (e.g. 2 times per 7 days).
 *
 * lifetimeCount        — total times FTUE has ever been shown across all
 *                        windows. Never resets. Capped at lifetimeMaxCount (e.g. 5).
 */
type FtueCounter = {
    epochAtWindowStart: number;
    countInCurrentWindow: number;
    lifetimeCount: number;
    /** Session of the last counted view. Only written when `enableSessionIdBasedCounter` is on. */
    sessionId?: string;
};

export interface FrequencyCappingConfig {
    counterMaxCount: number;
    counterResetInDays: number;
    lifetimeMaxCount: number;
    /**
     * localStorage key the counters are persisted under. Callers that share this hook for a
     * different surface pass their own backend-owned key so counters stay independent.
     * Defaults to the MRO tabs FTUE key.
     */
    cappingKey?: string;
    /** When true, a view is counted at most once per session. Defaults to false. */
    enableSessionIdBasedCounter?: boolean;
}

export const useFrequencyCappingCounter = (config: FrequencyCappingConfig | undefined, recordView = true): boolean => {
    const [showFtue, setShowFtue] = useState(false);
    const countedSessionIdRef = useRef("");

    useEffect(() => {
        const counterStorageKey = config?.cappingKey || "";

        if (!config || !counterStorageKey) {
            setShowFtue(false);
            return;
        }

        const { counterMaxCount, counterResetInDays, lifetimeMaxCount } = config;

        const ONE_DAY_MS = 24 * 60 * 60 * 1000;
        const currentEpochMs = Date.now();
        const resetWindowMs = counterResetInDays * ONE_DAY_MS;

        let persisted: FtueCounter | null = null;
        try {
            persisted = LocalStorage.getItem(counterStorageKey) as FtueCounter | null;
        } catch (e) {
            logMROEventsIntoNR({ event: "mro_tabs_ftue_counter_read_error", error: String(e) });
        }

        const persistCounter = (counter: FtueCounter) => {
            try {
                LocalStorage.setItem(counterStorageKey, counter);
            } catch (e) {
                logMROEventsIntoNR({ event: EVENT_SRC_TYPE.MRO_TABS_FTUE_COUNTER_WRITE_ERROR, error: String(e) });
            }
        };

        // initialise on first visit, or migrate gracefully from any old counter shape
        let ftueCounter: FtueCounter = persisted?.epochAtWindowStart
            ? persisted
            : {
                  epochAtWindowStart: currentEpochMs,
                  countInCurrentWindow: 0,
                  lifetimeCount: persisted?.lifetimeCount ?? 0,
              };

        // check if the rolling window (e.g. 7 days) has elapsed since it started
        const isWindowExpired = currentEpochMs - ftueCounter.epochAtWindowStart >= resetWindowMs;
        if (isWindowExpired) {
            // start a fresh window — reset per-window count but keep lifetime count intact
            ftueCounter = {
                ...ftueCounter,
                epochAtWindowStart: currentEpochMs,
                countInCurrentWindow: 0,
            };
        }

        // show FTUE only when both caps are satisfied:
        //   - countInCurrentWindow < counterMaxCount  → "x times in y days" rule
        //   - lifetimeCount < lifetimeMaxCount         → overall lifetime cap
        const currentSessionId = config.enableSessionIdBasedCounter ? getSessionId() : "";
        // This hook instance counted the view itself, so a re-run must not hide it mid-play.
        const isSessionAlreadyCounted =
            !!currentSessionId &&
            countedSessionIdRef.current !== currentSessionId &&
            ftueCounter.sessionId === currentSessionId;
        const canShowFtue =
            ftueCounter.lifetimeCount < lifetimeMaxCount &&
            ftueCounter.countInCurrentWindow < counterMaxCount &&
            !isSessionAlreadyCounted;

        if (!recordView) {
            setShowFtue(canShowFtue);
            return;
        }

        if (!canShowFtue) {
            setShowFtue(false);
            persistCounter(ftueCounter);
            return;
        }

        // FTUE will be shown — increment both counters and persist
        setShowFtue(true);
        ftueCounter = {
            ...ftueCounter,
            countInCurrentWindow: ftueCounter.countInCurrentWindow + 1,
            lifetimeCount: ftueCounter.lifetimeCount + 1,
            ...(currentSessionId && { sessionId: currentSessionId }),
        };
        countedSessionIdRef.current = currentSessionId;
        persistCounter(ftueCounter);
    }, [config, recordView]);

    return showFtue;
};
