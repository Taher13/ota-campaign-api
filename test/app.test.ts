import path from 'path';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app';

const config = { port: 0, logDir: path.join(__dirname, '..', 'var', 'logs'), jwtSecret: 'test-secret' };
const token = (scope = 'campaigns:write') => jwt.sign({ sub: 'release-eng', scope }, config.jwtSecret, { expiresIn: '5m' });

describe('ota-campaign-api', () => {
  it('reports health', async () => {
    await request(createApp(config)).get('/healthz').expect(200, { status: 'ok' });
  });

  it('lists seeded campaigns', async () => {
    const res = await request(createApp(config)).get('/v1/campaigns').expect(200);
    expect(res.body.campaigns.map((c: { id: string }) => c.id)).toEqual(['OTA-0001']);
  });

  it('requires a token to create campaigns', async () => {
    const app = createApp(config);
    await request(app).post('/v1/campaigns').send({ name: 'x', targetEcu: 'TCU', softwareVersion: '1.0.0' }).expect(401);
    await request(app)
      .post('/v1/campaigns')
      .set('Authorization', `Bearer ${token('campaigns:read')}`)
      .send({ name: 'x', targetEcu: 'TCU', softwareVersion: '1.0.0' })
      .expect(403);
  });

  it('creates a campaign and enrolls vehicles', async () => {
    const app = createApp(config);
    const created = await request(app)
      .post('/v1/campaigns')
      .set('Authorization', `Bearer ${token()}`)
      .send({ name: 'TCU modem firmware', targetEcu: 'TCU', softwareVersion: '2.3.1' })
      .expect(201);
    expect(created.body).toMatchObject({ id: 'OTA-0002', status: 'draft', createdBy: 'release-eng' });
    const enrolled = await request(app)
      .post('/v1/campaigns/OTA-0002/vehicles')
      .set('Authorization', `Bearer ${token()}`)
      .send({ vins: ['ZZZEV1A20RA000103'] })
      .expect(200);
    expect(enrolled.body.vins).toEqual(['ZZZEV1A20RA000103']);
    const forVehicle = await request(app).get('/v1/vehicles/ZZZEV1A20RA000103/campaigns').expect(200);
    expect(forVehicle.body.campaigns).toHaveLength(1);
  });

  it('rejects invalid VINs on enrollment', async () => {
    await request(createApp(config))
      .post('/v1/campaigns/OTA-0001/vehicles')
      .set('Authorization', `Bearer ${token()}`)
      .send({ vins: ['NOT-A-VIN'] })
      .expect(400);
  });

  it('lists diagnostic logs for a vehicle', async () => {
    const res = await request(createApp(config)).get('/v1/vehicles/ZZZEV1A27RA000101/logs').expect(200);
    expect(res.body.logs).toEqual(['bootloader.log', 'ecu-flash.log', 'ota-agent.log']);
  });
});
