import { test } from "node:test";
import assert from "node:assert/strict";
import { convert, fmtWeight } from "../src/lib/units.js";
import { mergeLogs, computeStats } from "../src/lib/stats.js";
import { SEED } from "../src/seed.js";

test("kg/lb 換算は小数1桁で往復する", () => {
  assert.equal(convert(60, "kg", "kg"), 60);
  assert.equal(convert(60, "kg", "lb"), 132.3);
  assert.equal(convert(50, "lb", "kg"), 22.7);
  assert.equal(fmtWeight(62.5, "kg", "kg"), "62.5kg");
});

test("重量以外の単位（回・秒・done）は換算されずそのまま", () => {
  assert.equal(convert(50, "回", "lb"), 50); // 表示単位が lb でも回数はそのまま
  assert.equal(convert(90, "秒", "kg"), 90);
  assert.equal(convert(1, "done", "lb"), 1);
  assert.equal(fmtWeight(50, "回", "lb"), "50回");
  assert.equal(fmtWeight(90, "秒", "kg"), "90秒");
});

test("mergeLogs はシードとユーザー記録を日付でマージし昇順に並べる", () => {
  const merged = mergeLogs({
    "2026-06-28": { bench: 65 }, // シードと同日付 → 上書き
    "2026-11-14": { bench: 50, deadlift: 80 },
  });
  assert.equal(merged.length, SEED.length + 1);
  const overridden = merged.find((r) => r.d === "2026-06-28");
  assert.equal(overridden.bench, 65);
  assert.equal(merged[merged.length - 1].d, "2026-11-14");
  for (let i = 1; i < merged.length; i++) assert.ok(merged[i - 1].d < merged[i].d);
});

test("computeStats は復帰日を境に prePeak / postBest / recovery を計算する", () => {
  const merged = mergeLogs({ "2026-11-14": { bench: 50 } });
  const s = computeStats(merged);
  // シード内のベンチのブランク前ピークは 70kg
  assert.equal(s.bench.prePeak, 70);
  assert.ok(s.bench.postBest >= 60); // シードの復帰後 2026-06-28 に 60
  assert.equal(s.bench.recovery, Math.round((s.bench.postBest / 70) * 100));
  assert.equal(s.bench.latest.d, "2026-11-14");
  assert.equal(s.bench.allTime, 70);
});
