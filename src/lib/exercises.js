import { DEFAULT_EXERCISES, EXERCISES_KEY } from "../config.js";

// 種目カスタマイズの保存形式:
// { custom: [{key,name,unit,step,hidden?}], overrides: { 既定種目key: {name?,step?,unit?,hidden?} } }
export function loadExercisePrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(EXERCISES_KEY) || "{}");
    return { custom: raw.custom || [], overrides: raw.overrides || {}, jogSeeded: !!raw.jogSeeded };
  } catch {
    return { custom: [], overrides: {}, jogSeeded: false };
  }
}

export function saveExercisePrefs(prefs) {
  try {
    localStorage.setItem(EXERCISES_KEY, JSON.stringify(prefs));
  } catch {}
}

export const isDefaultKey = (key) => DEFAULT_EXERCISES.some((e) => e.key === key);

// 既定種目 + カスタム種目に上書きを適用した実効リスト(hidden も含む)
export function effectiveExercises(prefs) {
  const defaults = DEFAULT_EXERCISES.map((e) => ({ ...e, ...(prefs.overrides[e.key] || {}) }));
  return [...defaults, ...prefs.custom];
}

// 新しいカスタム種目キーを生成(シートの列名になるので英数字のみ)
export function genExerciseKey(existing) {
  let key;
  do {
    key = "x" + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36);
  } while (existing.some((e) => e.key === key));
  return key;
}

// ジョギング用の固定キー種目。ショートカット連携(ヘルスケア→GAS)がこのキーで送って
// くるため、キーを固定しておけば手動記録と自動送信が同じ種目に揃う
export const JOG_EXERCISES = [
  { key: "jog_km", name: "ジョギング 距離", unit: "km", step: 0.5 },
  { key: "jog_min", name: "ジョギング 時間", unit: "分", step: 5 },
];

// ジョギング2種目を一度だけ標準で追加する(削除されたら復活しないよう印を残す)
export function ensureJogExercises(prefs) {
  if (prefs.jogSeeded) return null;
  const have = new Set(prefs.custom.map((e) => e.key));
  const add = JOG_EXERCISES.filter((e) => !have.has(e.key)).map((e) => ({ ...e }));
  return { ...prefs, custom: [...prefs.custom, ...add], jogSeeded: true };
}

// 記録に現れるが定義のないキー(別端末で追加した種目など)をカスタム種目として補完
export function synthesizeMissing(prefs, logs) {
  const known = new Set(effectiveExercises(prefs).map((e) => e.key));
  const added = [];
  for (const entry of Object.values(logs)) {
    for (const key of Object.keys(entry)) {
      if (!known.has(key)) {
        known.add(key);
        const preset = JOG_EXERCISES.find((e) => e.key === key);
        added.push(preset ? { ...preset } : { key, name: key, unit: "kg", step: 2.5 });
      }
    }
  }
  return added.length ? { ...prefs, custom: [...prefs.custom, ...added] } : null;
}

// 起動時のサーバー置き換え用マージ:
// カスタム種目の値がサーバー側で欠けていてもローカル値を保持する
// (GAS が未知の列を保存しない構成でも記録が消えないようにする防御)
export function mergeServerWithLocal(server, local) {
  const out = { ...server };
  for (const [d, entry] of Object.entries(local)) {
    for (const [key, v] of Object.entries(entry)) {
      if (isDefaultKey(key)) continue;
      if (out[d]?.[key] === undefined) {
        out[d] = { ...(out[d] || {}), [key]: v };
      }
    }
  }
  return out;
}

// その種目に記録が1件でもあるか(単位変更の可否判定に使う)
export function hasRecords(logs, seed, key) {
  return (
    Object.values(logs).some((entry) => entry[key] != null) ||
    seed.some((row) => row[key] != null)
  );
}
