"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { publicEnv } from "@/lib/env";

declare global {
    interface Window {
        turnstile?: {
            render: (element: string | HTMLElement, options: Record<string, unknown>) => string;
            reset: (widgetId?: string) => void;
            remove: (widgetId: string) => void;
        };
        onTurnstileLoad?: () => void;
    }
}

export interface TurnstileHandle {
    reset: () => void;
}

interface TurnstileWidgetProps {
    readonly onToken: (token: string) => void;
    readonly onExpired: () => void;
    readonly onError?: () => void;
}

export const TurnstileWidget = forwardRef<TurnstileHandle, TurnstileWidgetProps>(
    function TurnstileWidget({ onToken, onExpired, onError }, ref) {
        const siteKey = publicEnv.turnstileSiteKey;
        const containerRef = useRef<HTMLDivElement>(null);
        const widgetIdRef = useRef<string | null>(null);
        const callbacksRef = useRef({ onToken, onExpired, onError });
        useEffect(() => {
            callbacksRef.current = { onToken, onExpired, onError };
        });

        useImperativeHandle(ref, () => ({
            reset: () => {
                if (widgetIdRef.current && window.turnstile) {
                    window.turnstile.reset(widgetIdRef.current);
                }
            },
        }));

        useEffect(() => {
            if (!siteKey || !containerRef.current) return;

            const render = () => {
                if (!containerRef.current || !window.turnstile) return;
                if (widgetIdRef.current) window.turnstile.remove(widgetIdRef.current);
                widgetIdRef.current = window.turnstile.render(containerRef.current, {
                    sitekey: siteKey,
                    callback: (token: string) => callbacksRef.current.onToken(token),
                    "expired-callback": () => callbacksRef.current.onExpired(),
                    "error-callback": () => callbacksRef.current.onError?.(),
                });
            };

            if (window.turnstile) {
                render();
            } else {
                window.onTurnstileLoad = render;
                if (!document.getElementById("turnstile-script")) {
                    const script = document.createElement("script");
                    script.id = "turnstile-script";
                    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad";
                    script.async = true;
                    script.defer = true;
                    document.body.appendChild(script);
                }
            }

            return () => {
                if (widgetIdRef.current && window.turnstile) {
                    window.turnstile.remove(widgetIdRef.current);
                    widgetIdRef.current = null;
                }
            };
        }, [siteKey]);

        if (!siteKey) return null;
        return <div ref={containerRef} />;
    },
);