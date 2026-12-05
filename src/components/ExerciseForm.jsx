import { useState } from "react";
import { card } from "../config.js";

const STEP_CHOICES = [0.5, 1, 2, 2.5, 5, 10];

const inputStyle = {
  ...card,
  width: "100%",
  boxSizing: "border-box",
  color: "#F2F0EB",
  padding: "10px 12px",
  fontSize: 15,
  fontFamily: "'Noto Sans JP', sans-serif",
};

function Label({ children }) {
  return <div style={{ fontSize: 11, letterSpacing: ".1em", color: "#8A8F9C", margin: "12px 0 6px" }}>{children}</div>;
}

function Choice({ selected, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "7px 14px",
        borderRadius: 18,
        fontSize: 13,
        cursor: "pointer",
        border: selected ? "1px solid #E8B830" : "1px solid #2A2C33",
        background: selected ? "#E8B83022" : "#1C1E24",
        color: selected ? "#E8B830" : "#B9BDC7",
      }}
    >
      {children}
    </button>
  );
}

// 種目の追加・編集フォーム（title と初期値だけ変えて両方で使う）
export function ExerciseForm({ title, initial, unitLocked, onSave, onCancel, onHide, onDelete, recordCount = 0 }) {
  const [name, setName] = useState(initial?.name || "");
  const [unit, setUnit] = useState(initial?.unit || "kg");
  const [step, setStep] = useState(initial?.step ?? 2.5);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <div style={{ ...card, borderColor: "#E8B830", padding: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{title}</div>

      <Label>種目名</Label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="例: チェストプレス"
        style={inputStyle}
      />

      <Label>記録する単位（マシンの表示に合わせる）</Label>
      <div style={{ display: "flex", gap: 6 }}>
        {["kg", "lb"].map((u) => (
          <Choice key={u} selected={unit === u} onClick={() => !unitLocked && setUnit(u)}>
            {u}
          </Choice>
        ))}
      </div>
      {unitLocked && (
        <div style={{ fontSize: 11, color: "#8A8F9C", marginTop: 6 }}>
          記録済みの種目は単位を変えられません（過去の数値の意味が変わってしまうため）
        </div>
      )}

      <Label>±ボタンの刻み</Label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {STEP_CHOICES.map((s) => (
          <Choice key={s} selected={step === s} onClick={() => setStep(s)}>
            {s}
          </Choice>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button
          onClick={() => name.trim() && onSave({ name: name.trim(), unit, step })}
          disabled={!name.trim()}
          style={{
            flex: 2,
            padding: "14px 0",
            borderRadius: 12,
            border: "none",
            background: name.trim() ? "#E8B830" : "#2A2C33",
            color: name.trim() ? "#14151A" : "#8A8F9C",
            fontSize: 16,
            fontWeight: 700,
            cursor: name.trim() ? "pointer" : "default",
          }}
        >
          保存
        </button>
        {onHide && (
          <button
            onClick={onHide}
            style={{ flex: 1, padding: "14px 0", borderRadius: 12, border: "1px solid #D64545", background: "transparent", color: "#D64545", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
          >
            非表示にする
          </button>
        )}
        <button
          onClick={onCancel}
          style={{ flex: 1, padding: "14px 0", borderRadius: 12, border: "1px solid #2A2C33", background: "transparent", color: "#8A8F9C", fontSize: 14, cursor: "pointer" }}
        >
          閉じる
        </button>
      </div>

      {onDelete && !confirmDel && (
        <button
          onClick={() => setConfirmDel(true)}
          style={{ display: "block", margin: "14px auto 0", padding: 0, background: "transparent", border: "none", color: "#D64545", fontSize: 12, cursor: "pointer" }}
        >
          この種目を削除…
        </button>
      )}
      {onDelete && confirmDel && (
        <div style={{ border: "1px solid #D64545", borderRadius: 12, padding: 12, marginTop: 14, background: "#D6454511" }}>
          <div style={{ fontSize: 12, color: "#E89999", marginBottom: 10 }}>
            「{initial?.name}」を記録{recordCount}件ごと完全に削除します。元に戻せません。
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={async () => {
                setDeleting(true);
                await onDelete();
              }}
              disabled={deleting}
              style={{ flex: 1, padding: "11px 0", borderRadius: 10, border: "none", background: "#D64545", color: "#F2F0EB", fontSize: 13, fontWeight: 700, cursor: deleting ? "default" : "pointer", opacity: deleting ? 0.6 : 1 }}
            >
              {deleting ? "削除中…" : "記録ごと削除する"}
            </button>
            <button
              onClick={() => setConfirmDel(false)}
              disabled={deleting}
              style={{ flex: 1, padding: "11px 0", borderRadius: 10, border: "1px solid #2A2C33", background: "transparent", color: "#8A8F9C", fontSize: 13, cursor: "pointer" }}
            >
              やめる
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
