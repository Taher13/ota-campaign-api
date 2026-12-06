import { createApp } from './app';
import { loadConfig } from './config';

const config = loadConfig();
createApp(config).listen(config.port, () => {
  console.log(`ota-campaign-api listening on :${config.port}`);
});
