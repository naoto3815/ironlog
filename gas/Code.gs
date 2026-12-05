/**
 * IRON LOG 同期用 Google Apps Script（カスタム種目対応版）
 *
 * 現行の GAS はシートに無い列（アプリで追加したカスタム種目）を破棄するため、
 * カスタム種目の記録は各端末のローカル保存のみになっている。
 * このスクリプトに置き換えると、未知の種目キーはシートに新しい列として
 * 自動追加され、カスタム種目もサーバー同期されるようになる。
 *
 * さらに payload に "_merge": 1 が付いた POST は「行の置き換え」ではなく
 * 「送られた列だけの部分更新」になる（iPhoneショートカットからのジョギング
 * 自動送信用。筋トレ記録を上書きで消さないため）。
 *
 * 【置き換え手順】※URL が変わらないように「デプロイを管理」から更新すること
 * 1. スプレッドシートの 拡張機能 → Apps Script を開く
 * 2. 既存コードをこのファイルの内容で置き換えて保存
 * 3. デプロイ → デプロイを管理 → 鉛筆アイコン → バージョン「新バージョン」→ デプロイ
 *    （「新しいデプロイ」にすると URL が変わってしまうので使わない）
 *
 * 【前提のシート構成】1枚目のシート、1行目がヘッダーで "d" 列に YYYY-MM-DD の日付
 */

const SHEET = () => SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
const TZ = () => Session.getScriptTimeZone();

function fmtDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ(), "yyyy-MM-dd");
  return String(v);
}

function doGet() {
  try {
    const sheet = SHEET();
    const values = sheet.getDataRange().getValues();
    const headers = values[0].map(String);
    const dCol = headers.indexOf("d");
    const data = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      if (row[dCol] === "" || row[dCol] == null) continue;
      const obj = { d: fmtDate_(row[dCol]) };
      headers.forEach((h, c) => {
        if (c !== dCol && h && row[c] !== "" && row[c] != null) obj[h] = row[c];
      });
      data.push(obj);
    }
    return json_({ ok: true, data });
  } catch (e) {
    return json_({ ok: false, error: String(e) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse(e.postData.contents);
    const merge = !!payload._merge; // 部分更新モード（ショートカット連携用）
    delete payload._merge;
    const d = String(payload.d);
    const sheet = SHEET();
    let headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const dCol = headers.indexOf("d");
    if (dCol < 0) throw new Error("header 'd' not found");

    // 未知の種目キーはヘッダー列を追加
    for (const key of Object.keys(payload)) {
      if (key === "d") continue;
      if (headers.indexOf(key) < 0) {
        sheet.getRange(1, headers.length + 1).setValue(key);
        headers.push(key);
      }
    }

    // 日付で行を検索
    const lastRow = sheet.getLastRow();
    let rowIndex = -1;
    if (lastRow > 1) {
      const dates = sheet.getRange(2, dCol + 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < dates.length; i++) {
        if (fmtDate_(dates[i][0]) === d) {
          rowIndex = i + 2;
          break;
        }
      }
    }

    const entryKeys = Object.keys(payload).filter((k) => k !== "d");
    if (!entryKeys.length) {
      // 種目なし = その日の記録を削除（部分更新モードでは何もしない）
      if (!merge && rowIndex > 0) sheet.deleteRow(rowIndex);
      return json_({ ok: true });
    }

    // 部分更新モード: 既存行の該当列だけ書き換える（他の種目は保持）
    if (merge && rowIndex > 0) {
      for (const k of entryKeys) {
        sheet.getRange(rowIndex, headers.indexOf(k) + 1).setValue(payload[k]);
      }
      return json_({ ok: true });
    }

    // 行全体を作り直して上書き（既存の値はこのPOSTの内容で置き換え）
    const row = headers.map((h) => (h === "d" ? d : payload[h] !== undefined ? payload[h] : ""));
    if (rowIndex > 0) {
      sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
