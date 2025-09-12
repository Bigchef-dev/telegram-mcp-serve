import { TelegramAuthService } from "../../infrastructure/telegram/services/telegram.auth.service.js";
import { TelegramChatService } from "../../infrastructure/telegram/services/telegram.chat.service.js";
import { TelegramMessageService } from "../../infrastructure/telegram/services/telegram.message.service.js";
import { TelegramUpdatesService } from "../../infrastructure/telegram/services/telegram.updates.service.js";

/**
 * Mock implementations for Telegram services
 */
export const createMockTelegramAuthService =
  (): jest.Mocked<TelegramAuthService> =>
    ({
      getMe: jest.fn(),
      logOut: jest.fn(),
      close: jest.fn(),
    } as any);

export const createMockTelegramMessageService =
  (): jest.Mocked<TelegramMessageService> =>
    ({
      sendMessage: jest.fn(),
      forwardMessage: jest.fn(),
      pinChatMessage: jest.fn(),
      unpinChatMessage: jest.fn(),
      unpinAllChatMessages: jest.fn(),
      sendPoll: jest.fn(),
      sendContact: jest.fn(),
    } as any);

export const createMockTelegramUpdatesService =
  (): jest.Mocked<TelegramUpdatesService> =>
    ({
      getUpdates: jest.fn(),
    } as any);

export const createMockTelegramChatService =
  (): jest.Mocked<TelegramChatService> =>
    ({
      getChat: jest.fn(),
    } as any);

/**
 * Helper function to create TelegramService with all mocked dependencies
 */
export const createMockTelegramServiceDependencies = () => {
  const authService = createMockTelegramAuthService();
  const messageService = createMockTelegramMessageService();
  const updatesService = createMockTelegramUpdatesService();
  const chatService = createMockTelegramChatService();

  return {
    authService,
    messageService,
    updatesService,
    chatService,
  };
};
