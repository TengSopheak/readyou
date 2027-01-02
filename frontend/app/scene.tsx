import type { ReactNode } from "react";

/** The cove's sailing boat. Children are drawn on top, in its coordinates. */
export function Boat({ className, children }: { className: string; children: ReactNode }) {
    return (
        <svg className={className} viewBox="-34 -80 68 104" aria-hidden="true">
            <path d="M-32 1H29L19 8H-21Z" fill="#173e4a" />
            <path d="M-4-77V0" stroke="#3e5758" strokeWidth="2" />
            <path className="sail" d="M-1-75Q23-46 26-5H-1Z" />
            <path d="M-8-60V-6H-29Z" fill="#e7774c" />
            {children}
        </svg>
    );
}

/**
 * The cove landscape. The sun, gulls and boat sit outside cove.svg so they can move
 * without repainting it. The boat sails while `sailing` is set and then stays put.
 */
export function Scene({ sailing = false }: { sailing?: boolean }) {
    return (
        <div className="scene" data-sailing={sailing} aria-hidden="true">
            <span className="sun" />
            <svg className="gulls" viewBox="0 0 1600 580" preserveAspectRatio="none">
                <defs><path id="gull" d="M0 0Q10 -1 15 8Q20 -2 33 -5Q20 2 15 12Q10 3 0 0" /></defs>
                <use href="#gull" transform="translate(1230 174) rotate(-9)" />
                <use href="#gull" transform="translate(1281 145) scale(.67) rotate(12)" />
                <use href="#gull" transform="translate(1300 192) scale(.49) rotate(18)" />
                <use href="#gull" transform="translate(300 223) scale(.65) rotate(-12)" />
                <use href="#gull" transform="translate(260 205) scale(.9) rotate(14)" />
            </svg>
            <span className="land" />
            <Boat className="boat">
                <path d="M7 2Q6-13 14-13T21 2Z" fill="#173e4a" />
                <circle cx="13" cy="-18" r="4.5" fill="#173e4a" />
                <path d="M0-10 7-7V0L0-3Z" fill="#ffac72" />
                <path d="M-16 12H20M-22 17H13M-6 22H22" stroke="#397478" strokeWidth="2" />
            </Boat>
        </div>
    );
}
