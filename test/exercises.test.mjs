import { test } from "node:test";
import assert from "node:assert/strict";
import {
  effectiveExercises,
  synthesizeMissing,
  mergeServerWithLocal,
  genExerciseKey,
  hasRecords,
  isDefaultKey,
  ensureJogExercises,
  JOG_EXERCISES,
} from "../src/lib/exercises.js";
import { DEFAULT_EXERCISES } from "../src/config.js";

const empty = { custom: [], overrides: {} };

test("effectiveExercises は既定12種に上書きとカスタムを適用する", () => {
  const prefs = {
    custom: [{ key: "xabc", name: "チェストプレス", unit: "kg", step: 5 }],
    overrides: { bench: { name: "ベンチ", hidden: true }, latpull: { step: 10 } },
  };
  const list = effectiveExercises(prefs);
  assert.equal(list.length, DEFAULT_EXERCISES.length + 1);
  const bench = list.find((e) => e.key === "bench");
  assert.equal(bench.name, "ベンチ");
  assert.equal(bench.hidden, true);
  assert.equal(bench.unit, "kg"); // 上書きしていない項目は既定のまま
  assert.equal(list.find((e) => e.key === "latpull").step, 10);
  assert.equal(list.at(-1).key, "xabc");
});

test("synthesizeMissing は記録中の未知キーをカスタム種目として補完する", () => {
  const logs = { "2026-11-14": { bench: 50, xzz1: 30 } };
  const patched = synthesizeMissing(empty, logs);
  assert.equal(patched.custom.length, 1);
  assert.equal(patched.custom[0].key, "xzz1");
  // 既知キーのみなら null(変更なし)
  assert.equal(synthesizeMissing(patched, logs), null);
});

test("mergeServerWithLocal はカスタム種目の欠落値だけローカルから補う", () => {
  const server = { "2026-11-14": { bench: 50 }, "2026-11-10": { bench: 45 } };
  const local = {
    "2026-11-14": { bench: 48, xcustom: 30 }, // bench はサーバー優先、xcustom は保持
    "2026-11-12": { xonly: 20 }, // サーバーに無い日付のカスタム値も保持
  };
  const out = mergeServerWithLocal(server, local);
  assert.equal(out["2026-11-14"].bench, 50);
  assert.equal(out["2026-11-14"].xcustom, 30);
  assert.equal(out["2026-11-12"].xonly, 20);
  assert.equal(out["2026-11-10"].bench, 45);
});

test("genExerciseKey は既存と衝突しない英数字キーを生成する", () => {
  const key = genExerciseKey(DEFAULT_EXERCISES);
  assert.match(key, /^x[a-z0-9]+$/);
  assert.equal(isDefaultKey(key), false);
});

test("ensureJogExercises はジョギング2種目を一度だけ追加する", () => {
  const seeded = ensureJogExercises({ custom: [], overrides: {} });
  assert.deepEqual(seeded.custom.map((e) => e.key), ["jog_km", "jog_min"]);
  assert.equal(seeded.jogSeeded, true);
  // 2回目以降は何もしない（削除しても復活しない）
  assert.equal(ensureJogExercises({ custom: [], overrides: {}, jogSeeded: true }), null);
});

test("synthesizeMissing は jog_km / jog_min を正しい名前・単位で補完する", () => {
  const logs = { "2026-12-01": { jog_km: 5.2, jog_min: 32 } };
  const patched = synthesizeMissing(empty, logs);
  const km = patched.custom.find((e) => e.key === "jog_km");
  assert.equal(km.name, "ジョギング 距離");
  assert.equal(km.unit, "km");
  assert.equal(patched.custom.find((e) => e.key === "jog_min").unit, "分");
  assert.equal(JOG_EXERCISES.length, 2);
});

test("hasRecords はユーザー記録とシードの両方を見る", () => {
  assert.equal(hasRecords({}, [{ d: "2024-10-24", bench: 50 }], "bench"), true);
  assert.equal(hasRecords({ "2026-11-14": { xnew: 10 } }, [], "xnew"), true);
  assert.equal(hasRecords({}, [], "xnone"), false);
});
