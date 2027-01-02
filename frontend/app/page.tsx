import { Ask, AskUnsupported } from "./ask";
import { DataFlow, DeclineChart, StepDiagram } from "./diagrams";
import { Evidence } from "./evidence";
import { Icon } from "./icons";
import { Scene } from "./scene";
import { SignUp, SiteFooter, SiteHeader } from "./site";

const steps = [
    {
        title: "Choose a document",
        text: "Each question uses only the document you pick.",
    },
    {
        title: "Ask in your own words",
        text: "ReadYou searches the text for up to five passages that fit your question.",
    },
    {
        title: "Check the passages",
        text: "The answer comes with the passages it was written from. Open them and read for yourself.",
    },
];

const dataUse = [
    {
        title: "Sent to OpenAI",
        text: "The document’s text, to make it searchable. Then your question and the passages found for it, to write the answer. OpenAI’s own data policies apply.",
    },
    {
        title: "Held in memory",
        text: "The searchable copy of the document. It is gone when the ReadYou service stops.",
    },
    {
        title: "Not saved by ReadYou",
        text: "Your questions and answers. Reload this page and they are gone.",
    },
];

const questions = [
    {
        question: "Can I use my own document?",
        answer: "Not on this page yet. You can try the two sample documents. Uploading is planned but not built.",
    },
    {
        question: "Which files can ReadYou read?",
        answer: "PDF and Word files. Both samples here are Word documents.",
    },
    {
        question: "Does it work with scanned pages?",
        answer: "No. ReadYou reads text that is already in the file. It can’t recognize words inside an image, so a scan without a text layer has nothing to search.",
    },
    {
        question: "Can an answer be wrong?",
        answer: "Yes. The model can misread a passage, or answer when it should decline. Check the retrieved passages before you rely on an answer.",
    },
    {
        question: "Does it remember my last question?",
        answer: "No. Each question is answered on its own, so include any detail it needs.",
    },
    {
        question: "Do I need an account?",
        answer: "No. Both sample documents work without one.",
    },
];

export default function Home() {
    return (
        <>
            <SiteHeader />
            <main>
                <Ask>
                    <section id="how-it-works" className="section">
                        <h2>How it works</h2>
                        <ol className="mt-12 grid gap-x-10 gap-y-9 min-[760px]:grid-cols-3">
                            {steps.map((step, index) => (
                                <li key={step.title}>
                                    <StepDiagram step={index} />
                                    <h3><span className="step" aria-hidden="true">{index + 1}</span>{step.title}</h3>
                                    <p className="mt-2 max-w-[36ch] text-[var(--sub)]">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <div className="bg-[#eff5f1]">
                        <section className="section">
                            <h2>Check each claim against the source</h2>
                            <p className="intro mb-12">
                                ReadYou gives you the passages. Matching a claim to its sentence is your part.
                                Select a claim to see where it came from.
                            </p>
                            <Evidence />
                        </section>
                    </div>

                    <section className="section">
                        <div className="grid items-center gap-x-16 gap-y-12 min-[860px]:grid-cols-2">
                            <div>
                                <h2>Not in the document? It should say so</h2>
                                <p className="intro mb-7">
                                    ReadYou is told to decline when the passages don’t support an answer.
                                    It can still miss, so check these replies too. Try a question the sample doesn’t cover.
                                </p>
                                <AskUnsupported />
                            </div>
                            <figure>
                                <p className="font-semibold">How much is a monthly ferry pass?</p>
                                <blockquote className="reply">
                                    I don’t have enough information in the provided sources to answer.
                                </blockquote>
                                <figcaption>The ferry notice never mentions passes.</figcaption>
                            </figure>
                        </div>
                        <div className="mt-14 border-t border-[var(--edge)] pt-10">
                            <DeclineChart />
                        </div>
                    </section>

                    <section id="privacy" className="section">
                        <h2>Where your text goes</h2>
                        <DataFlow />
                        <dl className="mt-10">
                            {dataUse.map(item => (
                                <div key={item.title} className="grid gap-x-16 gap-y-1 border-t border-[var(--edge)] py-6 last:border-b min-[760px]:grid-cols-[1fr_2fr]">
                                    <dt className="font-semibold">{item.title}</dt>
                                    <dd className="max-w-[62ch] text-[var(--sub)]">{item.text}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section id="questions" className="section grid gap-x-16 gap-y-9 min-[860px]:grid-cols-[1fr_2fr]">
                        <h2>Questions</h2>
                        <div>
                            {questions.map(item => (
                                <details key={item.question} className="faq">
                                    <summary>{item.question}<Icon name="down" /></summary>
                                    <p className="max-w-[62ch] pt-1 pb-6 text-[var(--sub)]">{item.answer}</p>
                                </details>
                            ))}
                        </div>
                    </section>

                    <section className="dusk">
                        <h2>Read with the source beside you</h2>
                        <p className="mt-4 mb-8 text-lg">Try a sample document now. No account needed.</p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <SignUp />
                            <a className="action quiet" href="#ask">Ask a question</a>
                        </div>
                        <Scene />
                    </section>
                </Ask>
            </main>
            <SiteFooter />
        </>
    );
}
