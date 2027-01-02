import { Play } from "./play";

/**
 * The reading gull, seen from the side and facing left. Its feet rest on the bottom edge of the
 * drawing, so it can stand on anything. The stylesheet moves its head, eye and wing.
 */
export function Gull({ className = "" }: { className?: string }) {
    return (
        <svg className={`gull ${className}`} viewBox="0 0 72 64" aria-hidden="true">
            <path d="M34 49V62M43 49V62M28 62.5H36M37 62.5H45" stroke="#e7774c" strokeWidth="2.5" strokeLinecap="round" />
            <path className="plumage" d="M13 30C13 44 24 52 38 51C51 50 60 43 70 37C59 35 50 29 40 26C30 23 13 18 13 30Z" />
            <path className="wing" d="M29 34C37 28 50 32 68 38C57 46 45 48 36 45C30 43 26 38 29 34Z" />
            <g className="head">
                <path d="M12 15L0 19.5Q1 23.5 12 23Z" fill="#e7774c" />
                <circle className="plumage" cx="21" cy="17" r="12" />
                <circle className="eye" cx="16" cy="16" r="2" />
                <path d="M21.5 15.5 32 13" className="glasses" />
                <circle cx="16" cy="16" r="5.5" className="glasses" />
            </g>
            <path d="M14 26Q22 22 31 25L33 37Q22 40 15 34Z" fill="#fffdf2" />
        </svg>
    );
}

/** The gull on a mooring post with a page pinned to it, standing in the water. */
export function Lookout() {
    return (
        <div className="lookout" aria-hidden="true">
            <Gull />
            <svg className="post" viewBox="0 0 160 150">
                <path d="M4 132H156M22 141H124M52 149H142" stroke="#8fb3ae" strokeWidth="2" strokeLinecap="round" />
                <path d="M62 4Q80-2 98 4V132H62Z" fill="#254f4e" />
                <path d="M62 4Q80 10 98 4" fill="none" stroke="#8fb3ae" strokeWidth="2" />
                <path d="M60 22H100M60 28H100M60 34H100" stroke="#e0a873" strokeWidth="5" strokeLinecap="round" />
                <g className="pinned" transform="rotate(-4 80 74)">
                    <path d="M58 50H102V98H58Z" fill="white" stroke="#b7ceca" />
                    <path d="M64 67H92" stroke="#ffcfa3" strokeWidth="8" />
                    <path d="M64 60H96M64 67H90M64 74H96M64 81H94M64 88H82" stroke="#8fb3ae" strokeWidth="2.5" />
                    <circle cx="80" cy="53" r="2.5" fill="#e7774c" />
                </g>
            </svg>
        </div>
    );
}

/** A seal that surfaces once in the closing scene. */
export function Seal() {
    return (
        <Play className="seal">
            <svg viewBox="0 0 80 50" aria-hidden="true">
                <g className="surfacing">
                    <path d="M12 60C14 46 18 42 20 28C22 12 30 5 40 5S58 12 60 28C62 42 66 46 68 60Z" fill="#2b4f4b" />
                    <path d="M40 24C47 22 53 26 52 32S44 38 40 35S29 38 28 32S33 22 40 24Z" fill="#c3c39b" />
                    <path d="M35.5 23Q40 20.5 44.5 23L40 28Z" fill="#102f3a" />
                    <path d="M40 28V32M27 31 16 29M27 34 17 36M53 31 64 29M53 34 63 36" stroke="#102f3a" strokeWidth="1.3" strokeLinecap="round" />
                    <g className="eye"><circle cx="31" cy="18" r="3.2" /><circle cx="32" cy="17" r="1" fill="white" /></g>
                    <g className="eye"><circle cx="49" cy="18" r="3.2" /><circle cx="50" cy="17" r="1" fill="white" /></g>
                </g>
            </svg>
            <span className="ripple" />
        </Play>
    );
}
