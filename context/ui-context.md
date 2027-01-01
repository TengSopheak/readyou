# UI Context

Follow the [frontend design workflow](../AGENTS.md#dependencies-and-design), starting with both `emil-design-eng` and `apple-design`.

The approved Cove design uses an ivory background, deep teal actions, a Georgia headline and system UI text. Local SVGs supply the ReadYou mark and coastal landscape. Keep the same light palette under both system color preferences. Compare the [desktop](../docs/design/Cove.png) and [mobile](../docs/design/Cove-mobile.png) references.

At `/`, choose a document, ask a suggested or typed question and expand the retrieved passages to check the answer. **How it works** states that text goes to OpenAI and offers a question the document does not cover. While a request runs, controls are disabled and a status line shows. Failures show an alert and keep the typed question for retry. Switching documents clears the prior answer. Do not add private documents or secrets to frontend data.
