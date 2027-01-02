import { Play } from "./play";

/** Lines of text on a drawn page, spaced 13 units apart. */
function Lines({ x, y, widths }: { x: number; y: number; widths: number[] }) {
    return widths.map((width, index) => (
        <rect key={index} className="line" x={x} y={y + index * 13} width={width} height="4" rx="2" />
    ));
}

function ChooseDiagram() {
    return (
        <svg viewBox="0 0 300 170">
            <g transform="rotate(-7 88 104)">
                <rect className="paper" x="42" y="48" width="88" height="112" rx="4" />
                <Lines x={54} y={64} widths={[50, 62, 56, 62, 40, 58]} />
            </g>
            <g transform="rotate(7 212 104)">
                <rect className="paper" x="170" y="48" width="88" height="112" rx="4" />
                <Lines x={182} y={64} widths={[58, 44, 62, 52, 62, 36]} />
            </g>
            <g className="picked">
                <rect className="paper chosen" x="104" y="20" width="92" height="118" rx="4" />
                <Lines x={117} y={38} widths={[42, 66, 58, 66, 50, 62, 34]} />
            </g>
        </svg>
    );
}

function FindDiagram() {
    return (
        <svg viewBox="0 0 300 170">
            <rect className="paper" x="62" y="56" width="176" height="106" rx="4" />
            <rect className="match" x="74" y="78" width="146" height="12" rx="2" />
            <rect className="match" x="74" y="104" width="118" height="12" rx="2" />
            <rect className="match" x="74" y="143" width="132" height="12" rx="2" />
            <Lines x={78} y={69} widths={[120, 138, 104, 110, 134, 92, 124]} />
            <rect className="paper" x="34" y="10" width="232" height="34" rx="12" />
            <rect className="typed" x="50" y="25" width="128" height="4" rx="2" />
            <circle className="dot" cx="249" cy="27" r="9" />
        </svg>
    );
}

function CheckDiagram() {
    return (
        <svg viewBox="0 0 300 170">
            <rect className="paper" x="12" y="38" width="120" height="86" rx="12" />
            <rect className="match" x="24" y="74" width="92" height="12" rx="2" />
            <Lines x={28} y={52} widths={[74, 88]} />
            <Lines x={28} y={78} widths={[84, 62, 78]} />
            <rect className="paper" x="176" y="12" width="112" height="148" rx="4" />
            <rect className="match" x="188" y="102" width="88" height="12" rx="2" />
            <Lines x={192} y={28} widths={[56, 80, 70, 80, 48, 74, 80, 66, 78, 40]} />
            <path className="link" pathLength="1" d="M118 80C154 80 150 108 186 108" />
        </svg>
    );
}

/** One drawing for each step on the page, in the same order. */
const stepDiagrams = [ChooseDiagram, FindDiagram, CheckDiagram];

export function StepDiagram({ step }: { step: number }) {
    const Diagram = stepDiagrams[step];
    return <div className="drawing" aria-hidden="true"><Play><Diagram /></Play></div>;
}

/** Shows which parts of a question leave this computer, and what comes back. */
export function DataFlow() {
    return (
        <figure>
            <Play className="flow">
                <div className="stop"><strong>This page</strong><span>Your browser</span></div>
                <div className="route">
                    <span>Your question</span>
                    <i className="track" aria-hidden="true"><b className="packet" /><b className="packet back" /></i>
                    <span>Answer and passages</span>
                </div>
                <div className="stop"><strong>ReadYou</strong><span>On the same computer</span></div>
                <div className="route away">
                    <span>Document text, question, passages</span>
                    <i className="track" aria-hidden="true"><b className="packet" /><b className="packet back" /></i>
                    <span>Answer</span>
                </div>
                <div className="stop outside"><strong>OpenAI</strong><span>Outside service</span></div>
            </Play>
        </figure>
    );
}

// Measured locally on 2027-01-01, recorded in context/progress-tracker.md.
const declined = 28;
const tries = 30;

/** Unit chart of how often ReadYou declined with its exact wording. */
export function DeclineChart() {
    return (
        <figure className="grid items-center gap-x-16 gap-y-6 min-[860px]:grid-cols-2">
            <figcaption className="order-last min-[860px]:order-first">
                <strong>{declined} of {tries} tries declined in those words</strong>
                One small local test on January 1, 2027. The other {tries - declined} replies didn’t match, which is why checking matters.
            </figcaption>
            <Play>
                <div className="tries" role="img" aria-label={`${declined} of ${tries} tries declined with the exact reply`}>
                    {Array.from({ length: tries }, (_, index) => (
                        <span key={index} data-declined={index < declined}
                            style={{ animationDelay: `${Math.round(Math.sqrt(index) * 90)}ms` }} />
                    ))}
                </div>
            </Play>
        </figure>
    );
}
