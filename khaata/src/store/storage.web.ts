import type { Row, Storage } from './storage';

// The browser version is for previewing. It keeps data in this browser's own storage.
const KEY = 'khaata:v1';
let rows = new Map<string, Row>();
const id = (r: { kind: string; id: string }) => `${r.kind}\u0000${r.id}`;
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...rows.values()]));
  } catch {
    // Private windows and embedded frames can refuse storage: keep going in memory.
  }
};
export const storage: Storage = {
  async all() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Row[];
      rows = new Map(saved.map((r) => [id(r), r]));
    } catch {
      rows = new Map();
    }
    return [...rows.values()];
  },
  async put(next) {
    for (const r of next) rows.set(id(r), r);
    save();
  },
  async remove(kind, ids) {
    for (const x of ids) rows.delete(id({ kind, id: x }));
    save();
  },
  async clear() {
    rows.clear();
    save();
  },
};
