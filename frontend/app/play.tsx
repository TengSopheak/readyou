"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Plays the CSS animations inside it once, when it first scrolls into view.
 * Content already on screen, or shown without JavaScript, keeps its finished state.
 */
export function Play({ className, children }: { className?: string; children: ReactNode }) {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = root.current;
        if (!element) return;
        const observer = new IntersectionObserver(entries => {
            const entry = entries[entries.length - 1];
            if (entry.isIntersecting) {
                if (element.dataset.play) element.dataset.play = "run";
                observer.disconnect();
            } else if (entry.intersectionRatio === 0) {
                element.dataset.play = "wait";
            }
        }, { threshold: 0.4 });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return <div ref={root} className={className}>{children}</div>;
}
