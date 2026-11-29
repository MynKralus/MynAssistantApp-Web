import test from "node:test";
import assert from "node:assert/strict";
import { AGENT_DIRECTORY, MAIN_BRAIN, getAgentById } from "../agent-registry.mjs";

const EXPECTED_AGENT_IDS = [
  "weather", "gmail", "calendar", "drive", "search", "maps",
  "finance", "news", "sports", "windows", "android"
];

test("Claude is the declared main brain and credentials remain server-only", () => {
  assert.equal(MAIN_BRAIN.id, "claude");
  assert.equal(MAIN_BRAIN.vendor, "Anthropic");
  assert.deepEqual(MAIN_BRAIN.requiredServerEnvironment, ["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"]);
});

test("the registry contains exactly the eleven user-selected agents in order", () => {
  assert.deepEqual(AGENT_DIRECTORY.map(agent => agent.id), EXPECTED_AGENT_IDS);
  assert.equal(new Set(AGENT_DIRECTORY.map(agent => agent.id)).size, 11);
});

test("each selected agent has a provider and a usable description", () => {
  for (const agent of AGENT_DIRECTORY) {
    assert.ok(agent.name.length > 0);
    assert.ok(agent.provider.length > 0);
    assert.ok(agent.description.length > 10);
  }
});

test("agent lookup is stable and unknown IDs return null", () => {
  assert.equal(getAgentById("windows")?.name, "Windows Agent");
  assert.equal(getAgentById("gmail")?.provider, "Gmail API");
  assert.equal(getAgentById("not-a-real-agent"), null);
});

test("public agent metadata never contains provider secrets", () => {
  const serialized = JSON.stringify({ MAIN_BRAIN, AGENT_DIRECTORY });
  assert.doesNotMatch(serialized, /sk-[A-Za-z0-9]{16,}/);
  for (const agent of AGENT_DIRECTORY) {
    assert.equal(Object.hasOwn(agent, "apiKey"), false);
    assert.equal(Object.hasOwn(agent, "secret"), false);
    assert.equal(Object.hasOwn(agent, "accessToken"), false);
    assert.equal(Object.hasOwn(agent, "refreshToken"), false);
  }
});
