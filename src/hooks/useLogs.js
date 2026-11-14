import { useCallback, useEffect, useRef, useState } from "react";
import { LOGS_KEY, UNIT_KEY, SYNC_ENABLED } from "../config.js";
import { pushDay, fetchAll, flushQueue, loadQueue, saveQueue } from "../lib/sync.js";
import { mergeServerWithLocal } from "../lib/exercises.js";

// 記録データの状態管理: localStorage 即時保存 + GAS 同期（失敗時はキュー退避）
export function useLogs() {
  const [logs, setLogs] = useState({});
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [sync, setSync] = useState(SYNC_ENABLED ? "syncing" : "off");
  const logsRef = useRef(logs);
  useEffect(() => {
    logsRef.current = logs;
  }, [logs]);

  const persist = (next) => {
    setLogs(next);
    logsRef.current = next;
    try {
      localStorage.setItem(LOGS_KEY, JSON.stringify(next));
    } catch {
      setStorageOk(false);
    }
  };

  // 起動時: ローカル読込 → キュー送信 → サーバー全取得で置き換え
  useEffect(() => {
    let localLogs = {};
    try {
      const raw = localStorage.getItem(LOGS_KEY);
      if (raw) {
        localLogs = JSON.parse(raw);
        setLogs(localLogs);
      }
    } catch {
      setStorageOk(false);
    }
    setReady(true);
    if (!SYNC_ENABLED) return;
    (async () => {
      await flushQueue();
      try {
        let server = await fetchAll();
        // カスタム種目の値はサーバー(シート)が列を持たず欠落する可能性が
        // あるため、サーバー側にない値はローカルを保持する
        server = mergeServerWithLocal(server, localLogs);
        // 未送信のまま残った記録はサーバーデータに重ねて保持する
        // （ここで消すと「保存したのに消えた」ように見える）
        const q = loadQueue();
        for (const [d, payload] of Object.entries(q)) {
          const { d: _ignored, ...entry } = payload;
          if (Object.keys(entry).length) server[d] = entry;
          else delete server[d];
        }
        persist(server);
        setSync("ok");
      } catch {
        setSync("offline");
      }
    })();
  }, []);

  // 1日分を保存（entry が空なら削除）
  const saveDay = useCallback(async (d, entry) => {
    const next = { ...logsRef.current };
    if (entry && Object.keys(entry).length) next[d] = entry;
    else delete next[d];
    persist(next);
    if (!SYNC_ENABLED) return;
    setSync("syncing");
    const payload = { d, ...(entry || {}) };
    try {
      await pushDay(payload);
      setSync("ok");
    } catch {
      const q = loadQueue();
      q[d] = payload;
      saveQueue(q);
      setSync("offline");
    }
  }, []);

  // 全記録を置き換え（バックアップ読込用）
  const saveLogs = useCallback(async (next) => {
    persist(next);
    if (!SYNC_ENABLED) return;
    setSync("syncing");
    try {
      for (const [d, entry] of Object.entries(next)) {
        await pushDay({ d, ...entry });
      }
      setSync("ok");
    } catch {
      setSync("offline");
    }
  }, []);

  return { logs, ready, storageOk, sync, saveDay, saveLogs };
}

// 表示単位 (kg/lb) の保存付き state
export function useUnitPref() {
  const [unit, setUnit] = useState(() => {
    try {
      return localStorage.getItem(UNIT_KEY) === "lb" ? "lb" : "kg";
    } catch {
      return "kg";
    }
  });
  const set = (u) => {
    setUnit(u);
    try {
      localStorage.setItem(UNIT_KEY, u);
    } catch {}
  };
  return [unit, set];
}
