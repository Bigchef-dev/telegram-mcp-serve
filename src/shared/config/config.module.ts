import { Module, Global } from '@nestjs/common';
import { loadConfig } from './index.js';

// Créer un token d'injection pour la configuration
export const CONFIG_TOKEN = 'APP_CONFIG';

@Global()
@Module({
  providers: [
    {
      provide: CONFIG_TOKEN,
      useValue: loadConfig(),
    },
  ],
  exports: [CONFIG_TOKEN],
})
export class ConfigModule {}
