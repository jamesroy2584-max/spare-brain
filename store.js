/* On-device storage. localStorage for tasks, IndexedDB for photos. Falls back to memory when blocked.
   v302: every save reports what happened ("ok" = saved on this phone, "temp" = kept only until the app closes,
   "fail" = not kept), reads always return the newest copy, and a photo save only counts once the database finishes. */
window.store = (() => {
  const mem = {}, dirty = new Set(), hold = new Set(); // hold: keep what's on the phone as it is; new changes stay in memory
  let ls = null;
  try { ls = window.localStorage; ls.setItem("_t", "1"); ls.removeItem("_t"); } catch (e) { ls = null; }
  const tell = (ok, what) => { try { window.dispatchEvent(new CustomEvent("nm-save", { detail: { ok, what } })); } catch (e) {} };
  const api = {
    get(k, d) { try { const v = ls && !dirty.has(k) ? ls.getItem(k) : mem[k]; return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) {
      let s; try { s = JSON.stringify(v); } catch (e) { tell(false, "data"); return "fail"; }
      if (hold.has(k)) { mem[k] = s; dirty.add(k); return "temp"; }
      if (ls) { try { ls.setItem(k, s); dirty.delete(k); delete mem[k]; tell(true, "data"); return "ok"; } catch (e) {} }
      mem[k] = s; dirty.add(k); if (ls) tell(false, "data"); return "temp";
    },
    hold(k) { hold.add(k); }, release(k) { hold.delete(k); }, held(k) { return hold.has(k); },
    raw(k) { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } }, // the saved text as it is, even when it can't be read
    del(k) { dirty.delete(k); delete mem[k]; if (ls) { try { ls.removeItem(k); } catch (e) {} } },
    persistent: !!ls
  };
  return api;
})();

window.photos = (() => {
  const mem = new Map();
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const r = indexedDB.open("wdidn", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("photos");
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  // Resolves only when the whole transaction finishes (or fails / is aborted).
  async function tx(mode, fn) {
    const d = await db();
    if (!d) return { ok: false, v: null };
    return new Promise((res) => {
      try {
        const t = d.transaction("photos", mode), s = t.objectStore("photos");
        let v = null;
        const r = fn(s);
        r.onsuccess = () => { v = r.result ?? null; };
        t.oncomplete = () => res({ ok: true, v });
        t.onerror = () => res({ ok: false, v: null });
        t.onabort = () => res({ ok: false, v: null });
      } catch (e) { res({ ok: false, v: null }); }
    });
  }
  const tell = (ok) => { try { window.dispatchEvent(new CustomEvent("nm-save", { detail: { ok, what: "photo" } })); } catch (e) {} };
  const hidden = (k) => String(k).startsWith("_"); // internal records (the before-restore copy) never go into backups
  return {
    async get(id) { if (mem.has(id)) return mem.get(id); const { v } = await tx("readonly", (s) => s.get(id)); if (v && !hidden(id)) mem.set(id, v); return v; },
    async set(id, data) { if (!hidden(id)) mem.set(id, data); const { ok } = await tx("readwrite", (s) => s.put(data, id)); if (!hidden(id)) tell(ok); return ok; },
    async del(id) { mem.delete(id); const { ok } = await tx("readwrite", (s) => s.delete(id)); return ok; },
    async clear() { mem.clear(); return (await tx("readwrite", (s) => s.clear())).ok; }, // everything, the hidden safety copies too
    async all() { const d = await db(); const out = {}; if (d) { const keys = (await tx("readonly", (s) => s.getAllKeys())).v || []; for (const k of keys) if (!hidden(k)) out[k] = await this.get(k); } for (const [k, v] of mem) if (!hidden(k)) out[k] = v; return out; }
  };
})();

/* v302: if the app fails to start right after a restore, put back what was there before. */
(() => {
  let busy = false;
  window.addEventListener("error", async (e) => {
    if (busy || !e.filename || !e.filename.startsWith(location.origin)) return; /* only the app's own files, not outside scripts */ let rs = null; try { rs = JSON.parse(localStorage.getItem("nm_rs") || "null"); } catch (e) {}
    if (!rs) return; busy = true;
    try {
      let prev = localStorage.getItem("nextmove_prev");
      if (!prev) { try { prev = await window.photos.get("_prev"); } catch (e) {} }
      localStorage.removeItem("nm_rs");
      if (prev) { localStorage.setItem("nextmove", prev); localStorage.removeItem("nextmove_prev"); localStorage.setItem("nm_rsfail", "1"); location.reload(); }
    } catch (e) {}
  });
})();
