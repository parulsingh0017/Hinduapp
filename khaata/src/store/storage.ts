import * as SQLite from 'expo-sqlite';

export type Row = { kind: string; id: string; data: string };
/** On-device storage only. Nothing here talks to a server. */
export interface Storage {
  all(): Promise<Row[]>;
  put(rows: Row[]): Promise<void>;
  remove(kind: string, ids: string[]): Promise<void>;
  clear(): Promise<void>;
}

let opening: Promise<SQLite.SQLiteDatabase> | null = null;
const open = () =>
  (opening ??= (async () => {
    const db = await SQLite.openDatabaseAsync('khaata.db');
    await db.execAsync(`PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS records (kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (kind, id));`);
    return db;
  })());

// One write at a time, so overlapping transactions cannot collide.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T,>(job: () => Promise<T>) => {
  const run = queue.then(job, job);
  queue = run.catch(() => {});
  return run;
};

export const storage: Storage = {
  all: async () => (await open()).getAllAsync<Row>('SELECT kind, id, data FROM records ORDER BY rowid'),
  put: (rows) =>
    serial(async () => {
      const db = await open();
      await db.withTransactionAsync(async () => {
        for (const r of rows) await db.runAsync('INSERT INTO records (kind, id, data) VALUES (?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data', r.kind, r.id, r.data);
      });
    }),
  remove: (kind, ids) =>
    serial(async () => {
      const db = await open();
      await db.withTransactionAsync(async () => {
        for (const id of ids) await db.runAsync('DELETE FROM records WHERE kind = ? AND id = ?', kind, id);
      });
    }),
  clear: () => serial(async () => void (await (await open()).runAsync('DELETE FROM records'))),
};
