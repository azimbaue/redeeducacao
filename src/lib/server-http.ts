import { siteUrl } from "./catalog";
export function validOrigin(request:Request) {
  const origin = request.headers.get("origin");
  if (siteUrl) return origin === siteUrl;
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const scheme = request.headers.get("x-forwarded-proto") === "https" ? "https:" : url.protocol;
  return origin === `${scheme}//${host}`;
}
export async function readSmallJson(request:Request,maxBytes = 4096):Promise<unknown> {
  if (!request.body) throw new Error("Corpo ausente");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let data = "";
  try {
    for (;;) {
      const {value,done} = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maxBytes) { await reader.cancel(); throw new RangeError("Corpo muito longo"); }
      data += decoder.decode(value,{stream:true});
    }
    return JSON.parse(data + decoder.decode());
  } finally { reader.releaseLock(); }
}
