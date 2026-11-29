import test from "node:test";
import assert from "node:assert/strict";
import { AGENT_DIRECTORY, MAIN_BRAIN, getAgentById, getAgentStatusCounts } from "../agent-registry.mjs";

test("Claude is declared as the server-side main brain", () => {
  assert.equal(MAIN_BRAIN.id, "claude");
  assert.equal(MAIN_BRAIN.vendor, "Anthropic");
  assert.deepEqual(MAIN_BRAIN.requiredServerEnvironment, ["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"]);
});

test("agent identifiers are unique and lookups are stable", () => {
  const ids = AGENT_DIRECTORY.map(agent => agent.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(getAgentById("windows-device")?.name, "Windows Agent");
  assert.equal(getAgentById("missing-agent"), null);
});

test("agent metadata does not contain credentials", () => {
  for (const agent of AGENT_DIRECTORY) {
    assert.equal(Object.hasOwn(agent, "apiKey"), false);
    assert.equal(Object.hasOwn(agent, "secret"), false);
  }
});

test("registry includes the expected existing and backend-pending skills", () => {
  const counts = getAgentStatusCounts();
  assert.equal(counts["existing-feature"], 4);
  assert.equal(counts["existing-protocol"], 3);
  assert.equal(counts["backend-required"], 2);
});
