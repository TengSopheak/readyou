# UI Context

Follow the [frontend design workflow](../AGENTS.md#dependencies-and-design), starting with both `emil-design-eng` and `apple-design`.

The approved Cove design uses an ivory background, deep teal actions, a Georgia headline and system UI text. Local SVGs supply the ReadYou mark and coastal landscape. Keep the same light palette under both system color preferences. Compare the [desktop](../docs/design/Cove.png) and [mobile](../docs/design/Cove-mobile.png) references.

At `/`, choose a document, ask a suggested or typed question and expand the retrieved passages to check the answer. While a request runs, controls are disabled and a status line shows. Failures show an alert and keep the typed question for retry. Switching documents clears the prior answer. Do not add private documents or secrets to frontend data.

Below the question box, the Shoreline landing page runs in this order: how it works, a find-the-mistake claim check, a lighthouse that finds no answer, the crossing that maps where text goes, questions, a closing sign up and the footer. Sections use ivory space, Georgia headings and hairlines instead of cards. The lighthouse is the one night scene and the crossing the one full-width map. The closing scene uses `cove-dusk.svg`, which is `cove.svg` with each color multiplied by `--dusk`. Recreate it when the landscape changes.

- The ferry notice is invented and labeled as made up in both sections that use it. One of the three claims is wrong on purpose. ReadYou does not map claims to sentences, so the reader does the checking.
- The decline section asks the selected document a question it does not cover, then returns to the question box for progress and errors.
- **Log in** and **Sign up** are placeholder links without a destination, by user request. Set `accountLinks` in `frontend/app/site.tsx` when the pages exist.
- Keep copy true to current behavior. Do not invent testimonials, customers, usage numbers or pricing. The lighthouse note gives the one recorded measurement, 28 of 30, from [progress](progress-tracker.md).

Motion tells one story, a day on the cove, and the apricot highlight always marks a passage.

- The sun sets with the scroll. The boat sails only while an answer is pending, then stays where it stopped. Nothing moves at rest beyond two blinks in the first five seconds.
- One cast lives in the cove: a reading gull, a seal in the closing scene and a reader in the boat. The gull lands on the question box, looks down while the box has focus, scans while an answer is pending and hops on an error. Another hops when the reader finds the wrong claim. Reuse `Gull` from `characters.tsx` instead of drawing new mascots, keep it decorative and never let it cover text.
- The footer name is drawn as outlines that fill the screen width at every size. The gull stands on it.
- When an answer arrives, a view transition slides the question box and landscape, and the old words clear before the new ones show.
- Diagrams play once, on first view, through `Play`. Their finished state must make sense without motion.
- Text and controls never wait for an animation, except the lighthouse reply, which follows the beam after three seconds. Its replay button is hidden when motion is reduced. Reduced motion removes all of it. Browsers without scroll timelines or view transitions show the same content without that motion.
- Use CSS and the easing tokens in `globals.css`. Do not add a motion library without approval.
