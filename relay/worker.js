/* Out & Back relay: a tiny stand-in for ntfy.sh on your own free Cloudflare account.
   It only ever sees encrypted text (the app encrypts before sending), keeps messages 3 days, then deletes them.
   Speaks the bits of the ntfy API the app uses:
     POST /<topic>                       body = message                      -> {id,time,event,topic,message}
     PUT  /<topic>  (Filename, Message)  body = attachment, header = message -> {..., attachment:{name,url,size}}
     GET  /<topic>/json?poll=1&since=…   since = message id | 10m/12h/2d | unix seconds | all  -> one JSON message per line
     GET  /file/<id>                     the attachment
   Topics look like pt-<32 hex>, exactly as the app makes them; anything else is refused.
   It also keeps the shared Shards booster boxes (see below). */
const TOPIC = /^pt-[0-9a-f]{32}$/;
const KEEP_S = 3 * 86400;             // keep messages and files for 3 days
const MAX_MSG = 16 * 1024;            // a message (encrypted location / note) is small
const MAX_FILE = 4 * 1024 * 1024;     // photo or voice note, encrypted
const MAX_LIST = 300;                 // at most this many messages per poll
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS", "Access-Control-Allow-Headers": "Filename,Message,Content-Type,Title,Priority,Tags" };
const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", ...CORS } });
const err = (st, m) => json({ code: st, http: st, error: m }, st);
const newId = () => { const a = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", b = crypto.getRandomValues(new Uint8Array(12)); let s = ""; for (const x of b) s += a[x % a.length]; return s; };

/* ---------- Shards booster boxes ----------
   Every player opens packs from the same box per pack type. A box has 24 packs; exactly 2 of them hold a Legendary.
   GET /shards/boxes        -> {"E":{"n":3,"left":17,"legs":1}, ...}   (a pack type that was never opened is missing: a new sealed box)
   GET /shards/pull/<type>  -> takes the next pack: {"n","leg","left","legs","emptied","next":{"n","left","legs"}}
   When the last pack is taken, the next box (n + 1) is put in its place straight away. */
const BOX = 24, BOXL = 2, PTYPE = /^[ETGSHIFUX]2?$/;   // a "2" after the letter: the Riftfall (set 2) box
let shReady = false;
const newBox = () => { const k = Array(BOX).fill("0"); for (let i = 0; i < BOXL; i++) k[i] = "1";
  for (let i = k.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [k[i], k[j]] = [k[j], k[i]]; } return k.join(""); };
const view = r => ({ n: r.n, left: r.k.length, legs: (r.k.match(/1/g) || []).length });
async function shards(env, p) {
  if (!shReady) { await env.DB.prepare("CREATE TABLE IF NOT EXISTS shard_boxes (pid TEXT PRIMARY KEY, n INTEGER NOT NULL, k TEXT NOT NULL, t INTEGER NOT NULL)").run(); shReady = true; }
  const nc = { "Cache-Control": "no-store" };
  if (p[1] === "boxes") {
    const rows = (await env.DB.prepare("SELECT pid, n, k FROM shard_boxes").all()).results || [], o = {};
    for (const r of rows) o[r.pid] = view(r);
    return new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json", ...nc, ...CORS } });
  }
  if (p[1] === "pull" && PTYPE.test(p[2] || "")) {
    const pid = p[2];
    for (let tries = 0; tries < 8; tries++) {
      let r = await env.DB.prepare("SELECT n, k FROM shard_boxes WHERE pid = ?").bind(pid).first();
      if (!r) { await env.DB.prepare("INSERT OR IGNORE INTO shard_boxes (pid, n, k, t) VALUES (?, 1, ?, ?)").bind(pid, newBox(), Date.now()).run(); continue; }
      const leg = r.k.endsWith("1"), rest = r.k.slice(0, -1), emptied = rest.length === 0;
      const after = emptied ? { n: r.n + 1, k: newBox() } : { n: r.n, k: rest };
      // only one phone can take this pack: the update only goes through if nobody changed the box in between
      const res = await env.DB.prepare("UPDATE shard_boxes SET n = ?, k = ?, t = ? WHERE pid = ? AND n = ? AND k = ?").bind(after.n, after.k, Date.now(), pid, r.n, r.k).run();
      if (res.meta && res.meta.changes === 1) {
        return new Response(JSON.stringify({ n: r.n, leg, left: rest.length, legs: (rest.match(/1/g) || []).length, emptied, next: view(after) }), { headers: { "Content-Type": "application/json", ...nc, ...CORS } });
      }
      await new Promise(z => setTimeout(z, 15 + Math.random() * 60));   // someone else took a pack at the same moment: look again
    }
    return err(503, "box busy, try again");
  }
  return err(404, "unknown");
}

/* ---------- Shards save: one collection for Out & Back and the Shards app ----------
   The key is a long random secret that only your phone knows (it is the address of your save, so keep it private).
   GET  /shards/save/<key>                        -> {"rev":7,"t":...,"data":"..."}   ({"rev":0} when there is none yet)
   POST /shards/save/<key>   body {"base":7,"data":"..."} -> {"ok":true,"rev":8}
                             when the save moved on since base: {"conflict":true,"rev":9,"data":"..."} (merge and try again) */
const SKEY = /^[A-Za-z0-9]{24,64}$/, MAX_SAVE = 256 * 1024;
let svReady = false;
async function shardSave(req, env, key) {
  if (!SKEY.test(key)) return err(400, "bad key");
  if (!svReady) { await env.DB.prepare("CREATE TABLE IF NOT EXISTS shard_saves (k TEXT PRIMARY KEY, rev INTEGER NOT NULL, t INTEGER NOT NULL, data TEXT NOT NULL)").run(); svReady = true; }
  const nc = { "Cache-Control": "no-store" }, out = o => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json", ...nc, ...CORS } });
  const row = await env.DB.prepare("SELECT rev, t, data FROM shard_saves WHERE k = ?").bind(key).first();
  if (req.method === "GET") return out(row ? { rev: row.rev, t: row.t, data: row.data } : { rev: 0 });
  if (req.method !== "POST" && req.method !== "PUT") return err(405, "use GET or POST");
  const txt = await req.text(); if (txt.length > MAX_SAVE) return err(413, "save too big");
  let b; try { b = JSON.parse(txt); } catch (e) { return err(400, "not JSON"); }
  if (typeof b.data !== "string" || typeof b.base !== "number") return err(400, "need base and data");
  const cur = row ? row.rev : 0;
  if (b.base !== cur) return out({ conflict: true, rev: cur, t: row ? row.t : 0, data: row ? row.data : "" });
  const t = Date.now(), r = row
    ? await env.DB.prepare("UPDATE shard_saves SET rev = ?, t = ?, data = ? WHERE k = ? AND rev = ?").bind(cur + 1, t, b.data, key, cur).run()
    : await env.DB.prepare("INSERT OR IGNORE INTO shard_saves (k, rev, t, data) VALUES (?, 1, ?, ?)").bind(key, t, b.data).run();
  if (!r.meta || !r.meta.changes) { const now = await env.DB.prepare("SELECT rev, t, data FROM shard_saves WHERE k = ?").bind(key).first(); return out({ conflict: true, rev: now.rev, t: now.t, data: now.data }); }
  return out({ ok: true, rev: cur + 1, t });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname.split("/").filter(Boolean);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method === "GET" && p.length === 0) return new Response("Out & Back relay is running.", { headers: CORS });

    // attachment download
    if (req.method === "GET" && p[0] === "file" && p[1]) {
      const rows = (await env.DB.prepare("SELECT data FROM files WHERE id = ? ORDER BY part").bind(p[1]).all()).results || [];
      if (!rows.length) return err(404, "not found (files are kept 3 days)");
      // D1 hands back a blob as a list of numbers; a file is stored in pieces (a D1 row holds at most 2 MB)
      const parts = rows.map(r => r.data instanceof ArrayBuffer ? new Uint8Array(r.data) : Uint8Array.from(r.data)), bytes = new Uint8Array(parts.reduce((n, x) => n + x.length, 0));
      let at = 0; for (const x of parts) { bytes.set(x, at); at += x.length; }
      return new Response(bytes, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, max-age=86400", ...CORS } });
    }

    // Shards: your own save, so Out & Back and the Shards app share one collection
    if (p[0] === "shards" && p[1] === "save") return shardSave(req, env, p[2] || "");
    // Shards: booster boxes shared by every player (one box per pack type at a time)
    if (req.method === "GET" && p[0] === "shards") return shards(env, p);

    const topic = p[0];
    if (!topic || !TOPIC.test(topic)) return err(400, "unknown topic");

    // poll
    if (req.method === "GET" && p[1] === "json") {
      const since = url.searchParams.get("since") || "all";
      let q, args;
      const now = Math.floor(Date.now() / 1000);
      if (since === "all") { q = "time >= ?"; args = [now - KEEP_S]; }
      else if (/^\d+$/.test(since)) { q = "time >= ?"; args = [+since]; }
      else if (/^\d+[smhd]$/.test(since)) { const n = parseInt(since), u = { s: 1, m: 60, h: 3600, d: 86400 }[since.slice(-1)]; q = "time >= ?"; args = [now - n * u]; }
      else {
        const ref = await env.DB.prepare("SELECT seq FROM messages WHERE id = ? AND topic = ?").bind(since, topic).first();
        if (ref) { q = "seq > ?"; args = [ref.seq]; } else { q = "time >= ?"; args = [now - 12 * 3600]; }   // unknown id: like ntfy, fall back
      }
      const rows = await env.DB.prepare(`SELECT id, time, message, att_name, att_size FROM messages WHERE topic = ? AND ${q} ORDER BY seq LIMIT ${MAX_LIST}`).bind(topic, ...args).all();
      const base = url.origin;
      const lines = (rows.results || []).map(r => JSON.stringify({ id: r.id, time: r.time, event: "message", topic, message: r.message,
        ...(r.att_name ? { attachment: { name: r.att_name, size: r.att_size, url: `${base}/file/${r.id}` } } : {}) }));
      return new Response(lines.length ? lines.join("\n") + "\n" : "", { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store", ...CORS } });
    }

    // publish
    if ((req.method === "POST" || req.method === "PUT") && p.length === 1) {
      const fname = req.headers.get("Filename");
      const body = new Uint8Array(await req.arrayBuffer());
      const id = newId(), time = Math.floor(Date.now() / 1000);
      let message, att = null;
      if (fname) {
        if (body.length > MAX_FILE) return err(413, "attachment too large");
        message = req.headers.get("Message") || req.headers.get("X-Message") || "";
        att = { name: fname.slice(0, 64), size: body.length };
        const PART = 1500000, st = [];
        for (let i = 0, k = 0; i < body.length || k === 0; i += PART, k++) st.push(env.DB.prepare("INSERT INTO files (id, part, topic, time, name, data) VALUES (?, ?, ?, ?, ?, ?)").bind(id, k, topic, time, att.name, body.slice(i, i + PART)));
        await env.DB.batch(st);
      } else {
        if (body.length > MAX_MSG) return err(413, "message too large");
        message = new TextDecoder().decode(body);
      }
      if (message.length > MAX_MSG) return err(413, "message too large");
      await env.DB.prepare("INSERT INTO messages (id, topic, time, message, att_name, att_size) VALUES (?, ?, ?, ?, ?, ?)").bind(id, topic, time, message, att ? att.name : null, att ? att.size : null).run();
      return json({ id, time, event: "message", topic, message, ...(att ? { attachment: { ...att, url: `${url.origin}/file/${id}` } } : {}) });
    }
    return err(405, "not supported");
  },

  // once a day: delete everything older than 3 days
  async scheduled(ev, env) {
    const cut = Math.floor(Date.now() / 1000) - KEEP_S;
    await env.DB.prepare("DELETE FROM messages WHERE time < ?").bind(cut).run();
    await env.DB.prepare("DELETE FROM files WHERE time < ?").bind(cut).run();
  },
};
