const KG_TO_LB = 2.2046226218;

// 換算できるのは重量単位(kg/lb)だけ。回・秒などはそのままの値を使う
const WEIGHT_UNITS = new Set(["kg", "lb"]);
export const isWeightUnit = (u) => WEIGHT_UNITS.has(u);

// 値 v（from 単位）を to 単位へ換算。小数1桁に丸める。
export function convert(v, from, to) {
  if (from === to || !WEIGHT_UNITS.has(from) || !WEIGHT_UNITS.has(to)) return v;
  const n = from === "kg" ? v * KG_TO_LB : v / KG_TO_LB;
  return Math.round(n * 10) / 10;
}

// 表示用: "62.5kg" "50回" のような文字列（重量以外は from の単位のまま）
export function fmtWeight(v, from, to) {
  if (!WEIGHT_UNITS.has(from)) return `${v}${from}`;
  return `${convert(v, from, to)}${to}`;
}

export const toMs = (dateStr) => new Date(dateStr).getTime();

export function fmtYearMonth(ms) {
  const t = new Date(ms);
  return `${t.getFullYear()}/${t.getMonth() + 1}`;
}

export function fmtDate(ms) {
  const t = new Date(ms);
  return `${t.getFullYear()}/${t.getMonth() + 1}/${t.getDate()}`;
}

export function todayStr() {
  const e = new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
