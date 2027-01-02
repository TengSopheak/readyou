"use client";

import { useState } from "react";
import { AskUnsupported } from "./ask";
import { Play } from "./play";

// The same invented ferry notice as the claim example. None of it mentions a pass.
const lines = [
    "From November 1 to March 31, the winter timetable applies.",
    "Boats leave the east pier every 90 minutes.",
    "The last crossing is at 19:00.",
    "Dogs are welcome on the open deck.",
    "Bicycles travel free after 9:30.",
];

// Measured locally on 2027-01-01, recorded in context/progress-tracker.md.
const declined = 28;
const tries = 30;

/** The tower is drawn taller than it ever shows and cropped, so its rock can sit at any height. */
function Tower() {
    return (
        <div className="tower" aria-hidden="true">
            <svg viewBox="0 0 190 1400" preserveAspectRatio="xMidYMin slice">
                <path d="M62 128H128L184 1400H6Z" fill="#fffdf2" />
                <path d="M58.400 210H131.600L135.500 300H54.500ZM50.600 390H139.400L143.300 480H46.700ZM42.700 570H147.300L151.200 660H38.800ZM34.900 750H155.100L159 840H31ZM27 930H163L167 1020H23ZM19.100 1110H170.900L175 1200H15Z" fill="#e7774c" />
                <path d="M95 128H112V1400H95Z" fill="#102f3a" opacity=".07" />
                <path d="M86 330H104V362H86ZM86 692H104V724H86Z" fill="#254f4e" />
                <path d="M66 62H124V112H66Z" fill="#ffe2b8" />
                <path d="M66 62V112M85 62V112M105 62V112M124 62V112M95 30V14" stroke="#254f4e" strokeWidth="4" />
                <path d="M52 112H138V130H52ZM58 64L95 30L132 64Z" fill="#254f4e" />
            </svg>
            <svg className="rock" viewBox="0 0 190 100">
                <path d="M4 100C0 46 34 22 62 18S104 2 130 14S188 58 190 100Z" fill="#17404a" />
            </svg>
        </div>
    );
}

/** A beam searches an example notice line by line, finds nothing, and the standard decline reply follows. */
export function Lighthouse() {
    const [replays, setReplays] = useState(0);

    return (
        <Play className="search">
            <Tower />
            {/* A new key restarts the animations. The controls stay outside it, so they keep focus. */}
            <div key={replays} className="contents" data-play={replays ? "run" : undefined}>
                <span className="beam" aria-hidden="true" />
                <div className="notice">
                    <p className="font-semibold">How much is a monthly ferry pass?</p>
                    <ul>{lines.map(line => <li key={line}>{line}</li>)}</ul>
                </div>
                <p className="reply">I don’t have enough information in the provided sources to answer.</p>
            </div>
            <div className="controls">
                <button className="outlined again" onClick={() => setReplays(count => count + 1)}>
                    Search the notice again
                </button>
                <AskUnsupported />
            </div>
            <p className="hint">
                A made-up notice. ReadYou can still miss: in one small local test it declined in
                those words {declined} of {tries} times.
            </p>
        </Play>
    );
}
