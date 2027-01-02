import { Ask } from "./ask";
import { Lookout, Seal } from "./characters";
import { Crossing } from "./crossing";
import { StepDiagram } from "./diagrams";
import { Evidence } from "./evidence";
import { Icon } from "./icons";
import { Lighthouse } from "./lighthouse";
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
                        <ol className="steps mt-12 grid gap-x-10 gap-y-9 min-[760px]:grid-cols-3">
                            {steps.map((step, index) => (
                                <li key={step.title}>
                                    <StepDiagram step={index} />
                                    <h3><span className="step" aria-hidden="true">{index + 1}</span>{step.title}</h3>
                                    <p className="mt-2 text-[var(--sub)] min-[760px]:max-w-[36ch]">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section className="section">
                        <h2>Check each claim against the source</h2>
                        <p className="intro">
                            An answer can read well and still get a detail wrong. One of these three doesn’t
                            match the ferry notice. Can you find it?
                        </p>
                        <Evidence />
                    </section>

                    <div className="night">
                        <section className="section">
                            <h2>Not in the document? It should say so</h2>
                            <p className="intro">
                                ReadYou is told to decline when the passages don’t support an answer.
                            </p>
                            <Lighthouse />
                        </section>
                    </div>

                    <section id="privacy" className="crossing">
                        <div className="section">
                            <h2>Where your text goes</h2>
                            <p className="intro">
                                Some of it leaves your computer. Here is what crosses, and what stays.
                            </p>
                        </div>
                        <Crossing />
                        <p className="kept">ReadYou doesn’t save your questions or answers.</p>
                    </section>

                    <section id="questions" className="section grid gap-x-16 gap-y-9 min-[860px]:grid-cols-[1fr_2fr]">
                        <div className="asking">
                            <h2>Questions</h2>
                            <Lookout />
                        </div>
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
                        <Seal />
                    </section>
                </Ask>
            </main>
            <SiteFooter />
        </>
    );
}
