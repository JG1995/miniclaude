// Keeps Pi from reading or writing .env files; .env.example stays readable.
//
// template/.claude/settings.json and template/.codex/config.toml do this per
// project. A Pi package is active everywhere, so this looks for the project's
// .wiki/INDEX.md instead. Pi has no sandbox: this stops the agent from opening
// the file by accident, not a script or command that goes around it.

import { existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const REASON =
	"miniclaude keeps .env files private in this project. Use .env.example, or ask the user to do this step.";

const FILE_COMMANDS = new Set(
	(
		"cat tac nl head tail less more bat cut sort uniq diff strings xxd od hexdump base64 " +
		"cp mv tee source ."
	).split(" "),
);
// Their first argument is a pattern or a script, not a file.
const PATTERN_COMMANDS = new Set("grep egrep fgrep rg sed awk".split(" "));

function isMiniclaudeProject(cwd: string): boolean {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (existsSync(join(dir, ".wiki", "INDEX.md"))) return true;
		if (dir === dirname(dir)) return false;
	}
}

// Also matches shell patterns that reach the file, such as `.env*`.
function isEnvFile(path: string): boolean {
	const name = basename(path.replace(/^@/, "")).toLowerCase();
	return /^\.env($|[.*?[{])/.test(name) && name !== ".env.example";
}

// Reads each simple command on its own, so a .env that is only mentioned, such
// as in a commit message, does not block the command.
function commandOpensEnvFile(command: string): boolean {
	return command.split(/[;|&\n()`]+/).some((part) => {
		const words = part
			.replace(/\d*[<>]+/g, " > ")
			.split(/[\s'"]+/)
			.filter(Boolean);
		if (words.some((word, i) => words[i - 1] === ">" && isEnvFile(word))) return true;

		const start = words.findIndex((word) => word !== "sudo" && !/^\w+=/.test(word));
		const program = basename(words[start] ?? "");
		const args = words.slice(start + 1).filter((word) => !word.startsWith("-"));
		if (PATTERN_COMMANDS.has(program)) {
			// An empty pattern leaves only the file.
			return (args.length > 1 ? args.slice(1) : args).some(isEnvFile);
		}
		return FILE_COMMANDS.has(program) && args.some(isEnvFile);
	});
}

export default function (pi: ExtensionAPI) {
	pi.on("tool_call", (event, ctx) => {
		const { path, command } = event.input as { path?: unknown; command?: unknown };
		const opensEnvFile =
			(typeof path === "string" && isEnvFile(path)) ||
			(event.toolName === "bash" && typeof command === "string" && commandOpensEnvFile(command));
		if (opensEnvFile && isMiniclaudeProject(ctx.cwd)) return { block: true, reason: REASON };
	});

	// A search of a folder can still reach .env: a glob such as `*` overrides .gitignore.
	pi.on("tool_result", (event, ctx) => {
		if (event.toolName !== "grep" || !isMiniclaudeProject(ctx.cwd)) return;
		let removed = false;
		const content = event.content.map((item) => {
			if (item.type !== "text") return item;
			const lines = item.text.split("\n");
			// Matches read `path:12: text`, and the lines around them `path-12- text`.
			const kept = lines.filter((line) => {
				const path = /^(.*?)(?::\d+: |-\d+- )/.exec(line)?.[1];
				return path === undefined || !isEnvFile(path);
			});
			if (kept.length === lines.length) return item;
			removed = true;
			return { ...item, text: [...kept, "[Matches in .env files left out by miniclaude]"].join("\n") };
		});
		if (removed) return { content };
	});
}
