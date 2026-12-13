#!/usr/bin/env node
/**
 * Workers Builds still defaults to `npx wrangler deploy` / `npx wrangler preview`.
 * @astrojs/cloudflare v15 writes Vite plugin v2 output that Wrangler cannot
 * publish. This bin is the `wrangler` package so those dashboard commands
 * reach `cf` instead.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const cfBin = join(process.cwd(), "node_modules", ".bin", "cf");
const cf = existsSync(cfBin) ? cfBin : "cf";

function mapFlags(flags) {
	const out = [];
	for (let i = 0; i < flags.length; i++) {
		const flag = flags[i];
		if (flag === "--env" || flag === "-e") {
			out.push("--mode", flags[++i]);
			continue;
		}
		if (flag.startsWith("--env=")) {
			out.push(`--mode=${flag.slice("--env=".length)}`);
			continue;
		}
		out.push(flag);
	}
	return out;
}

function run(cfArgs) {
	const child = spawn(cf, cfArgs, { stdio: "inherit", env: process.env });
	child.on("error", (error) => {
		console.error(error);
		process.exit(1);
	});
	child.on("exit", (code, signal) => {
		if (signal) {
			process.kill(process.pid, signal);
			return;
		}
		process.exit(code ?? 1);
	});
}

const [command, ...rest] = args;

if (command === "deploy") {
	run(["deploy", ...mapFlags(rest)]);
} else if (command === "preview") {
	run(["previews", "deploy", ...mapFlags(rest)]);
} else if (command === "versions" && rest[0] === "upload") {
	run(["workers", "versions", "create", ...mapFlags(rest.slice(1))]);
} else {
	console.error(
		"This project deploys with cf. Workers Builds should run `npx wrangler deploy` or `npx wrangler preview`, which this shim maps to `cf deploy` and `cf previews deploy`.",
	);
	process.exit(1);
}
