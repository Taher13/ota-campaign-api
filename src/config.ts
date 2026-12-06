import fs from 'fs';
import path from 'path';

export interface Config {
  port: number;
  logDir: string;
  jwtSecret: string;
}

function readEnvFile(file: string): Record<string, string> {
  if (!fs.existsSync(file)) return {};
  const out: Record<string, string> = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

export function loadConfig(root = process.cwd()): Config {
  const fileEnv = readEnvFile(path.join(root, 'config', 'service.env'));
  const jwtSecret = process.env.OTA_JWT_SECRET || fileEnv.OTA_JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('OTA_JWT_SECRET must be set');
  }
  return {
    port: Number(process.env.PORT || 8084),
    logDir: process.env.LOG_DIR || path.join(root, 'var', 'logs'),
    jwtSecret,
  };
}
