/**
 * CarpeDiem Local-First Storage Engine.
 *
 * Stores all user progress locally with zero cloud database required:
 *  - Primary store: IndexedDB ("carpediem_local_v1") + instant in-memory mirror
 *  - Android APK bridge: mirrors snapshot JSON to app-private files via window.CarpeDiemNative
 *  - Fallback: localStorage (private browsing / restricted WebViews) or pure memory (Node tests)
 *
 * Provides clean document/collection/query/batch/transaction primitives so all
 * RPG logic in src/lib/db.js works identically 100% offline with <1ms reads.
 * Future Google Drive appDataFolder sync can simply serialize via exportAllData()/importAllData().
 */

const DB_NAME = "carpediem_local_v1";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const SNAPSHOT_KEY = "state_v1";
const FALLBACK_LS_KEY = "carpediem_local_state_v1";

export const LOCAL_USER_ID = "local-hero";

const DEFAULT_COLLECTIONS = [
  "users",
  "tasks",
  "rewards",
  "inventory",
  "logs",
  "modules",
];
const ALLOWED_COLLECTIONS = new Set(DEFAULT_COLLECTIONS);
const MAX_IMPORT_BYTES = 10 * 1024 * 1024; // 10 MB hard cap for backup imports
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isSafeKey(key) {
  return typeof key === "string" && key.length > 0 && !FORBIDDEN_KEYS.has(key);
}

function isPlainObject(val) {
  return val !== null && typeof val === "object" && !Array.isArray(val);
}

// In-memory document store: { [collectionName]: { [docId]: plainObject } }
let memoryStore = createEmptyStore();
let initPromise = null;
let idbHandle = null;
let persistTimer = null;
let lastPersistError = null;
let txQueue = Promise.resolve();
let listeners = new Set();

function createEmptyStore() {
  const s = {};
  for (const col of DEFAULT_COLLECTIONS) s[col] = {};
  return s;
}

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeValue(val) {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (val instanceof Date) return val.toISOString();
  if (Array.isArray(val)) return val.map((item) => normalizeValue(item));
  if (typeof val === "object") {
    // Support Firestore-like Timestamp objects if ever passed in
    if (typeof val.toDate === "function") {
      try {
        return val.toDate().toISOString();
      } catch {
        return null;
      }
    }
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (!isSafeKey(k)) continue;
      if (v !== undefined) out[k] = normalizeValue(v);
    }
    return out;
  }
  return val;
}

function cloneDoc(obj) {
  if (obj === null || obj === undefined) return obj;
  try {
    return structuredClone(obj);
  } catch {
    return JSON.parse(JSON.stringify(obj));
  }
}

function applyMerge(target, patch) {
  const next = cloneDoc(target) || {};
  for (const [key, rawVal] of Object.entries(patch || {})) {
    if (!isSafeKey(key)) continue;
    const val = normalizeValue(rawVal);
    if (key.includes(".")) {
      const parts = key.split(".");
      if (parts.some((p) => !isSafeKey(p))) continue;
      let cursor = next;
      for (let i = 0; i < parts.length - 1; i++) {
        const p = parts[i];
        if (!Object.prototype.hasOwnProperty.call(cursor, p) || !isPlainObject(cursor[p])) {
          cursor[p] = {};
        }
        cursor = cursor[p];
      }
      const leaf = parts[parts.length - 1];
      if (val === undefined) delete cursor[leaf];
      else cursor[leaf] = val;
    } else if (val === undefined) {
      delete next[key];
    } else {
      next[key] = val;
    }
  }
  return next;
}

function openIndexedDB() {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), 800);
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => finish(req.result);
      req.onerror = () => finish(null);
      req.onblocked = () => finish(null);
    } catch {
      finish(null);
    }
  });
}

function readFromIndexedDB(db) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), 800);
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(SNAPSHOT_KEY);
      req.onsuccess = () => finish(req.result || null);
      req.onerror = () => finish(null);
      tx.onabort = () => finish(null);
    } catch {
      finish(null);
    }
  });
}

function writeToIndexedDB(db, snapshot) {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(snapshot, SNAPSHOT_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function readFromNativeBridge() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.CarpeDiemNative?.loadState?.();
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data || parsed || null;
  } catch {
    return null;
  }
}

function readFromLocalStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FALLBACK_LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function hydrateStoreShape(raw) {
  const clean = createEmptyStore();
  if (!isPlainObject(raw)) return clean;
  for (const [col, docs] of Object.entries(raw)) {
    if (!isSafeKey(col) || !ALLOWED_COLLECTIONS.has(col)) continue;
    if (!isPlainObject(docs)) continue;
    const sanitizedDocs = {};
    for (const [id, data] of Object.entries(docs)) {
      if (!isSafeKey(id) || !isPlainObject(data)) continue;
      sanitizedDocs[id] = normalizeValue(data);
    }
    clean[col] = sanitizedDocs;
  }
  return clean;
}

export async function ensureStoreReady() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (typeof window === "undefined") {
      return memoryStore;
    }

    const isNativeAndroid = typeof window.CarpeDiemNative?.loadState === "function";
    let loaded = null;

    if (isNativeAndroid) {
      // Instant synchronous read from app-private JSON file inside Android APK
      loaded = readFromNativeBridge();
      if (loaded) {
        // Open IndexedDB quietly in background without blocking first paint
        openIndexedDB().then((db) => {
          idbHandle = db;
        });
      } else {
        // Fallback to IndexedDB if native file is empty/missing (e.g. upgrade from older build)
        idbHandle = await openIndexedDB();
        if (idbHandle) {
          loaded = await readFromIndexedDB(idbHandle);
        }
      }
    } else {
      // On web, hydrate immediately from IndexedDB (bounded by 800ms timeout)
      idbHandle = await openIndexedDB();
      if (idbHandle) {
        loaded = await readFromIndexedDB(idbHandle);
      }
      if (!loaded) {
        loaded = readFromLocalStorage();
      }
    }

    if (loaded) {
      memoryStore = hydrateStoreShape(loaded);
    }
    return memoryStore;
  })();
  return initPromise;
}

function persistNow() {
  if (typeof window === "undefined") return Promise.resolve(true);
  const snapshot = cloneDoc(memoryStore);
  let idbPromise = Promise.resolve(true);

  if (idbHandle) {
    idbPromise = writeToIndexedDB(idbHandle, snapshot).then((ok) => {
      if (!ok) lastPersistError = "IndexedDB write failed; fallback mirror kept.";
      else lastPersistError = null;
      return ok;
    });
  }

  const isNativeAndroid = typeof window.CarpeDiemNative?.saveState === "function";

  if (isNativeAndroid) {
    // Async background file write in MainActivity.kt (never blocks UI thread)
    const json = JSON.stringify({
      app: "CarpeDiem",
      schemaVersion: 1,
      updatedAt: new Date().toISOString(),
      data: snapshot,
    });
    try {
      const saved = window.CarpeDiemNative.saveState(json);
      if (saved === false) lastPersistError = "Native file save returned false.";
    } catch {
      lastPersistError = "Native file save threw an error.";
    }
  } else {
    // Keep localStorage mirror as lightweight backup on web
    try {
      window.localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(snapshot));
    } catch {
      if (!idbHandle) lastPersistError = "Browser storage quota exceeded or blocked.";
    }
  }

  return idbPromise;
}

function schedulePersist() {
  if (typeof window === "undefined") return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistTimer = null;
    persistNow();
  }, 150);
}

// Flush pending writes right away when Android backgrounds or closes the app
if (typeof window !== "undefined") {
  const flush = () => {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
      persistNow();
    }
  };
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", flush);
}

export function subscribeLocalChanges(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notifyChange() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {}
  });
}

// === Firestore-Compatible Local Document Primitives ===

export const localDb = { __isLocalFirstDb: true };

export function collection(_db, name) {
  return { kind: "collection", name };
}

export function doc(first, colName, id) {
  if (first && first.kind === "collection") {
    const newId = colName ? String(colName) : generateId();
    return { kind: "doc", col: first.name, id: newId };
  }
  return { kind: "doc", col: colName, id: String(id || generateId()) };
}

export function serverTimestamp() {
  return new Date().toISOString();
}

export function where(field, op, value) {
  return { kind: "where", field, op, value };
}

export function orderBy(field, direction = "asc") {
  return { kind: "orderBy", field, direction };
}

export function query(colRef, ...constraints) {
  return {
    kind: "query",
    col: colRef.name || colRef.col,
    constraints: constraints.filter(Boolean),
  };
}

function getField(obj, field) {
  if (!field || typeof field !== "string") return undefined;
  if (!field.includes(".")) {
    return isSafeKey(field) && obj && Object.prototype.hasOwnProperty.call(obj, field)
      ? obj[field]
      : undefined;
  }
  return field.split(".").reduce((acc, part) => {
    if (acc == null || !isSafeKey(part) || !Object.prototype.hasOwnProperty.call(acc, part)) {
      return undefined;
    }
    return acc[part];
  }, obj);
}

function matchesWhere(data, c) {
  const actual = getField(data, c.field);
  switch (c.op) {
    case "==":
      return actual === c.value;
    case "!=":
      return actual !== c.value;
    case "<":
      return actual < c.value;
    case "<=":
      return actual <= c.value;
    case ">":
      return actual > c.value;
    case ">=":
      return actual >= c.value;
    case "in":
      return Array.isArray(c.value) && c.value.includes(actual);
    default:
      return true;
  }
}

function makeDocSnapshot(col, id, rawData) {
  const existsVal = rawData !== undefined && rawData !== null;
  const ref = { kind: "doc", col, id };
  return {
    id,
    ref,
    exists: () => existsVal,
    data: () => (existsVal ? cloneDoc(rawData) : undefined),
  };
}

function ensureCol(name) {
  if (!memoryStore[name]) memoryStore[name] = {};
  return memoryStore[name];
}

export async function getDoc(ref) {
  await ensureStoreReady();
  const bucket = ensureCol(ref.col);
  return makeDocSnapshot(ref.col, ref.id, bucket[ref.id]);
}

export async function getDocs(qOrCol) {
  await ensureStoreReady();
  const colName = qOrCol.kind === "query" ? qOrCol.col : qOrCol.name;
  const constraints = qOrCol.kind === "query" ? qOrCol.constraints : [];
  const bucket = ensureCol(colName);

  let entries = Object.entries(bucket);
  for (const c of constraints) {
    if (c.kind === "where") {
      entries = entries.filter(([, data]) => matchesWhere(data, c));
    }
  }
  for (const c of constraints) {
    if (c.kind === "orderBy") {
      const dir = c.direction === "desc" ? -1 : 1;
      entries.sort(([, a], [, b]) => {
        const av = getField(a, c.field);
        const bv = getField(b, c.field);
        if (av === bv) return 0;
        if (av === undefined || av === null) return 1;
        if (bv === undefined || bv === null) return -1;
        return av > bv ? dir : -dir;
      });
    }
  }

  const docs = entries.map(([id, data]) => makeDocSnapshot(colName, id, data));
  return {
    docs,
    empty: docs.length === 0,
    size: docs.length,
    forEach: (cb) => docs.forEach(cb),
  };
}

function applySetOp(ref, data, options) {
  const bucket = ensureCol(ref.col);
  if (options && options.merge) {
    bucket[ref.id] = applyMerge(bucket[ref.id] || {}, data);
  } else {
    bucket[ref.id] = applyMerge({}, data);
  }
}

function applyUpdateOp(ref, data) {
  const bucket = ensureCol(ref.col);
  if (!bucket[ref.id]) {
    throw new Error(`Document not found: ${ref.col}/${ref.id}`);
  }
  bucket[ref.id] = applyMerge(bucket[ref.id], data);
}

function applyDeleteOp(ref) {
  const bucket = ensureCol(ref.col);
  delete bucket[ref.id];
}

export async function setDoc(ref, data, options) {
  await ensureStoreReady();
  applySetOp(ref, data, options);
  schedulePersist();
  notifyChange();
}

export async function updateDoc(ref, data) {
  await ensureStoreReady();
  applyUpdateOp(ref, data);
  schedulePersist();
  notifyChange();
}

export async function deleteDoc(ref) {
  await ensureStoreReady();
  applyDeleteOp(ref);
  schedulePersist();
  notifyChange();
}

export function writeBatch() {
  const ops = [];
  return {
    set(ref, data, options) {
      ops.push({ type: "set", ref, data, options });
      return this;
    },
    update(ref, data) {
      ops.push({ type: "update", ref, data });
      return this;
    },
    delete(ref) {
      ops.push({ type: "delete", ref });
      return this;
    },
    async commit() {
      await ensureStoreReady();
      for (const op of ops) {
        if (op.type === "set") applySetOp(op.ref, op.data, op.options);
        else if (op.type === "update") applyUpdateOp(op.ref, op.data);
        else if (op.type === "delete") applyDeleteOp(op.ref);
      }
      schedulePersist();
      notifyChange();
    },
  };
}

export function runTransaction(_db, updateFn) {
  const task = txQueue.then(async () => {
    await ensureStoreReady();
    const stagedSnapshot = cloneDoc(memoryStore);
    const ops = [];

    const tx = {
      async get(ref) {
        const bucket = stagedSnapshot[ref.col] || {};
        return makeDocSnapshot(ref.col, ref.id, bucket[ref.id]);
      },
      set(ref, data, options) {
        ops.push({ type: "set", ref, data, options });
        return tx;
      },
      update(ref, data) {
        ops.push({ type: "update", ref, data });
        return tx;
      },
      delete(ref) {
        ops.push({ type: "delete", ref });
        return tx;
      },
    };

    const result = await updateFn(tx);

    // Apply atomically only if updateFn succeeded without throwing
    for (const op of ops) {
      if (op.type === "set") applySetOp(op.ref, op.data, op.options);
      else if (op.type === "update") applyUpdateOp(op.ref, op.data);
      else if (op.type === "delete") applyDeleteOp(op.ref);
    }
    schedulePersist();
    notifyChange();
    return result;
  });

  // Never let a failed transaction wedge the queue
  txQueue = task.catch(() => {});
  return task;
}

// === Backup / Restore / Sync-Ready Helpers ===

export async function exportAllData() {
  await ensureStoreReady();
  return {
    app: "CarpeDiem",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: cloneDoc(memoryStore),
  };
}

export function validateBackupPayload(payload) {
  if (!isPlainObject(payload)) {
    throw new Error("Invalid backup file.");
  }
  if (payload.app !== undefined && payload.app !== "CarpeDiem") {
    throw new Error("Backup file does not belong to CarpeDiem.");
  }
  if (payload.schemaVersion !== undefined && Number(payload.schemaVersion) > 1) {
    throw new Error("Backup schema version is newer than this app supports.");
  }

  const serializedSize = JSON.stringify(payload).length;
  if (serializedSize > MAX_IMPORT_BYTES) {
    throw new Error("Backup file exceeds the 10 MB safety limit.");
  }

  const source = payload.app === "CarpeDiem" && payload.data !== undefined ? payload.data : payload;
  if (!isPlainObject(source)) {
    throw new Error("Backup data format not recognized.");
  }

  const recognizedKeys = Object.keys(source).filter((k) => isSafeKey(k) && ALLOWED_COLLECTIONS.has(k));
  if (recognizedKeys.length === 0) {
    throw new Error("Backup file contains no recognized CarpeDiem collections.");
  }

  return hydrateStoreShape(source);
}

export async function importAllData(payload, { mode = "replace" } = {}) {
  if (mode !== "replace" && mode !== "merge") {
    throw new Error("Invalid import mode.");
  }
  const normalized = validateBackupPayload(payload);

  const task = txQueue.then(async () => {
    await ensureStoreReady();
    if (mode === "merge") {
      for (const [col, docs] of Object.entries(normalized)) {
        const target = ensureCol(col);
        for (const [id, data] of Object.entries(docs)) {
          target[id] = cloneDoc(data);
        }
      }
    } else {
      memoryStore = normalized;
    }

    await persistNow();
    notifyChange();
    return getStorageStats();
  });

  txQueue = task.catch(() => {});
  return task;
}

export async function resetAllLocalData() {
  const task = txQueue.then(async () => {
    await ensureStoreReady();
    memoryStore = createEmptyStore();
    await persistNow();
    notifyChange();
  });
  txQueue = task.catch(() => {});
  return task;
}

export function getStorageStats() {
  return {
    mode:
      typeof window !== "undefined" && window.CarpeDiemNative
        ? "Android local file + IndexedDB"
        : idbHandle
          ? "IndexedDB (on device)"
          : "Local storage (on device)",
    tasksCount: Object.keys(memoryStore.tasks || {}).length,
    rewardsCount: Object.keys(memoryStore.rewards || {}).length,
    inventoryCount: Object.keys(memoryStore.inventory || {}).length,
    modulesCount: Object.keys(memoryStore.modules || {}).length,
    lastPersistError,
  };
}

export function flushLocalStorage() {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  return persistNow();
}

export function __resetMemoryForTests() {
  memoryStore = createEmptyStore();
  initPromise = null;
  idbHandle = null;
  lastPersistError = null;
}
