# UI Context

Follow the [frontend design workflow](../AGENTS.md#dependencies-and-design), starting with both `emil-design-eng` and `apple-design`. Use the [design quality checklist](../AGENTS.md#design-quality-and-anti-ai-slop) during implementation and review.

The home page displays only `Read You - RAG Project`. Tailwind grid utilities center the text horizontally and vertically across the dynamic viewport. There are no interactive controls.

`frontend/app/globals.css` imports Tailwind 4 with no custom theme or dark mode rules. The root layout still defines Geist font variables and a full-height flex column. The favicon lives at `frontend/app/favicon.ico`.
