import { card } from "../config.js";

export function UnitToggle({ unit, setUnit }) {
  return (
    <div style={{ display: "flex", ...card, borderRadius: 8, padding: 2 }}>
      {["kg", "lb"].map((u) => (
        <button
          key={u}
          onClick={() => setUnit(u)}
          style={{
            padding: "4px 12px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            fontSize: 11,
            fontWeight: 700,
            background: unit === u ? "#E8B830" : "transparent",
            color: unit === u ? "#14151A" : "#8A8F9C",
          }}
        >
          {u}
        </button>
      ))}
    </div>
  );
}
