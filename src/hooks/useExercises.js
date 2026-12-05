import { useEffect, useMemo, useState } from "react";
import {
  loadExercisePrefs,
  saveExercisePrefs,
  effectiveExercises,
  genExerciseKey,
  synthesizeMissing,
  ensureJogExercises,
} from "../lib/exercises.js";

// 種目リスト(既定 + カスタム + 上書き)の状態管理
export function useExercises(logs) {
  const [prefs, setPrefs] = useState(loadExercisePrefs);

  const persist = (next) => {
    setPrefs(next);
    saveExercisePrefs(next);
  };

  // 初回だけジョギング2種目(距離・時間)を標準で追加
  useEffect(() => {
    const seeded = ensureJogExercises(prefs);
    if (seeded) persist(seeded);
  }, []);

  // 別端末で追加された種目キーが記録に混ざっていたら定義を補完
  useEffect(() => {
    const patched = synthesizeMissing(prefs, logs);
    if (patched) persist(patched);
  }, [logs]);

  const exercises = useMemo(() => effectiveExercises(prefs), [prefs]);
  const visible = useMemo(() => exercises.filter((e) => !e.hidden), [exercises]);
  const hidden = useMemo(() => exercises.filter((e) => e.hidden), [exercises]);

  const addExercise = ({ name, unit, step }) => {
    const key = genExerciseKey(exercises);
    persist({ ...prefs, custom: [...prefs.custom, { key, name, unit, step }] });
    return key;
  };

  const updateExercise = (key, patch) => {
    if (prefs.custom.some((e) => e.key === key)) {
      persist({
        ...prefs,
        custom: prefs.custom.map((e) => (e.key === key ? { ...e, ...patch } : e)),
      });
    } else {
      persist({
        ...prefs,
        overrides: { ...prefs.overrides, [key]: { ...(prefs.overrides[key] || {}), ...patch } },
      });
    }
  };

  const setHidden = (key, hiddenFlag) => updateExercise(key, { hidden: hiddenFlag });

  // カスタム種目の定義を削除（記録側の掃除は呼び出し元が先に行うこと。
  // 記録にキーが残っていると synthesizeMissing が定義を再生成してしまう）
  const removeExercise = (key) => persist({ ...prefs, custom: prefs.custom.filter((e) => e.key !== key) });

  return { exercises, visible, hiddenList: hidden, prefs, addExercise, updateExercise, setHidden, removeExercise, persistPrefs: persist };
}
