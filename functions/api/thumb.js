// POST /api/thumb?id=... — 촬영 기기가 업로드 직후 작은 미리보기(가로 480px JPEG)를 올림. 추첨 화면의 사진 벽에서 씀
import { json, ID_RE, keyOf, safeEqual } from "../_lib.js";

const MAX = 400 * 1024;
export const thumbKey = (id) => `t/${id}.jpg`;

export async function onRequestPost({ request, env }) {
  if (!env.PHOTOS || !env.EVENT_CODE) return json({ ok: false }, 500);
  if (!safeEqual(request.headers.get("X-Event-Code"), env.EVENT_CODE)) return json({ ok: false, error: "행사 코드가 맞지 않아요." }, 401);
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!ID_RE.test(id)) return json({ ok: false, error: "잘못된 사진 ID" }, 400);
  if (!(await env.PHOTOS.head(keyOf(id)))) return json({ ok: false, error: "원본 사진이 없어요." }, 404);
  const buf = await request.arrayBuffer();
  const b = new Uint8Array(buf, 0, Math.min(3, buf.byteLength));
  if (!buf.byteLength || buf.byteLength > MAX || b[0] !== 0xff || b[1] !== 0xd8) return json({ ok: false, error: "미리보기 형식이 맞지 않아요." }, 415);
  await env.PHOTOS.put(thumbKey(id), buf, { httpMetadata: { contentType: "image/jpeg" } });
  return json({ ok: true });
}
