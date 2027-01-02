import type { ReactNode } from "react";
import { Gull } from "./characters";
import { Play } from "./play";

// Account pages do not exist yet. Set each destination here once they do.
const accountLinks: { login?: string; signup?: string } = {};

/** An account call to action. Without a destination it renders as an HTML placeholder link. */
function AccountLink({ to, className, children }: {
    to: keyof typeof accountLinks;
    className: string;
    children: ReactNode;
}) {
    const href = accountLinks[to];
    return (
        <a className={`action ${className}`} href={href} role="link" aria-disabled={href ? undefined : true}>
            {children}
        </a>
    );
}

export function LogIn() {
    return <AccountLink to="login" className="quiet">Log in</AccountLink>;
}

export function SignUp() {
    return <AccountLink to="signup" className="solid">Sign up</AccountLink>;
}

export function Mark() {
    return <span className="size-[35px] shrink-0 bg-[url(/readyou.svg)] bg-cover" aria-hidden="true" />;
}

function Brand() {
    return (
        <div className="brand inline-flex items-center gap-[9px] font-bold tracking-[-0.055em]">
            <Mark />ReadYou
        </div>
    );
}

function SectionLinks() {
    return (
        <>
            <a className="action quiet" href="#how-it-works">How it works</a>
            <a className="action quiet" href="#privacy">Privacy</a>
            <a className="action quiet" href="#questions">Questions</a>
        </>
    );
}

export function SiteHeader() {
    return (
        <header className="flex items-center justify-between gap-2">
            <Brand />
            <div className="flex items-center gap-1">
                <nav aria-label="Page sections" className="mr-3 flex max-[760px]:hidden">
                    <SectionLinks />
                </nav>
                <LogIn />
                <SignUp />
            </div>
        </header>
    );
}

// Drawn as outlines, so the name fills the screen width whatever fonts a device has.
const letters = [
    "M0 0H41A31 31 0 0 1 53 59.6L76 100H48L27 62H25V100H0ZM25 21V42H39A10.5 10.5 0 0 0 39 21Z",
    "M83 0H140V21H108V39H136V60H108V79H140V100H83Z",
    "M171 0H201L230 100H204L199 81H173L168 100H142ZM178 61H194L186 30Z",
    "M235 0H266A50 50 0 0 1 266 100H235ZM260 21V79H265A26 29 0 0 0 265 21Z",
    "M315 0H343L357 36L371 0H399L369.5 61V100H344.5V61Z",
    "M446 -1.5A50 51.5 0 0 1 446 101.5A50 51.5 0 0 1 446 -1.5ZM446 20.5A24.5 29.5 0 0 0 446 79.5A24.5 29.5 0 0 0 446 20.5Z",
    "M503 0H528V62C528 74 533 79.5 541 79.5S554 74 554 62V0H579V62C579 88 564 101.5 541 101.5S503 88 503 62Z",
];

/** The project name across the full screen width, with the gull standing on it. */
function Wordmark() {
    return (
        <Play className="wordmark">
            <Gull />
            <svg viewBox="-8 -1.5 595 103" role="img" aria-label="ReadYou">
                {letters.map(outline => <path key={outline} className="letter" fillRule="evenodd" d={outline} />)}
            </svg>
        </Play>
    );
}

export function SiteFooter() {
    return (
        <footer>
            <Wordmark />
            <nav aria-label="Footer">
                <div><SectionLinks /></div>
                <div>
                    <LogIn />
                    <AccountLink to="signup" className="quiet">Sign up</AccountLink>
                </div>
            </nav>
        </footer>
    );
}
