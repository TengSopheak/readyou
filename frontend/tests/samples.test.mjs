import assert from "node:assert/strict";
import test from "node:test";
import { askDocument, samples, splitBold } from "../app/samples.ts";

const [essay, report] = samples;
const question = "What did the team build?";

test("posts the selected document and arbitrary question and displays only returned evidence", async t => {
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(new URL(url).pathname, "/api/ask");
        assert.equal(options.method, "POST");
        assert.equal(options.headers["Content-Type"], "application/json");
        assert.deepEqual(JSON.parse(options.body), { document: essay.file, question });
        return Response.json({
            text: "A math tutor.",
            evidence: [{ chunk: { source: essay.file, text: "a math tutor" } }],
        });
    });
    assert.deepEqual(await askDocument(essay.file, question), {
        question, answer: "A math tutor.", passages: ["a math tutor"],
    });
});

test("accepts abstention without evidence", async t => {
    t.mock.method(globalThis, "fetch", async () => Response.json({ text: "Insufficient evidence.", evidence: [] }));
    const result = await askDocument(report.file, report.unsupported);
    assert.deepEqual(result.passages, []);
    assert.equal(result.answer, "Insufficient evidence.");
});

test("rejects mismatched evidence, broken responses and provider errors without sample fallback", async t => {
    const responses = [
        Response.json({ text: "Wrong", evidence: [{ chunk: { source: report.file, text: "Wrong" } }] }),
        Response.json({ text: " ", evidence: [] }),
        Response.json({ detail: "Private error" }, { status: 504 }),
    ];
    t.mock.method(globalThis, "fetch", async () => responses.shift());
    await assert.rejects(askDocument(essay.file, question), /Invalid document evidence/);
    await assert.rejects(askDocument(essay.file, question), /Invalid server response/);
    await assert.rejects(askDocument(essay.file, essay.questions[0]), /timed out/);
});

test("splits paired Markdown bold into alternating plain and bold runs", () => {
    assert.deepEqual(splitBold("**Dana** built it.\n- **Sokvisal Kin**: design"), [
        "", "Dana", " built it.\n- ", "Sokvisal Kin", ": design",
    ]);
});

test("leaves unpaired markers, exponents and argument names as written", () => {
    for (const text of ["a**2 + b**2", "Pass **args and **kwargs.", "2 ** 3 ** 4", "An **open marker", "****"]) {
        assert.deepEqual(splitBold(text), [text]);
    }
});
