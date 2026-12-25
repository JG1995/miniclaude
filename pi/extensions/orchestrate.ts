// Tells the main session to build larger features with workers, and which models
// the workers and reviewers run on. Pi reads the project's AGENTS.md like the other tools do, so what
// differs in Pi is added here instead of in a second copy of that file.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { isMiniclaudeProject } from "./project.ts";

const ROLE = `When you implement a feature whose spec has three or more Build Order steps, you are its orchestrator: use the build-feature skill, which has separate agents write and review the code, so this conversation stays small. AGENTS.md still says how each step is built. Build smaller features, bug fixes, refactors and other work yourself, and larger features too when the user asks you to.`;

// Set in Pi's settings as "miniclaude": { "workerModel": "provider/model:thinking" },
// and "reviewerModel" in the same way.
function modelLines(settings: object): string[] {
	const { miniclaude } = settings as { miniclaude?: Record<string, unknown> };
	return [
		["Worker model", miniclaude?.workerModel],
		["Reviewer model", miniclaude?.reviewerModel],
	].flatMap(([label, model]) =>
		typeof model === "string" && model.trim() ? [`${label}: ${model.trim()}`] : [],
	);
}

export default function (pi: ExtensionAPI) {
	pi.on("before_agent_start", (event, ctx) => {
		// The agents that build-feature starts get their role from their brief.
		if (process.env.MINICLAUDE_AGENT || !isMiniclaudeProject(ctx.cwd)) return;
		const { skills, sections } = event.systemPromptOptions;
		// The checkers run without skills, and a user can turn this one off.
		if (!sections || !skills?.some((skill) => skill.name === "build-feature")) return;
		sections.miniclaude = [ROLE, ...modelLines(pi.getSettings())].join("\n\n");
	});
}
