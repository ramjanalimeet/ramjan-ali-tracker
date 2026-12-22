"use client";

import { type ChangeEvent, type ReactNode, useEffect, useRef, useState } from "react";

/** Form values that start as an example, so the result can be seen before typing. `keep` holds values Clear leaves alone. */
export function useExample<T extends Record<string, string>>(example: T, keep: Partial<T> = {}) {
  const [f, setF] = useState(example);
  return {
    f,
    set: (key: keyof T, value: string) => setF((now) => ({ ...now, [key]: value })),
    bind: (key: keyof T) => ({
      value: f[key] as string,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { value } = e.target;
        setF((now) => ({ ...now, [key]: value }));
      },
    }),
    clear: () => setF({ ...(Object.fromEntries(Object.keys(example).map((k) => [k, ""])) as T), ...keep }),
  };
}

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string | false;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  type?: "text" | "url" | "tel" | "number";
  placeholder?: string;
  rows?: number;
  options?: readonly (string | readonly [value: string, label: string])[];
  min?: number;
  max?: number;
  step?: number;
};

export function Field({ label, hint, error, rows, options, type = "text", ...input }: FieldProps) {
  return (
    <label className="tl-field">
      <span>{label}</span>
      {options ? (
        <select value={input.value} onChange={input.onChange}>
          {options.map((o) => {
            const [value, text] = typeof o === "string" ? [o, o] : o;
            return (
              <option value={value} key={value}>
                {text}
              </option>
            );
          })}
        </select>
      ) : rows ? (
        <textarea rows={rows} {...input} />
      ) : (
        <input type={type} inputMode={type === "number" ? "decimal" : undefined} autoComplete="off" {...input} />
      )}
      {error ? <small className="tl-error">{error}</small> : hint && <small>{hint}</small>}
    </label>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className="tl-row">{children}</div>;

/** The tool itself: what you type on the left, the result on the right. */
export function ToolBox({ children, result, onClear, resultTitle = "Your result" }: {
  children: ReactNode;
  result: ReactNode;
  onClear?: () => void;
  resultTitle?: string;
}) {
  return (
    // Keeps what people type out of any session recording.
    <div className="tl-box" data-clarity-mask="true">
      <form className="tl-in" onSubmit={(e) => e.preventDefault()}>
        <div className="tl-head">
          <h2>Your details</h2>
          {onClear && (
            <button type="button" className="tl-link" onClick={onClear}>
              Clear example
            </button>
          )}
        </div>
        {children}
      </form>
      <div className="tl-out">
        <div className="tl-head">
          <h2>{resultTitle}</h2>
        </div>
        {result}
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"" | "Copied" | "Select and copy by hand">("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("Copied");
    } catch {
      setState("Select and copy by hand");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(""), 2500);
  };
  return (
    <button type="button" className="btn btn-dark btn-sm" onClick={copy} disabled={!text}>
      <span aria-live="polite">{state || label}</span>
    </button>
  );
}

/** Text or code to take away, with a copy button. */
export function Output({ label, text, code, empty = "Fill in the form to see your result." }: {
  label: string;
  text: string;
  code?: boolean;
  empty?: string;
}) {
  return (
    <div className="tl-output">
      <div>
        <b>{label}</b>
        <CopyButton text={text} />
      </div>
      {text ? (
        code ? (
          <pre tabIndex={0} aria-label={label}>
            <code>{text}</code>
          </pre>
        ) : (
          <p>{text}</p>
        )
      ) : (
        <p className="tl-empty">{empty}</p>
      )}
    </div>
  );
}

export function Stats({ items }: { items: { label: string; value: string; main?: boolean }[] }) {
  return (
    <dl className="tl-stats">
      {items.map((s) => (
        <div className={s.main ? "main" : undefined} key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type Check = { state: "good" | "warn" | "bad"; text: ReactNode };

export function Checks({ items }: { items: Check[] }) {
  return (
    <ul className="tl-checks">
      {items.map((c, i) => (
        <li className={c.state} key={i}>
          <span className="sr-only">{{ good: "Good: ", warn: "Check: ", bad: "Fix: " }[c.state]}</span>
          <span>{c.text}</span>
        </li>
      ))}
    </ul>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="tl-note">{children}</p>;

export function download(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** One column per value. Values that a spreadsheet would run as a formula get a leading apostrophe. */
export const csv = (rows: string[][]) =>
  rows
    .map((r) => r.map((v) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

export const lines = (text: string) => [...new Set(text.split(/[\n,]/).map((l) => l.trim()).filter(Boolean))];

/** A full web address, or null. A missing https:// is added. */
export function parseUrl(text: string) {
  const value = text.trim();
  if (!value || /\s/.test(value)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/:]+\.[^/:]+:\d/.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

/** JSON-LD inside a script tag. "<" is escaped so text can never close the tag. */
export const jsonLd = (data: object) =>
  `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n</script>`;

/** A number from an input, or null when it is empty, negative or not a number. */
export const num = (text: string) => {
  const n = Number(text.replace(/[, ]/g, ""));
  return text.trim() && Number.isFinite(n) && n >= 0 ? n : null;
};
