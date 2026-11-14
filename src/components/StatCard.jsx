import { card } from "../config.js";

export function StatCard({ label, value, sub }) {
  return (
    <div style={{ ...card, flex: 1, borderRadius: 10, padding: "10px 12px" }}>
      <div style={{ fontSize: 10, letterSpacing: ".12em", color: "#8A8F9C" }}>{label}</div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, lineHeight: 1.1, color: "#F2F0EB" }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11, color: "#8A8F9C" }}>{sub}</div>}
    </div>
  );
}
