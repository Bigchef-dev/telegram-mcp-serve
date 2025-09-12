import { Module } from '@nestjs/common';
import { DatabaseModule } from '../infrastructure/database/database.module.js';
import { TelegramModule } from '../infrastructure/telegram/telegram.module.js';
import { TelegramService } from '../infrastructure/telegram/telegram.service.js';
import { ITelegramClient } from '../domain/ports/index.js';
import { MCPServerFactory } from './mcp.server.js';
import { MCPToolsRegistry } from './tool.registry.js';

@Module({
  imports: [
    DatabaseModule,
    TelegramModule,
  ],
  providers: [
    MCPServerFactory,
    MCPToolsRegistry,
    // Provide TelegramService as ITelegramClient
    {
      provide: 'ITelegramClient',
      useExisting: TelegramService,
    },
  ],
  exports: [
    MCPServerFactory,
    MCPToolsRegistry,
  ],
})
export class McpModule {}
