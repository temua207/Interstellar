import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import express from 'express';

const app = express();
const assetBase = 'https://raw.githubusercontent.com/InterstellarNetwork/Interstellar-Assets/main/';

app.get('/edu/*', async (req, res) => {
  const segments = req.params[0].split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..' || segment.includes('\\') || segment.includes('%'))) {
    return res.status(400).send('Invalid asset path.');
  }

  const assetPath = segments.map(encodeURIComponent).join('/');
  try {
    const asset = await fetch(`${assetBase}${assetPath}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });

    if (!asset.ok || !asset.body) {
      await asset.body?.cancel();
      if (asset.status === 404) {
        return res.status(404).send('This game asset is unavailable from the original catalog.');
      }
      return res.status(502).send('The catalog asset host could not serve this file.');
    }

    res.type(segments.at(-1));
    res.set('X-Content-Type-Options', 'nosniff');
    if (req.method === 'HEAD') {
      await asset.body.cancel();
      return res.end();
    }
    await pipeline(Readable.fromWeb(asset.body), res);
  } catch {
    if (!res.headersSent && !res.destroyed) {
      return res.status(502).type('text').send('The catalog asset host could not serve this file.');
    }
  }
});

app.all(['/outerspace', '/outerspace/*', '/reviews/*'], (_req, res) => {
  res.status(403).type('text').send('Proxy browsing is unavailable. Open a link from the Apps or Games catalog instead.');
});

export default app;
