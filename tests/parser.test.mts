import assert from "node:assert/strict";
import test from "node:test";

import { parseExpenseText } from "../lib/parser.ts";

const ALICE = "11111111-1111-4111-8111-111111111111";
const BOB = "22222222-2222-4222-8222-222222222222";

const input = {
  text: "I paid 900 for dinner with Bob",
  payerId: ALICE,
  payerLabel: "Alice",
  subgroupName: "Friday dinner",
  members: [{ id: ALICE, label: "Alice" }, { id: BOB, label: "Bob" }],
};

// a canned OpenAI-style tool-call response, recording the URL it was sent to
function fakeProvider(argumentsJson: object) {
  const calls: string[] = [];
  globalThis.fetch = (async (url: string) => {
    calls.push(String(url));
    const body = { choices: [{ message: { tool_calls: [{ function: { arguments: JSON.stringify(argumentsJson) } }] } }] };
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
  return calls;
}

test("parses the tool call into an expense", async () => {
  process.env.OPENAI_API_KEY = "test";
  delete process.env.OPENAI_BASE_URL;
  const calls = fakeProvider({ payer_id: ALICE, total_amount_paise: 90000, description: "Dinner", split_type: "equal", participant_ids: [ALICE, BOB] });
  const result = await parseExpenseText(input);
  assert.equal(result.total_amount_paise, 90000);
  assert.deepEqual(result.participant_ids, [ALICE, BOB]);
  assert.deepEqual(calls, ["https://api.openai.com/v1/chat/completions"]);
});

test("OPENAI_BASE_URL sends the request to another OpenAI-compatible server", async () => {
  process.env.OPENAI_API_KEY = "ollama";
  process.env.OPENAI_BASE_URL = "http://localhost:11434/v1/";
  const calls = fakeProvider({ clarification_needed: "Who shared the dinner?" });
  await parseExpenseText(input);
  assert.deepEqual(calls, ["http://localhost:11434/v1/chat/completions"]);
});

test("rejects arguments outside the schema", async () => {
  process.env.OPENAI_API_KEY = "test";
  fakeProvider({ total_amount_paise: 900.5 });
  await assert.rejects(parseExpenseText(input));
});
