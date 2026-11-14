import { card } from "../config.js";

const STATES = {
  syncing: { c: "#E8B830", t: "同期中…" },
  ok: { c: "#3F9E5F", t: "同期済み" },
  offline: { c: "#D64545", t: "オフライン" },
};

export function SyncBadge({ sync }) {
  if (sync === "off") return null;
  const s = STATES[sync] || STATES.syncing;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, ...card, padding: "6px 10px", fontSize: 11, color: s.c }}>
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: s.c,
          animation: sync === "syncing" ? "pulse 1s infinite" : "none",
        }}
      />
      {s.t}
    </div>
  );
}
