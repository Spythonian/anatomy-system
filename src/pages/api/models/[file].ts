import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {pipeline} from 'node:stream/promises';
import type {NextApiRequest, NextApiResponse} from 'next';
import {constants, createBrotliCompress, createGzip} from 'node:zlib';
import {assets} from '@/data/asset-catalog';

export const config = {api: {responseLimit: false}};
const filenames = new Set<string>([...assets.map(asset => `${asset.id}.glb`), 'heart-dissection.glb']);

// Keep the GLBs unchanged. HTTP compression restores their exact bytes in the browser.
export default async function handler(request: NextApiRequest, response: NextApiResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    response.status(405).end();
    return;
  }
  const {file} = request.query;
  if (typeof file !== 'string' || !filenames.has(file)) { response.status(404).end('Model not found'); return; }
  const filename = path.join(process.cwd(), 'public/models/bodyparts3d', file);
  let info;
  try { info = await stat(filename); }
  catch { response.status(404).end('Model unavailable'); return; }

  const accepted = new Map((request.headers['accept-encoding'] ?? '').split(',').map(entry => {
    const [name, ...parameters] = entry.trim().toLowerCase().split(';');
    const quality = parameters.find(parameter => parameter.trim().startsWith('q='));
    const value = quality ? Number(quality.trim().slice(2)) : 1;
    return [name, Number.isFinite(value) && value >= 0 && value <= 1 ? value : 0];
  }));
  const quality = (name: string) => accepted.get(name) ?? accepted.get('*') ?? 0;
  const encoding = ['br', 'gzip'].filter(name => quality(name) > 0)
    .sort((a, b) => quality(b) - quality(a))[0];
  if (!encoding && (accepted.get('identity') === 0 || (accepted.get('*') === 0 && !accepted.has('identity')))) {
    response.setHeader('Vary', 'Accept-Encoding');
    response.status(406).end();
    return;
  }
  const headers = new Headers({
    'Content-Type': 'model/gltf-binary',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    Vary: 'Accept-Encoding',
    ETag: `W/"${info.size}-${info.mtimeMs}"`,
  });
  const cached = request.headers['if-none-match']?.split(',').map(value => value.trim());
  if (cached?.includes(headers.get('etag')!) || cached?.includes('*')) {
    headers.forEach((value, name) => response.setHeader(name, value));
    response.status(304).end();
    return;
  }
  if (encoding) headers.set('Content-Encoding', encoding);
  else headers.set('Content-Length', String(info.size));
  headers.forEach((value, name) => response.setHeader(name, value));
  if (request.method === 'HEAD') { response.end(); return; }
  const source = createReadStream(filename);
  try {
    if (encoding === 'br') {
      await pipeline(source, createBrotliCompress({params: {[constants.BROTLI_PARAM_QUALITY]: 6, [constants.BROTLI_PARAM_SIZE_HINT]: info.size}}), response);
    } else if (encoding === 'gzip') {
      await pipeline(source, createGzip({level: 6}), response);
    } else await pipeline(source, response);
  } catch (error) {
    // pipeline releases the file and compressor when a download is cancelled.
    if (!response.destroyed) response.destroy(error instanceof Error ? error : undefined);
  }
}
