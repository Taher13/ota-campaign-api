import fs from 'fs';
import path from 'path';
import { Router } from 'express';

export function logsRouter(logDir: string): Router {
  const router = Router();

  router.get('/v1/vehicles/:vin/logs', (req, res) => {
    const dir = path.join(logDir, String(req.params.vin));
    if (!fs.existsSync(dir)) {
      res.json({ vin: String(req.params.vin), logs: [] });
      return;
    }
    const logs = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .sort();
    res.json({ vin: String(req.params.vin), logs });
  });

  router.get('/v1/vehicles/:vin/logs/:name', (req, res) => {
    const name = decodeURIComponent(String(req.params.name));
    const file = path.join(logDir, String(req.params.vin), name);
    fs.readFile(file, (err, data) => {
      if (err) {
        res.status(err.code === 'ENOENT' ? 404 : 500).json({ error: err.code === 'ENOENT' ? 'log not found' : 'internal error' });
        return;
      }
      res.type('text/plain').attachment(path.basename(file)).send(data);
    });
  });

  return router;
}
