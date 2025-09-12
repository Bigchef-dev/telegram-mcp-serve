import { Module } from '@nestjs/common';
import { ConfigModule } from './shared/config/config.module.js';
import { TelegramModule } from './infrastructure/telegram/telegram.module.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';
import { McpModule } from './mcp/mcp.module.js';

@Module({
  imports: [
    ConfigModule, // Configuration globale
    DatabaseModule,
    TelegramModule,
    McpModule,
  ],
})
export class AppModule {}
