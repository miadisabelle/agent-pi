// ABOUTME: Resolves chain models without allowing a subprocess to switch providers.
// ABOUTME: Agent chains are locked to the active OpenAI Codex model.

export interface ProviderModelRef {
	provider?: unknown;
	id?: unknown;
}

/** Convert Pi's runtime model reference to its provider/model CLI identifier. */
export function providerModelString(model: ProviderModelRef | null | undefined): string {
	if (typeof model?.provider !== "string" || typeof model.id !== "string") return "";
	if (!model.provider || !model.id) return "";
	return `${model.provider}/${model.id}`;
}

const OPENAI_CODEX_PREFIX = "openai-codex/";

/**
 * Resolve a chain worker model while enforcing the package's provider lock.
 * The current runtime model wins; the session-start model is only a fallback
 * for Pi contexts that omit model metadata. Any non-Codex model is refused.
 */
export function resolveOpenAICodexModel(
	activeModel: string | null | undefined,
	launchModel: string | null | undefined,
): string {
	for (const model of [activeModel, launchModel]) {
		if (model?.startsWith(OPENAI_CODEX_PREFIX) && model.length > OPENAI_CODEX_PREFIX.length) {
			return model;
		}
	}

	const detected = activeModel || launchModel;
	throw new Error(
		detected
			? `Agent chains require OpenAI Codex; refusing model "${detected}".`
			: "Agent chains require an active OpenAI Codex model.",
	);
}
