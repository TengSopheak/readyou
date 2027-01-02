import { Play } from "./play";
import { Boat } from "./scene";

/** A boat whose sail is a page of text. */
function Ferry() {
    return (
        <div className="lane">
            <Boat className="ferry">
                <path d="M4-44H15M4-36H18M4-28H20" stroke="#8fb3ae" strokeWidth="2.5" />
            </Boat>
        </div>
    );
}

/** Maps which text leaves this computer for OpenAI, what comes back and what each side keeps. */
export function Crossing() {
    return (
        <Play className="map">
            <div className="shore near">
                <svg className="coast" viewBox="0 0 44 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 0H26C40 10 12 20 20 32S42 50 28 62S8 78 22 88S32 97 32 100H0Z" />
                </svg>
                <h3>Your computer</h3>
                <dl>
                    <dt>This page</dt>
                    <dd>Shows your question, the answer and its passages. Reload and they are gone.</dd>
                    <dt>The ReadYou service</dt>
                    <dd>Holds a searchable copy of the document in memory. It is gone when the service stops.</dd>
                </dl>
            </div>
            <dl className="water">
                <div>
                    <dt>Crosses to OpenAI</dt>
                    <dd>The document’s text, your question and the passages found for it<Ferry /></dd>
                </div>
                <div className="returning">
                    <dt>Comes back</dt>
                    <dd>The searchable form of the text, then the answer<Ferry /></dd>
                </div>
            </dl>
            <div className="shore far">
                <svg className="coast" viewBox="0 0 44 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M44 0H20C6 12 34 22 24 36S4 54 18 66S36 82 22 92S14 98 14 100H44Z" />
                </svg>
                <h3>OpenAI</h3>
                <dl>
                    <dt>An outside service</dt>
                    <dd>Makes the text searchable and writes the answer. Its own data policies apply.</dd>
                </dl>
            </div>
        </Play>
    );
}
