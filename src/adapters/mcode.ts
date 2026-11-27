// MiniMax Code (mcode) 0.7.10 user hooks (~/.minimax/hooks.json) send the Claude hook shape with the native tool names the
// model sees (bash, read, grep, web_fetch, write, edit) and read the Claude hookSpecificOutput reply (live check). An MCP tool
// is mcp__<server>__<tool>. tool_response is {content: [blocks], details}; the blocks are the output the model sees.
// No replace field is used.
import type { CanonicalHookEvent, Decision, HookOutput } from "../core/contracts/types.ts";
import { decodeClaudeShape, encodeClaudeShape } from "./claude-code.ts";

export const TOOL_NAME_PREFIX = "mcp__context-mode__";

type Source = NonNullable<CanonicalHookEvent["source"]>;
const MCODE_SOURCES: Readonly<Record<string, Source>> = { startup: "startup", resume: "resume", clear: "clear", compact: "compact" };

const NATIVE_TO_CANONICAL: Readonly<Record<string, string>> = {
  bash: "Bash",
  read: "Read",
  grep: "Grep",
  web_fetch: "WebFetch",
  write: "Write",
  edit: "Edit",
};

export function decode(raw: unknown): CanonicalHookEvent {
  let p = raw;
  const resp = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>).tool_response : undefined;
  if (typeof resp === "object" && resp !== null && Array.isArray((resp as { content?: unknown }).content)) {
    p = { ...(raw as Record<string, unknown>), tool_response: (resp as { content: unknown[] }).content };
  }
  const ev = decodeClaudeShape(p, "mcode", TOOL_NAME_PREFIX, MCODE_SOURCES);
  if (ev.tool !== undefined && Object.hasOwn(NATIVE_TO_CANONICAL, ev.tool.name)) ev.tool.canonicalName = NATIVE_TO_CANONICAL[ev.tool.name];
  return ev;
}

export function encode(ev: CanonicalHookEvent, d: Decision, _extra?: string): HookOutput {
  return encodeClaudeShape(ev, d, false);
}
