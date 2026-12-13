import { useEffect, useRef, useState } from "react";
import { command, tone, type Mode } from "../core";
import { CornerDownLeft, TerminalSquare } from "lucide-react";

export function Terminal({
  mode,
  gravity,
  pulse,
}: {
  pulse: () => void;
  mode: (m: Mode) => void;
  gravity: (on: boolean) => void;
}) {
  const [lines, setLines] = useState(["help でコマンド一覧を表示"]);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  return (
    <form
      className="terminal"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (!window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
      }}
      onWheel={(e) => e.stopPropagation()}
      onSubmit={(e) => {
        e.preventDefault();
        const field = input.current!,
          value = field.value.trim();
        if (!value) return;
        const result = command(value, mode, gravity);
        history.current.push(value);
        cursor.current = history.current.length;
        setLines((current) => (result === null ? [] : [...current, "$ " + value, result]));
        field.value = "";
        field.focus({ preventScroll: true });
      }}
    >
      <div>
        <TerminalSquare /> TERMINAL <span>● ONLINE</span>
      </div>
      <pre ref={log} role="log">
        {lines.join("\n")}
      </pre>
      <label>
        <span>$</span>
        <input
          autoFocus={matchMedia("(pointer:fine)").matches}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-label="command"
          placeholder="コマンドを入力"
          ref={input}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            pulse();
            tone("key");
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            cursor.current = Math.min(
              history.current.length,
              Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1))
            );
            e.currentTarget.value = history.current[cursor.current] ?? "";
          }}
        />
        <button aria-label="実行" type="submit">
          <CornerDownLeft />
        </button>
      </label>
    </form>
  );
}
