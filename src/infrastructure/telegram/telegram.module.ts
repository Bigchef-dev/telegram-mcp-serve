import { Module } from "@nestjs/common";
import { CONFIG_TOKEN } from "../../shared/config/config.module.js";
import { ChatDatabaseService } from "../database/chat.database.service.js";
import { DatabaseModule } from "../database/database.module.js";
import { TelegramAuthService } from "./services/telegram.auth.service.js";
import { TelegramChatService } from "./services/telegram.chat.service.js";
import { TelegramMessageService } from "./services/telegram.message.service.js";
import { TelegramUpdatesService } from "./services/telegram.updates.service.js";
import { TelegramService } from "./telegram.service.js";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: TelegramService,
      useFactory: (
        config: any,
        authService: TelegramAuthService,
        messageService: TelegramMessageService,
        updatesService: TelegramUpdatesService,
        chatService: TelegramChatService
      ) => {
        return new TelegramService(
          config.telegram.token,
          authService,
          messageService,
          updatesService,
          chatService
        );
      },
      inject: [
        CONFIG_TOKEN,
        TelegramAuthService,
        TelegramMessageService,
        TelegramUpdatesService,
        TelegramChatService,
      ],
    },
    {
      provide: TelegramAuthService,
      useFactory: (config: any) => {
        return new TelegramAuthService(config.telegram.token);
      },
      inject: [CONFIG_TOKEN],
    },
    {
      provide: TelegramMessageService,
      useFactory: (config: any) => {
        return new TelegramMessageService(config.telegram.token);
      },
      inject: [CONFIG_TOKEN],
    },
    {
      provide: TelegramUpdatesService,
      useFactory: (config: any, chatDatabaseService: ChatDatabaseService) => {
        return new TelegramUpdatesService(
          config.telegram.token,
          chatDatabaseService
        );
      },
      inject: [CONFIG_TOKEN, ChatDatabaseService],
    },
    {
      provide: TelegramChatService,
      useFactory: (config: any, chatDatabaseService: ChatDatabaseService) => {
        return new TelegramChatService(
          config.telegram.token,
          chatDatabaseService
        );
      },
      inject: [CONFIG_TOKEN, ChatDatabaseService],
    },
  ],
  exports: [
    TelegramService,
    TelegramAuthService,
    TelegramMessageService,
    TelegramUpdatesService,
    TelegramChatService,
  ],
})
export class TelegramModule {}
