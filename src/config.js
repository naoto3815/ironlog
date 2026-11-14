// ===== 種目定義（既定の12種。追加・編集はアプリ内の種目UIから） =====
// unit: その種目の記録単位（マシンの表示単位）。step: ±ボタンの刻み。
export const DEFAULT_EXERCISES = [
  { key: "bench", name: "ベンチプレス", unit: "kg", step: 2.5 },
  { key: "deadlift", name: "デッドリフト", unit: "kg", step: 5 },
  { key: "legpress", name: "レッグプレス", unit: "kg", step: 10 },
  { key: "squat", name: "スクワット", unit: "kg", step: 5 },
  { key: "hacksquat", name: "ハックスクワット", unit: "kg", step: 10 },
  { key: "latpull", name: "ラットプルダウン", unit: "lb", step: 5 },
  { key: "shoulder", name: "ショルダープレス", unit: "kg", step: 2 },
  { key: "upperchest", name: "インクラインチェスト", unit: "kg", step: 2 },
  { key: "pectoral", name: "ペクトラルフライ", unit: "lb", step: 5 },
  { key: "triceps", name: "トライセプス", unit: "lb", step: 2.5 },
  { key: "biceps", name: "バイセプス", unit: "lb", step: 2.5 },
  { key: "abdominal", name: "アブドミナル", unit: "lb", step: 5 },
];

// 復帰進捗ボードに出す主要種目
export const MAIN_EXERCISES = [
  "bench", "deadlift", "legpress", "triceps", "biceps", "shoulder", "pectoral",
];

// ===== ブランク期間・復帰日 =====
export const BREAK_START_MS = new Date("2025-09-12").getTime();
export const BREAK_END_MS = new Date("2026-04-12").getTime();
export const COMEBACK_DATE = "2026-04-13"; // この日以降が「復帰後」

// ===== 保存キー・同期先 =====
export const LOGS_KEY = "workout-logs-v1";
export const EXERCISES_KEY = "exercises-v1";
export const QUEUE_KEY = "workout-queue-v1";
export const UNIT_KEY = "unit-pref-v1";
export const GAS_URL =
  "https://script.google.com/macros/s/AKfycbzcIoOEVZgWwx9-zTkhH5nA4AaUz8pcfA6_iylDJOt8K5KlVDhmpjf2Uc1Klswv5my7RA/exec";
export const SYNC_ENABLED = GAS_URL.startsWith("https://");

// ===== テーマ =====
export const COLORS = ["#D64545", "#3B6FC9", "#E8B830", "#3F9E5F", "#E9E5DC", "#8A8F9C"];
export const card = {
  background: "#1C1E24",
  border: "1px solid #2A2C33",
  borderRadius: 12,
};
