import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// A Pi package is active everywhere, so its extensions look for the project's
// .wiki/INDEX.md before they do anything.
export function isMiniclaudeProject(cwd: string): boolean {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (existsSync(join(dir, ".wiki", "INDEX.md"))) return true;
		if (dir === dirname(dir)) return false;
	}
}
