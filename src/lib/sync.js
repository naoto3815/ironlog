import { GAS_URL, QUEUE_KEY } from "../config.js";

// ===== 送信待ちキュー（オフライン時の退避先）=====
export function loadQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveQueue(q) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch {}
}

// ===== GAS との通信 =====
// 1日分の記録を送信: { d: "YYYY-MM-DD", bench: 60, ... }（種目なしは削除扱い）
export async function pushDay(payload) {
  const res = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "save failed");
}

// 全記録を取得して { "YYYY-MM-DD": {...} } 形式に変換（同日付の行は後の行が優先）
export async function fetchAll() {
  const res = await fetch(GAS_URL, { method: "GET" });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "fetch failed");
  const byDate = {};
  for (const row of json.data) {
    const { d, ...entry } = row;
    byDate[d] = entry;
  }
  return byDate;
}

// キューに溜まった記録を順に送信。失敗したらそこで打ち切り（残りは次回）。
export async function flushQueue() {
  const q = loadQueue();
  const dates = Object.keys(q);
  if (!dates.length) return;
  for (const d of dates) {
    try {
      await pushDay(q[d]);
      delete q[d];
    } catch {
      break;
    }
  }
  saveQueue(q);
}
