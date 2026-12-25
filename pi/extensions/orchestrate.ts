// Tells the main session to build larger features with workers, and passes the models set for
// workers and reviewers on to pi/scripts/agent.sh. Pi reads the project's AGENTS.md like the
// other tools do, so what differs in Pi is added here instead of in a second copy of that file.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { isMiniclaudeProject } from "./project.ts";

const ROLE = `When you implement a feature whose spec has three or more Build Order steps, you are its orchestrator: use the build-feature skill, which has separate agents write and review the code, so this conversation stays small. AGENTS.md still says how each step is built. Build smaller features, bug fixes, refactors and other work yourself, and larger features too when the user asks you to.`;

// Set in Pi's settings as "miniclaude": { "workerModel": "provider/model:thinking" }, and
// "reviewerModel" in the same way. Commands that Pi runs inherit its environment.
function passOnModels(settings: object) {
	const { miniclaude } = settings as { miniclaude?: Record<string, unknown> };
	for (const [name, model] of [
		["MINICLAUDE_WORKER_MODEL", miniclaude?.workerModel],
		["MINICLAUDE_REVIEWER_MODEL", miniclaude?.reviewerModel],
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
