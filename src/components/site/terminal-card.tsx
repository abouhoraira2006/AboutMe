"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Terminal as TerminalIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackGlassPointer } from "./glass";
import { useLocale } from "./providers";

type HistoryEntry =
  | { key: number; type: "preset"; id: string; cmdText: string }
  | { key: number; type: "help"; cmdText: string }
  | { key: number; type: "unknown"; cmdText: string };

const ARABIC_RE = /[\u0600-\u06FF]/;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/^\$\s*/, "").toLowerCase();
}

export function TerminalCard() {
  const { t, dir } = useLocale();
  const term = t.terminal;
  const commands = term.commands;

  const defaultCmd = commands[0] ?? { id: "whoami", cmd: "whoami", label: "whoami", lines: [] };

  const [history, setHistory] = useState<HistoryEntry[]>([
    { key: 1, type: "preset", id: defaultCmd.id, cmdText: defaultCmd.cmd },
  ]);
  const [activeId, setActiveId] = useState<string>(defaultCmd.id);
  const [input, setInput] = useState("");
  const [cmdLog, setCmdLog] = useState<string[]>([defaultCmd.cmd]);
  const [cmdCursor, setCmdCursor] = useState<number>(-1);

  const nextKeyRef = useRef(2);
  const viewportRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [history]);

  const appendEntry = (entry: Omit<HistoryEntry, "key"> & { key?: never }) => {
    const key = nextKeyRef.current++;
    setHistory((prev) => [...prev.slice(-15), { ...entry, key } as HistoryEntry]);
  };

  const runPreset = (id: string, cmdText: string) => {
    setActiveId(id);
    appendEntry({ type: "preset", id, cmdText });
    setCmdLog((prev) => [...prev.slice(-19), cmdText]);
    setCmdCursor(-1);
  };

  const resetTerminal = () => {
    setActiveId(defaultCmd.id);
    setHistory([
      {
        key: nextKeyRef.current++,
        type: "preset",
        id: defaultCmd.id,
        cmdText: defaultCmd.cmd,
      },
    ]);
    setInput("");
    setCmdCursor(-1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;

    const normalized = normalizeCommand(raw);
    setCmdLog((prev) => [...prev.slice(-19), raw]);
    setCmdCursor(-1);
    setInput("");

    if (normalized === "clear" || normalized === "cls") {
      setHistory([]);
      setActiveId("");
      return;
    }

    if (normalized === "help" || normalized === "?") {
      setActiveId("help");
      appendEntry({ type: "help", cmdText: raw });
      return;
    }

    const aliasNormalized = normalized === "welllog" ? "well-log" : normalized;
    const match = commands.find(
      (item) =>
        item.id.toLowerCase() === aliasNormalized ||
        item.cmd.toLowerCase() === aliasNormalized,
    );

    if (match) {
      setActiveId(match.id);
      appendEntry({ type: "preset", id: match.id, cmdText: match.cmd });
      return;
    }

    setActiveId("");
    appendEntry({ type: "unknown", cmdText: raw });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      if (cmdLog.length === 0) return;
      e.preventDefault();
      const nextIndex = cmdCursor === -1 ? cmdLog.length - 1 : Math.max(0, cmdCursor - 1);
      setCmdCursor(nextIndex);
      setInput(cmdLog[nextIndex] ?? "");
      return;
    }

    if (e.key === "ArrowDown") {
      if (cmdCursor === -1) return;
      e.preventDefault();
      const nextIndex = cmdCursor + 1;
      if (nextIndex >= cmdLog.length) {
        setCmdCursor(-1);
        setInput("");
      } else {
        setCmdCursor(nextIndex);
        setInput(cmdLog[nextIndex] ?? "");
      }
      return;
    }

    if (e.key === "Tab") {
      const normalized = normalizeCommand(input);
      if (!normalized) return;
      const candidates = [...commands.map((c) => c.cmd), "help", "clear"];
      const hit = candidates.find((c) => c.toLowerCase().startsWith(normalized));
      if (hit) {
        e.preventDefault();
        setInput(hit);
      }
    }
  };

  const focusInputIfNotSelecting = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    inputRef.current?.focus();
  };

  return (
    <div
      onMouseMove={trackGlassPointer}
      className="lg relative overflow-hidden rounded-[24px] bg-[#07090d]/85 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
    >
      {/* Window chrome bar */}
      <div
        dir="ltr"
        className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#0d1117]/80 px-4 py-3"
      >
        <div className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-amber-500/85" />
          <span aria-hidden className="size-2.5 rounded-full bg-emerald-400/85" />
          <span aria-hidden className="size-2.5 rounded-full bg-cyan-400/85" />
          <span
            dir="auto"
            className="ms-2 flex items-center gap-1.5 text-xs font-medium text-zinc-300"
          >
            <TerminalIcon className="size-3.5 text-cyan-400" aria-hidden />
            <span>{term.title}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300 sm:inline-block">
            bash · pts/0
          </span>
          <button
            type="button"
            onClick={resetTerminal}
            aria-label="Reset terminal"
            title="Reset terminal"
            className="press flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <RotateCcw className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Intuitive clickable command pills bar ("no lost visitor") */}
      <div
        dir={dir}
        className="border-b border-white/10 bg-[#0d1117]/45 px-4 py-3"
      >
        <p dir="auto" className="mb-2 text-[11.5px] font-medium text-zinc-400">
          {term.hint}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {commands.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => runPreset(item.id, item.cmd)}
                aria-pressed={isActive}
                className={cn(
                  "press inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all",
                  isActive
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200 shadow-[0_0_16px_-4px_rgba(245,158,11,0.45)]"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-white",
                )}
              >
                <span
                  dir="ltr"
                  className={cn(
                    "font-mono text-[11px] font-semibold",
                    isActive ? "text-amber-300" : "text-emerald-400",
                  )}
                >
                  $ {item.cmd}
                </span>
                <span className="text-[11px] text-zinc-400">· {item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Terminal body: Unix commands stay LTR, localized output adapts per line */}
      <div
        dir="ltr"
        onClick={focusInputIfNotSelecting}
        className="cursor-text px-4 pb-4 pt-3 text-left"
      >
        <div
          ref={viewportRef}
          aria-live="polite"
          className="h-[225px] space-y-3 overflow-y-auto pr-1 select-text sm:h-[245px]"
        >
          {history.map((entry) => {
            if (entry.type === "preset") {
              const found = commands.find((c) => c.id === entry.id);
              const lines = found?.lines ?? [];
              return (
                <div key={entry.key} className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[12.5px]">
                    <Prompt />
                    <span className="font-semibold text-zinc-100">{entry.cmdText}</span>
                  </div>
                  <div className="space-y-1 border-l-2 border-amber-500/35 pl-3">
                    {lines.map((line, i) => (
                      <p
                        key={`${entry.key}-${i}`}
                        dir="auto"
                        className={cn(
                          "text-[12.5px] leading-relaxed text-zinc-200",
                          ARABIC_RE.test(line) ? "font-sans" : "font-mono",
                        )}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            }

            if (entry.type === "help") {
              return (
                <div key={entry.key} className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[12.5px]">
                    <Prompt />
                    <span className="font-semibold text-zinc-100">{entry.cmdText}</span>
                  </div>
                  <div className="space-y-1 border-l-2 border-cyan-400/35 pl-3 font-mono text-[12px]">
                    {commands.map((c) => (
                      <div key={c.id} className="flex flex-wrap items-baseline gap-2">
                        <span className="min-w-[84px] font-semibold text-emerald-400">
                          {c.cmd}
                        </span>
                        <span
                          dir="auto"
                          className={cn(
                            "text-zinc-300",
                            ARABIC_RE.test(c.label) && "font-sans",
                          )}
                        >
                          {c.label}
                        </span>
                      </div>
                    ))}
                    <div className="flex flex-wrap items-baseline gap-2 text-zinc-400">
                      <span className="min-w-[84px] text-cyan-300">clear</span>
                      <span>clear terminal</span>
                    </div>
                  </div>
                </div>
              );
            }

            const unknownText = term.unknown.includes("{cmd}")
              ? term.unknown.replace("{cmd}", entry.cmdText)
              : `${entry.cmdText}: ${term.unknown}`;

            return (
              <div key={entry.key} className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[12.5px]">
                  <Prompt />
                  <span className="font-semibold text-zinc-100">{entry.cmdText}</span>
                </div>
                <p
                  dir="auto"
                  className={cn(
                    "border-l-2 border-amber-500/40 pl-3 text-[12.5px] leading-relaxed text-amber-300",
                    ARABIC_RE.test(unknownText) ? "font-sans" : "font-mono",
                  )}
                >
                  {unknownText}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive command input line */}
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5 font-mono text-[12.5px]"
        >
          <Prompt />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={term.placeholder}
            aria-label={term.placeholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}

function Prompt() {
  return (
    <span className="shrink-0 select-none font-mono">
      <span className="font-semibold text-emerald-400">hammi</span>
      <span className="text-zinc-500">@</span>
      <span className="font-semibold text-cyan-400">linux</span>
      <span className="text-zinc-500">:</span>
      <span className="text-amber-400">~</span>
      <span className="text-emerald-400">$</span>
    </span>
  );
}
