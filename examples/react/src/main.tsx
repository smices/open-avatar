import { StrictMode, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { generateAvatar } from "open-avatar";
import { Avatar } from "open-avatar/react";
import "./styles.css";

function shortHash(value: string): string {
  const normalized = value.trim() || "demo-user";
  let first = 2166136261;
  let second = 2166136261 ^ 0x9e3779b9;

  for (let index = 0; index < normalized.length; index += 1) {
    const code = normalized.charCodeAt(index);

    first ^= code;
    first = Math.imul(first, 16777619);
    second ^= code + index;
    second = Math.imul(second, 16777619);
  }

  return `${(first >>> 0).toString(36)}${(second >>> 0).toString(36)}`.slice(0, 12);
}

function randomVariant(): string {
  return Math.floor(Math.random() * 0x100000000).toString(36);
}

function createEditableHash(seed: string): string {
  return `op-${shortHash(seed)}:${randomVariant()}`;
}

function App() {
  const [seed, setSeed] = useState("tenant-user-42");
  const [baseHash, setBaseHash] = useState(() => createEditableHash("tenant-user-42"));
  const avatar = useMemo(() => generateAvatar(baseHash, { shape: "circle" }), [baseHash]);

  return (
    <main className="shell">
      <section className="hero" aria-label="OpenAvatar React integration">
        <div>
          <p className="eyebrow">React Example</p>
          <h1>OpenAvatar</h1>
          <p>
            Generate a random avatar from your own user key, review variants, then save the
            snapshot hash to keep the exact same avatar.
          </p>
        </div>

        <Avatar hash={avatar.hash} shape="circle" size={168} alt="React OpenAvatar preview" />
      </section>

      <section className="panel" aria-label="Avatar workflow">
        <label>
          <span>User key</span>
          <input value={seed} onChange={(event) => setSeed(event.target.value)} />
        </label>

        <div className="actions">
          <button type="button" onClick={() => setBaseHash(createEditableHash(seed))}>
            Random variant
          </button>
        </div>

        <div className="hash-row">
          <span>Snapshot hash</span>
          <code>{avatar.hash}</code>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
