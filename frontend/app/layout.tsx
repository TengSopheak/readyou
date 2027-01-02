import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "ReadYou — Ask your documents",
    description: "Explore sample questions and read the original passage alongside each answer.",
    icons: { icon: "/readyou.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" data-scroll-behavior="smooth">
            <body className="antialiased">{children}</body>
        </html>
    );
}
