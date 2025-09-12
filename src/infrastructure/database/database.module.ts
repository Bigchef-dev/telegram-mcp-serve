import { Module } from '@nestjs/common';
import { SqliteDatabase } from './sqlite.database.js';
import { ChatDatabaseService } from './chat.database.service.js';

@Module({
  providers: [
    SqliteDatabase,
    ChatDatabaseService,
  ],
  exports: [
    SqliteDatabase,
    ChatDatabaseService,
  ],
})
export class DatabaseModule {}
