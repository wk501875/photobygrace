// GET /img/:id — 사진 파일. ?dl=1 이면 다운로드로 받음, ?t=1 이면 작은 미리보기(없으면 원본)
import { ID_RE, keyOf } from "../_lib.js";

export async function onRequestGet({ request, params, env }) {
  const id = String(params.id || "").replace(/\.jpg$/, "");
  if (!ID_RE.test(id) || !env.PHOTOS) return new Response("Not found", { status: 404 });
  const wantThumb = new URL(request.url).searchParams.has("t");
  const obj = (wantThumb && (await env.PHOTOS.get(`t/${id}.jpg`))) || (await env.PHOTOS.get(keyOf(id)));
  if (!obj) return new Response("Not found", { status: 404 });
  // 다시 찍으면 같은 주소의 사진이 바뀌므로, 휴대폰이 매번 바뀌었는지 확인하게 함 (안 바뀌었으면 304로 빠르게)
  const headers = new Headers({
    "Content-Type": "image/jpeg",
    "Cache-Control": "no-cache",
    "ETag": obj.httpEtag,
  });
  if (request.headers.get("If-None-Match") === obj.httpEtag) return new Response(null, { status: 304, headers });
  if (new URL(request.url).searchParams.has("dl")) {
    headers.set("Content-Disposition", `attachment; filename="herebygrace-${id}.jpg"`);
  }
  return new Response(obj.body, { headers });
}
