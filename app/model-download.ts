/** Static hosts may serve .gz as a compressed response or as a gzip file.
 * Fetch already decodes Content-Encoding; inspect the payload to avoid decoding twice.
 */
export async function decodeModelResponse(response:Response,expectedBytes:number,compressed:boolean):Promise<ArrayBuffer>{
 if(!response.ok)throw new Error('An anatomy file could not be loaded.');
 const payload=await response.arrayBuffer(),signature=new Uint8Array(payload,0,Math.min(2,payload.byteLength));
 const gzip=compressed&&signature[0]===0x1f&&signature[1]===0x8b;
 const buffer=gzip?await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():payload;
 if(buffer.byteLength!==expectedBytes)throw new Error('An anatomy file was incomplete. Please reload the viewer.');
 return buffer;
}

/** Try the smaller payload first. A missing, stale or corrupt gzip file
 * should not strand the whole atlas when its raw counterpart is available. */
export async function loadModelChunk(
  chunk: { url: string; gzip?: string; bytes: number },
  signal: AbortSignal,
  request: typeof fetch = fetch,
): Promise<ArrayBuffer> {
  async function read(path: string, compressed: boolean, cache: RequestCache) {
    signal.throwIfAborted();
    const response = await request(path.replace(/^\/+/, ''), { signal, cache });
    const buffer = await decodeModelResponse(response, chunk.bytes, compressed);
    // An abort can happen during decompression, after fetch has resolved.
    signal.throwIfAborted();
    return buffer;
  }
  if (chunk.gzip && typeof DecompressionStream !== 'undefined') {
    try {
      return await read(chunk.gzip, true, 'no-cache');
    } catch {
      signal.throwIfAborted();
      return read(chunk.url, false, 'reload');
    }
  }
  return read(chunk.url, false, 'no-cache');
}
