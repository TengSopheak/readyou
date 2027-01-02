import type { ReactNode } from "react";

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

export function SiteFooter() {
    return (
        <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <Brand />
            <nav aria-label="Footer" className="-mx-[10px] flex flex-wrap">
                <SectionLinks />
                <LogIn />
                <AccountLink to="signup" className="quiet">Sign up</AccountLink>
            </nav>
        </footer>
    );
}
