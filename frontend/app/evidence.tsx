"use client";

import { useState } from "react";

// An invented document, so no private text ships with the page.
const claims = [
    "The winter timetable runs from November 1 to March 31.",
    "Boats leave the east pier every 90 minutes.",
    "Bicycles travel free after 9:30.",
];

// Each sentence names the claim it supports, if any.
const passages: { text: string; claim?: number }[][] = [
    [
        { text: "From November 1 to March 31, the harbor ferry follows its winter timetable.", claim: 0 },
        { text: "Boats leave the east pier every 90 minutes, starting at 7:00.", claim: 1 },
        { text: "The last crossing is at 19:00." },
    ],
    [
        { text: "Dogs are welcome on the open deck." },
        { text: "Bicycles travel free on any crossing after 9:30.", claim: 2 },
        { text: "Before then, each bicycle needs its own ticket." },
    ],
];

export function Evidence() {
    const [selected, setSelected] = useState(0);

    return (
        <div className="grid items-start gap-x-16 gap-y-10 min-[860px]:grid-cols-2">
            <div>
                <p className="mb-5 font-semibold">When does the winter ferry run, and can I bring a bike?</p>
                <div role="group" aria-label="Claims in the answer" className="-mx-3 grid gap-1">
                    {claims.map((claim, index) => (
                        <button key={claim} className="claim" aria-pressed={selected === index}
                            aria-describedby={`support-${index}`} onClick={() => setSelected(index)}>
                            {claim}
                        </button>
                    ))}
                </div>
            </div>
            <figure className="sheet">
                <figcaption>harbor-ferry-notice.pdf, a made-up example</figcaption>
                {passages.map((passage, index) => (
                    <p key={index}>
                        {passage.map(({ text, claim }) => (
                            <span key={text}>
                                <span id={claim === undefined ? undefined : `support-${claim}`}
                                    className="sentence" data-active={claim === selected}>
                                    {text}
                                </span>{" "}
                            </span>
                        ))}
                    </p>
                ))}
            </figure>
        </div>
    );
}
