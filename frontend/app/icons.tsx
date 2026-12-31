const symbols = {
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.1 2.5c-1.3.7-1.4 1.1-1.4 2M12 16.9v.1"/></>,
    down: <path d="m6 9 6 6 6-6"/>,
    file: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-4-4Zm0 0v5h4M8 12h8m-8 4h6"/>,
    up: <path d="M12 20V4m-7 7 7-7 7 7"/>,
    back: <path d="M20 12H4m7-7-7 7 7 7"/>,
    diagonal: <path d="M6 18 18 6M6 6h12v12"/>,
    close: <path d="M6 6l12 12M18 6 6 18"/>,
    check: <path d="m4 13 5 5L20 6"/>,
};

export function Icon({ name }: { name: keyof typeof symbols }) {
    return (
        <svg className="size-[19px] shrink-0" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            {symbols[name]}
        </svg>
    );
}
