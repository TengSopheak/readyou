import assert from "node:assert/strict";
import test from "node:test";
import { findExample, samples } from "../app/samples.ts";

test("sample questions return the selected document's answer and quotation", () => {
    for (const sample of samples) {
        for (const example of sample.examples) {
            const question = example.question.toUpperCase().replace(/\?$/, "");
            assert.deepEqual(findExample(sample, question), example);
            assert.ok(example.quote.trim());
        }
    }
});

test("unmatched and unsupported questions never borrow another document's evidence", () => {
    const [essay, report] = samples;
    const unsupported = findExample(report, report.unsupported);
    assert.match(unsupported.answer, /enough information/);
    assert.equal(unsupported.quote, undefined);
    const unrelated = findExample(report, essay.examples[0].question);
    assert.match(unrelated.answer, /sample questions/);
    assert.equal(unrelated.quote, undefined);
});
