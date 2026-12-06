import express from 'express';
import { requireAuth, Principal } from './auth';
import { CampaignStore, VIN_RE } from './campaigns';
import { Config } from './config';
import { logsRouter } from './logs';

export function createApp(config: Config, store = new CampaignStore()) {
  const app = express();
  app.use(express.json({ limit: '64kb' }));
  const auth = requireAuth(config.jwtSecret);

  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/v1/campaigns', (_req, res) => {
    res.json({ campaigns: store.list() });
  });

  app.get('/v1/campaigns/:id', (req, res) => {
    const campaign = store.get(String(req.params.id));
    if (!campaign) {
      res.status(404).json({ error: 'campaign not found' });
      return;
    }
    res.json(campaign);
  });

  app.post('/v1/campaigns', auth, (req, res) => {
    const { name, targetEcu, softwareVersion } = req.body ?? {};
    if (typeof name !== 'string' || typeof targetEcu !== 'string' || !/^\d+\.\d+\.\d+$/.test(String(softwareVersion))) {
      res.status(400).json({ error: 'name, targetEcu and semver softwareVersion are required' });
      return;
    }
    const principal = res.locals.principal as Principal;
    res.status(201).json(store.create({ name, targetEcu, softwareVersion, createdBy: principal.sub }));
  });

  app.post('/v1/campaigns/:id/vehicles', auth, (req, res) => {
    const vins: unknown = req.body?.vins;
    if (!Array.isArray(vins) || vins.length === 0 || !vins.every((v) => typeof v === 'string' && VIN_RE.test(v))) {
      res.status(400).json({ error: 'vins must be a non-empty list of VINs' });
      return;
    }
    const campaign = store.enroll(String(req.params.id), vins as string[]);
    if (!campaign) {
      res.status(404).json({ error: 'campaign not found' });
      return;
    }
    res.json(campaign);
  });

  app.get('/v1/vehicles/:vin/campaigns', (req, res) => {
    res.json({ vin: String(req.params.vin), campaigns: store.forVehicle(String(req.params.vin)) });
  });

  app.use(logsRouter(config.logDir));
  return app;
}
