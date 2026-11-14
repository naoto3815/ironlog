import { DEFAULT_EXERCISES, COMEBACK_DATE } from "../config.js";
import { SEED } from "../seed.js";
import { toMs } from "./units.js";

// シード + ユーザー記録を日付でマージして昇順配列に（同日付はユーザー記録が優先）
export function mergeLogs(logs) {
  const byDate = {};
  for (const row of SEED) byDate[row.d] = { ...row };
  for (const [d, entry] of Object.entries(logs)) {
    byDate[d] = { ...(byDate[d] || { d }), ...entry };
  }
  return Object.values(byDate).sort((a, b) => (a.d < b.d ? -1 : 1));
}

// 種目ごとの統計（復帰進捗・種目分析タブで使用）
export function computeStats(merged, exercises = DEFAULT_EXERCISES) {
  const stats = {};
  for (const ex of exercises) {
    const pts = merged
      .filter((row) => row[ex.key] != null)
      .map((row) => ({ t: toMs(row.d), d: row.d, v: row[ex.key] }));
    if (!pts.length) continue;
    const pre = pts.filter((p) => p.d < COMEBACK_DATE);
    const post = pts.filter((p) => p.d >= COMEBACK_DATE);
    const prePeak = pre.length ? Math.max(...pre.map((p) => p.v)) : null;
    const postBest = post.length ? Math.max(...post.map((p) => p.v)) : null;
    stats[ex.key] = {
      ...ex,
      pts,
      allTime: Math.max(...pts.map((p) => p.v)),
      prePeak,
      postBest,
      latest: pts[pts.length - 1],
      recovery: prePeak && postBest ? Math.round((postBest / prePeak) * 100) : null,
      sessions: pts.length,
    };
  }
  return stats;
}
