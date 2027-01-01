// Pass per-role model settings to the launcher and keep delegation in the main session.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { isMiniclaudeProject } from "./project.ts";

const ROLE = `When implementing a feature from a spec, follow the build-feature skill. You can build directly or delegate to agents. Intermediate reviews are optional. Follow the project rules for the final checks.`;

// Set in Pi's settings as "miniclaude": { "workerModel": "provider/model:thinking" }, and
// "reviewerModel" and "researcherModel" in the same way. Commands that Pi runs inherit its environment.
function passOnModels(settings: object) {
	const { miniclaude } = settings as { miniclaude?: Record<string, unknown> };
	for (const [name, model] of [
		["MINICLAUDE_WORKER_MODEL", miniclaude?.workerModel],
		["MINICLAUDE_REVIEWER_MODEL", miniclaude?.reviewerModel],
		["MINICLAUDE_RESEARCHER_MODEL", miniclaude?.researcherModel],
	] as const) {
		if (typeof model === "string" && model.trim()) process.env[name] = model.trim();
		else delete process.env[name];
	}
}

export default function (pi: ExtensionAPI) {
	pi.on("before_agent_start", (event, ctx) => {
		// The agents that build-feature starts get their role from their brief.
		if (process.env.MINICLAUDE_AGENT || !isMiniclaudeProject(ctx.cwd)) return;
		passOnModels(pi.getSettings());
		const { skills, sections } = event.systemPromptOptions;
		// A user can turn this skill off.
		if (sections && skills?.some((skill) => skill.name === "build-feature")) sections.miniclaude = ROLE;
	});
}
