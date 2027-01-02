"use client";

import { useState } from "react";
import { Gull } from "./characters";
import { Icon } from "./icons";

// An invented notice and answer, so no private text ships with the page. The last claim is wrong on purpose.
const claims = [
    {
        text: "The winter timetable runs from November 1 to March 31.",
        source: { before: "From ", match: "November 1 to March 31", after: ", the harbor ferry follows its winter timetable." },
        supported: true,
        verdict: "The dates match.",
    },
    {
        text: "Boats leave the east pier every 90 minutes.",
        source: { before: "Boats leave the east pier ", match: "every 90 minutes", after: ", starting at 7:00." },
        supported: true,
        verdict: "The times match.",
    },
    {
        text: "The last crossing is at 20:00.",
        source: { before: "The last crossing is at ", match: "19:00", after: "." },
        supported: false,
        verdict: "The notice says 19:00, not 20:00.",
    },
];

/** Keeps keyboard focus in place when a source line replaces the button that opened it. */
function focusOnMount(element: HTMLElement | null) {
    element?.focus({ preventScroll: true });
}

/** Lets the reader check three claims against their source lines and catch the wrong one. */
export function Evidence() {
    // The first claim starts checked, as an example of what the button reveals.
    const [checked, setChecked] = useState([0]);
    const found = checked.some(index => !claims[index].supported);

    return (
        <>
            <ol className="claims">
                {claims.map(({ text, source, supported, verdict }, index) => (
                    <li key={text}>
                        <p id={`claim-${index}`} className="claim">{text}</p>
                        {checked.includes(index) ? (
                            <div className="proof outline-none" tabIndex={-1} ref={index === 0 ? undefined : focusOnMount}>
                                <blockquote>{source.before}<mark>{source.match}</mark>{source.after}</blockquote>
                                <p className="verdict" data-supported={supported}>
                                    <Icon name={supported ? "check" : "close"} />{verdict}
                                </p>
                            </div>
                        ) : (
                            <div>
                                <button className="outlined" aria-describedby={`claim-${index}`}
                                    onClick={() => setChecked(current => [...current, index])}>
                                    Check the notice
                                </button>
                            </div>
                        )}
                    </li>
                ))}
            </ol>
            <div className="tally" data-found={found}>
                <Gull />
                <p role="status">
                    {found ? "Found it. One wrong hour, and you’d miss the last boat."
                        : `${checked.length} of ${claims.length} checked.`}
                </p>
            </div>
            <p className="hint mt-4">A made-up notice and answer, for illustration.</p>
        </>
    );
}
