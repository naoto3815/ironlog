import { useMemo, useState } from "react";
import { useLogs, useUnitPref } from "./hooks/useLogs.js";
import { useExercises } from "./hooks/useExercises.js";
import { mergeLogs, computeStats } from "./lib/stats.js";
import { SyncBadge } from "./components/SyncBadge.jsx";
import { UnitToggle } from "./components/UnitToggle.jsx";
import { LogTab } from "./tabs/LogTab.jsx";
import { RecoveryTab } from "./tabs/RecoveryTab.jsx";
import { ChartTab } from "./tabs/ChartTab.jsx";
import { FreqTab } from "./tabs/FreqTab.jsx";

const TABS = [
  { id: "log", label: "記録" },
  { id: "overview", label: "復帰進捗" },
  { id: "chart", label: "種目分析" },
  { id: "freq", label: "頻度" },
];

export function App() {
  const { logs, ready, storageOk, sync, saveDay, saveLogs } = useLogs();
  const [tab, setTab] = useState("log");
  const [dispUnit, setDispUnit] = useUnitPref();
  const { exercises, visible, hiddenList, prefs, addExercise, updateExercise, setHidden, removeExercise, persistPrefs } =
    useExercises(logs);

  const merged = useMemo(() => mergeLogs(logs), [logs]);
  const stats = useMemo(() => computeStats(merged, exercises), [merged, exercises]);

  // バックアップ読込: v2(記録+種目設定) と 旧形式(記録のみ) の両対応
  const importBackup = (data) => {
    if (data && data.__ironlog === 2) {
      saveLogs({ ...logs, ...data.logs });
      const inc = data.exercises || {};
      const customByKey = new Map(prefs.custom.map((e) => [e.key, e]));
      for (const e of inc.custom || []) customByKey.set(e.key, e);
      persistPrefs({
        custom: [...customByKey.values()],
        overrides: { ...prefs.overrides, ...(inc.overrides || {}) },
      });
    } else {
      saveLogs({ ...logs, ...data });
    }
  };

  // カスタム種目を記録ごと削除: 先に全日付から値を取り除き（該当日はサーバーにも反映）、最後に定義を消す
  const deleteExercise = async (key) => {
    for (const [d, day] of Object.entries(logs)) {
      if (day[key] == null) continue;
      const next = { ...day };
      delete next[key];
      await saveDay(d, next);
    }
    removeExercise(key);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#14151A", fontFamily: "'Noto Sans JP', sans-serif", color: "#F2F0EB" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Noto+Sans+JP:wght@400;600;700&display=swap');
        button { font-family: 'Noto Sans JP', sans-serif; }
        button:focus-visible, input:focus-visible { outline: 2px solid #E8B830; outline-offset: 2px; }
        input:focus { outline: none; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .3; } }`}</style>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "20px 16px 40px" }}>
        <header style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 38, lineHeight: 1, letterSpacing: ".04em" }}>
              IRON <span style={{ color: "#E8B830" }}>LOG</span>
            </div>
            <div style={{ fontSize: 12, color: "#8A8F9C", marginTop: 4 }}>
              {merged.length}セッション ・ {merged[0].d.replace(/-/g, "/")} 〜 {merged[merged.length - 1].d.replace(/-/g, "/")}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
            <SyncBadge sync={sync} />
            <UnitToggle unit={dispUnit} setUnit={setDispUnit} />
          </div>
        </header>

        <nav style={{ display: "flex", gap: 4, marginBottom: 18, background: "#1C1E24", padding: 4, borderRadius: 12, border: "1px solid #2A2C33" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: tab === t.id ? "#E8B830" : "transparent",
                color: tab === t.id ? "#14151A" : "#B9BDC7",
                transition: "all .2s",
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {ready ? (
          <>
            {tab === "log" && (
              <LogTab
                merged={merged}
                logs={logs}
                saveDay={saveDay}
                saveLogs={saveLogs}
                storageOk={storageOk}
                dispUnit={dispUnit}
                exercises={visible}
                hiddenList={hiddenList}
                addExercise={addExercise}
                updateExercise={updateExercise}
                setHidden={setHidden}
                deleteExercise={deleteExercise}
                exercisePrefs={prefs}
                importBackup={importBackup}
              />
            )}
            {tab === "overview" && <RecoveryTab stats={stats} merged={merged} dispUnit={dispUnit} />}
            {tab === "chart" && <ChartTab stats={stats} dispUnit={dispUnit} exercises={exercises} />}
            {tab === "freq" && <FreqTab merged={merged} />}
          </>
        ) : (
          <div style={{ textAlign: "center", color: "#8A8F9C", padding: 40 }}>記録を読み込み中…</div>
        )}
      </div>
    </div>
  );
}
