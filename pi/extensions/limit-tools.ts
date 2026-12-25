// Limits an agent to the tools in MINICLAUDE_TOOLS, which pi/scripts/agent.sh sets for the
// agents that may not change anything. Paseo has no option for this.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	const allowed = process.env.MINICLAUDE_TOOLS?.split(",").filter(Boolean) ?? [];
	if (!allowed.length) return;

	pi.on("before_agent_start", () => pi.setActiveTools(allowed));
	// Also stops tools that another extension turns on later.
	pi.on("tool_call", (event) => {
		if (!allowed.includes(event.toolName)) {
			return { block: true, reason: `This agent may only use these tools: ${allowed.join(", ")}.` };
		}
	});
}
