import {profileApi} from './profile-api.mjs';
import {latestEpisode} from './latest-api.mjs';

// Sizes of the encoded files. The ASSETS binding can omit Content-Length.
const episodeSizes = {
  '/assets/capsula-site-1080-v2.mp4': 11610858,
  '/assets/capsula-site-720-v2.mp4': 4137744,
  '/assets/abertura-brasa.mp4': 4476947,
  '/assets/abertura-1080.mp4': 16451016,
  '/assets/abertura-720.mp4': 6448445,
  '/assets/abertura-vertical-1080.mp4': 15273002,
  '/assets/abertura-vertical-720.mp4': 5976326,
  '/assets/episodio-1-completo.mp4': 21844967,
  '/assets/episodio-2-completo.mp4': 24250254,
  '/assets/episodio-3-completo.mp4': 23574067,
  '/assets/episodio-4-completo.mp4': 21906216
};

function byteRange(header, length) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return undefined;

  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1;
  return start <= end ? { start, end } : null;
}

function readWindow(body, start, end) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      try {
        while (offset <= end) {
          const { done, value } = await reader.read();
          if (done) {
            controller.error(new Error('Video asset ended before the requested byte range'));
            return;
          }
          const chunkStart = offset;
          offset += value.byteLength;
          if (offset <= start) continue;
          controller.enqueue(value.subarray(Math.max(0, start - chunkStart), end + 1 - chunkStart));
          if (offset > end) {
            controller.close();
            await reader.cancel();
          }
          return;
        }
      } catch (error) {
        controller.error(error);
      }
    },
    cancel: reason => reader.cancel(reason)
  });
}

export default {
  async fetch(request, env, context) {
    const path=new URL(request.url).pathname;
    if (path==='/api/ultimo-episodio' && request.method==='GET') return latestEpisode(request,env,context);
    if (path==='/api/profile') {
      try { return await profileApi(request,env.PROFILES,env); }
      catch { return Response.json({error:'Perfil indisponível agora.'},{status:503,headers:{'Cache-Control':'no-store'}}); }
    }
    const requestedRange = request.headers.get('Range');
    const ifRange = request.headers.get('If-Range');
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete('Range');
    requestHeaders.delete('If-Range');
    requestHeaders.set('Accept-Encoding', 'identity');

    const asset = await env.ASSETS.fetch(new Request(request, { headers: requestHeaders }));
    if (asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    const length = Number(headers.get('Content-Length')) || episodeSizes[new URL(request.url).pathname];
    const encoding = headers.get('Content-Encoding');
    const canSlice = asset.body && Number.isSafeInteger(length) && length > 0 &&
      (!encoding || encoding === 'identity');
    const validatorMatches = !ifRange ||
      (!ifRange.startsWith('W/') && ifRange === headers.get('ETag')) ||
      ifRange === headers.get('Last-Modified');
    const range = requestedRange && canSlice && validatorMatches
      ? byteRange(requestedRange, length)
      : undefined;
    if (range === undefined) return new Response(asset.body, { status: 200, headers });
    if (range === null) {
      context.waitUntil(asset.body.cancel());
      headers.set('Content-Range', 'bytes */' + length);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }

    const { start, end } = range;
    const size = end - start + 1;
    const stream = new FixedLengthStream(size);
    context.waitUntil(readWindow(asset.body, start, end).pipeTo(stream.writable).catch(() => {}));
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + length);
    headers.set('Content-Length', String(size));
    return new Response(stream.readable, { status: 206, headers });
  }
};

