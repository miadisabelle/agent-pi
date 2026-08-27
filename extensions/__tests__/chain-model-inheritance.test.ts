// ABOUTME: Tests that chains remain locked to the active OpenAI Codex provider.
// ABOUTME: Prevents agent config and fallback behavior from selecting another provider.

import { describe, expect, it } from "vitest";
import { providerModelString, resolveOpenAICodexModel } from "../lib/model-inheritance.ts";

describe("chain model provider lock", () => {
	it("formats the parent provider/model identifier", () => {
		expect(providerModelString({ provider: "openai-codex", id: "gpt-5.4" }))
			.toBe("openai-codex/gpt-5.4");
	});

	it("uses the active OpenAI Codex model", () => {
		expect(resolveOpenAICodexModel(
			"openai-codex/gpt-5.4",
			"openai-codex/gpt-5.3-codex",
		)).toBe("openai-codex/gpt-5.4");
	});

	it("uses the session-start Codex model when runtime metadata is absent", () => {
		expect(resolveOpenAICodexModel("", "openai-codex/gpt-5.4"))
			.toBe("openai-codex/gpt-5.4");
	});

	it("refuses a non-Codex provider instead of falling back to it", () => {
		expect(() => resolveOpenAICodexModel(
			"anthropic/claude-opus-4-6",
			"x-ai/grok-4.1-fast",
		)).toThrow("Agent chains require OpenAI Codex");
	});

	it("refuses to run without an active Codex model", () => {
		expect(() => resolveOpenAICodexModel(undefined, ""))
			.toThrow("active OpenAI Codex model");
	});
});
