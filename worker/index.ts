// The server. It hosts the app and keeps one small live room per toli.
import { DurableObject } from "cloudflare:workers";
import * as B from "../shared/bahana";
import * as M from "../shared/meet";
import * as T from "../shared/toli";

type Env = { ROOMS: DurableObjectNamespace<Room>; ASSETS: Fetcher };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0 or 1
const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map((n) => LETTERS[n % 32]).join("");
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const KEEP = 90 * 864e5; // a room nobody opens for 90 days is deleted

export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const origin = req.headers.get("Origin"); if (origin && new URL(origin).hostname !== url.hostname) return json({ error: "Wrong site" }, 403);
    try {
      if (url.pathname === "/api/toli" && req.method === "POST") {
        const body = await read(req);
        for (let i = 0; i < 4; i++) { const code = newCode(), made = await env.ROOMS.getByName(code).create(code, body); if (made) return json(made, 201); }
        return json({ error: "Try again" }, 503);
      }
      const m = url.pathname.match(/^\/api\/toli\/([A-Z2-9]{6})(\/join|\/live)?$/); if (!m) return json({ error: "Not found" }, 404);
      const room = env.ROOMS.getByName(m[1]);
      if (m[2] === "/live") return req.headers.get("Upgrade") === "websocket" ? room.fetch(req) : json({ error: "Live only" }, 426);
      if (m[2] === "/join") { if (req.method !== "POST") return json({ error: "Not found" }, 404); const r = await room.join(await read(req)); return json(r, "error" in r ? 409 : 200); }
      const peek = await room.peek(); return peek ? json(peek) : json({ error: "No toli with this code" }, 404);
    } catch (e) { return e instanceof SyntaxError || e instanceof RangeError ? json({ error: "Bad request" }, 400) : json({ error: "Server error" }, 500); }
  },
} satisfies ExportedHandler<Env>;

async function read(req: Request) { const t = await req.text(); if (t.length > 9000) throw new RangeError("too big"); return JSON.parse(t) as Record<string, unknown>; }

export class Room extends DurableObject<Env> {
  private toli: T.Toli | null = null; private keys: Record<string, string> = {}; private pins: Record<string, number> = {}; private hits = new Map<string, number[]>(); private wrong = new Map<string, number>();
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.toli = (await ctx.storage.get<T.Toli>("toli")) ?? null; this.keys = (await ctx.storage.get<Record<string, string>>("keys")) ?? {}; this.pins = (await ctx.storage.get<Record<string, number>>("pins")) ?? {}; });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  private async save(t: T.Toli) {
    if (t === this.toli) return; this.toli = t;
    await this.ctx.storage.put({ toli: t, keys: this.keys, pins: this.pins }); await this.ctx.storage.setAlarm(Date.now() + KEEP);
    const msg = JSON.stringify({ toli: t }); for (const ws of this.ctx.getWebSockets("in")) try { ws.send(msg); } catch { /* closing */ }
  }
  async alarm() { await this.ctx.storage.deleteAll(); this.toli = null; this.keys = {}; this.pins = {}; }

  private async member(p: Record<string, unknown>) {
    const today = T.nearToday(p.today) ? p.today : T.dayKey(), key = crypto.randomUUID() + crypto.randomUUID(), id = crypto.randomUUID().slice(0, 8);
    this.keys = { ...this.keys, [id]: await hash(key) };
    const joined = T.isDay(p.joined) && p.joined <= today ? p.joined : today;
    return { key, today, m: { id, name: T.text(p.name, 16) || "Friend", look: T.cleanLook(p.look), joined, days: T.cleanDays(p.days, today), best: T.cleanBest(p.best), helped: 0, week: M.cleanWeek(p.week), likes: M.cleanLikes(p.likes) } satisfies T.Member };
  }
  async create(code: string, p: Record<string, unknown>) {
    if (this.toli) return null; const { key, today, m } = await this.member(p);
    await this.save(T.addMember({ code, name: T.text(p.toli, 24) || `${m.name}'s toli`, members: [], feed: [], meets: [] }, m, today));
    return { code, id: m.id, key, toli: this.toli! };
  }
  async join(p: Record<string, unknown>) {
    if (!this.toli) return { error: "No toli with this code" }; if (this.toli.members.length >= T.MAX_MEMBERS) return { error: "This toli is full" };
    const { key, today, m } = await this.member(p); await this.save(T.addMember(this.toli, m, today)); return { code: this.toli.code, id: m.id, key, toli: this.toli };
  }
  async peek() { return this.toli && { code: this.toli.code, name: this.toli.name, members: this.toli.members.map((m) => ({ name: m.name, look: m.look })) }; }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server, ["in"]); return new Response(null, { status: 101, webSocket: client });
  }
  private busy(id: string) { const now = Date.now(), list = (this.hits.get(id) ?? []).filter((t) => now - t < 10_000); list.push(now); this.hits.set(id, list); return list.length > 25; }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== "string" || raw.length > 9000) return ws.close(1009, "too big");
    let p: Record<string, unknown>; try { p = JSON.parse(raw); } catch { return ws.close(1003, "bad message"); }
    const id = T.text(p.id, 8), t = this.toli;
    // Every message carries the member's secret key. Only its hash is stored here.
    if (!t || !Object.hasOwn(this.keys, id) || this.keys[id] !== (await hash(String(p.key)))) { ws.send(JSON.stringify({ gone: true })); return ws.close(4001, "unknown member"); }
    if (this.busy(id)) return ws.close(1008, "too fast"); if (!T.nearToday(p.today)) return ws.send(JSON.stringify({ error: "Please check your phone's date" }));
    const today = p.today;
    if (p.type === "sync") { const me = t.members.find((m) => m.id === id)!; const next = T.sync(t, id, { today, days: T.cleanDays(p.days, today), name: T.text(p.name, 16) || me.name, look: T.cleanLook(p.look), best: T.cleanBest(p.best), joined: T.isDay(p.joined) && p.joined <= today ? p.joined : me.joined, week: M.cleanWeek(p.week), likes: M.cleanLikes(p.likes) }); JSON.stringify(next) === JSON.stringify(t) ? ws.send(JSON.stringify({ toli: t })) : await this.save(next); }
    else if (p.type === "dhappa") await this.save(T.dhappa(t, id, T.text(p.to, 8), Math.max(0, Math.min(T.DHAPPAS.length - 1, Number(p.text) | 0)), today));
    else if (p.type === "meet") { const next = M.propose(t, id, { at: p.at, act: p.act, place: p.place, day: T.nearDay(p.day, 8) ? p.day : today }, Date.now()); next === t ? ws.send(JSON.stringify({ error: "There is already a plan around that time" })) : await this.save(next); }
    else if (p.type === "answer") await this.save(M.answer(t, id, T.text(p.meet, 8), p.yes === true));
    else if (p.type === "here") await this.arrive(ws, t, id, T.text(p.meet, 8), Number(p.pin));
    else if (p.type === "bahana") await this.save(B.share(t, id, p.text, today));
    else if (p.type === "vote") await this.save(B.vote(t, id, T.text(p.bahana, 8), today));
    else if (p.type === "clap") await this.save(T.clap(t, id, T.text(p.note, 8)));
    else if (p.type === "leave") { const { [id]: _, ...rest } = this.keys; this.keys = rest; const next = T.leave(t, id); if (next.members.length) await this.save(next); else await this.alarm(); ws.close(1000, "left"); }
  }
  // The first person to arrive gets a number on their phone. Friends type it in, so both must be in the same place.
  private async arrive(ws: WebSocket, t: T.Toli, id: string, meet: string, pin: number) {
    const m = t.meets.find((x) => x.id === meet), say = (o: object) => ws.send(JSON.stringify(o)); if (!m || !M.canArrive(m, Date.now())) return say({ error: "It's not time yet" });
    if (!m.here.length) this.pins = { ...Object.fromEntries(Object.entries(this.pins).slice(-10)), [meet]: 100 + (crypto.getRandomValues(new Uint16Array(1))[0] % 900) };
    else if (!m.here.includes(id) && pin !== this.pins[meet]) { const k = id + meet, n = (this.wrong.get(k) ?? 0) + 1; this.wrong.set(k, n); return say({ error: n > 8 ? "Too many tries. Ask a friend to read it out again later." : "That's not the number on your friend's phone" }); }
    if ((this.wrong.get(id + meet) ?? 0) > 8) return; await this.save(M.arrive(t, id, meet, Date.now())); say({ pin: { meet, n: this.pins[meet] } });
  }
  async webSocketClose(ws: WebSocket, code: number) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch { /* already closed */ } }
}
