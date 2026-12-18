// /admin/rig — 경품 추첨 "다음 당첨" 지정 목록 (관리자만). 추첨 화면은 이 목록의 첫 사진(아직 당첨 안 된)에 멈춰요.
//   GET  → { ok, queue: [id, ...] }
//   POST { add: id } 맨 뒤에 추가 · { remove: id } 빼기 · { clear: true } 모두 비우기
import { json, ID_RE } from "../_lib.js";

const KEY = "meta/rig.json";
async function read(env) {
  const o = await env.PHOTOS.get(KEY);
  if (!o) return [];
  try { const j = await o.json(); return Array.isArray(j.queue) ? j.queue.filter(x => ID_RE.test(x)) : []; } catch { return []; }
}

export async function onRequestGet({ env }) {
  if (!env.PHOTOS) return json({ ok: false, error: "R2 버킷(PHOTOS)이 연결되지 않았어요." }, 500);
  return json({ ok: true, queue: await read(env) });
}

export async function onRequestPost({ request, env }) {
  if (!env.PHOTOS) return json({ ok: false, error: "R2 버킷(PHOTOS)이 연결되지 않았어요." }, 500);
  let body = {};
  try { body = await request.json(); } catch {}
  let q = await read(env);
  if (body.clear) q = [];
  if (ID_RE.test(body.add || "") && !q.includes(body.add)) q.push(body.add);
  if (ID_RE.test(body.remove || "")) q = q.filter(x => x !== body.remove);
  await env.PHOTOS.put(KEY, JSON.stringify({ queue: q }), { httpMetadata: { contentType: "application/json" } });
  return json({ ok: true, queue: q });
}
