import { TGService } from "../../telegram.client.js";
import { createMockTelegramServiceDependencies } from "../__mocks__/index.js";
import { mockTelegramApi } from "../__mocks__/telegramApi.js";
import { mockAxiosInstance, resetMocks } from "../setup/test.setup.js";

// Setup mocks properly
jest.mock("axios");

describe("TGService - Messages", () => {
  let tgService: TGService;
  let mockServices: ReturnType<typeof createMockTelegramServiceDependencies>;

  beforeEach(() => {
    resetMocks();
    mockServices = createMockTelegramServiceDependencies();

    // Mock the message service methods
    mockServices.messageService.sendMessage.mockResolvedValue(
      mockTelegramApi.sendMessage.result
    );
    mockServices.messageService.pinChatMessage.mockResolvedValue(true);
    mockServices.messageService.unpinChatMessage.mockResolvedValue(true);
    mockServices.messageService.unpinAllChatMessages.mockResolvedValue(true);
    mockServices.messageService.sendPoll.mockResolvedValue({
      message_id: 123,
      date: 1234567890,
      chat: { id: 123456789, type: "group" },
      poll: {
        id: "poll123",
        question: "Test poll?",
        options: [
          { text: "Option 1", voter_count: 0 },
          { text: "Option 2", voter_count: 0 },
        ],
        total_voter_count: 0,
        is_closed: false,
        is_anonymous: true,
        type: "regular",
        allows_multiple_answers: false,
      },
    } as any);

    // Mock the specific responses for message tests
    mockAxiosInstance.post.mockImplementation((url) => {
      if (url === "sendMessage") {
        return Promise.resolve({ data: mockTelegramApi.sendMessage });
      }
      if (url === "pinChatMessage") {
        return Promise.resolve({ data: { ok: true, result: true } });
      }
      if (url === "unpinChatMessage") {
        return Promise.resolve({ data: { ok: true, result: true } });
      }
      if (url === "unpinAllChatMessages") {
        return Promise.resolve({ data: { ok: true, result: true } });
      }
      if (url === "sendPoll") {
        return Promise.resolve({
          data: {
            ok: true,
            result: {
              message_id: 123,
              date: 1234567890,
              chat: { id: 123456789, type: "group" },
              poll: {
                id: "poll123",
                question: "Test poll?",
                options: [
                  { text: "Option 1", voter_count: 0 },
                  { text: "Option 2", voter_count: 0 },
                ],
                total_voter_count: 0,
                is_closed: false,
                is_anonymous: true,
                type: "regular",
                allows_multiple_answers: false,
              },
            },
          },
        });
      }
      return Promise.reject(new Error("Not Found"));
    });

    tgService = new TGService(
      "test-token",
      mockServices.authService,
      mockServices.messageService,
      mockServices.updatesService,
      mockServices.chatService
    );
  });

  describe("sendMessage", () => {
    it("should send message successfully", async () => {
      const chatId = 123456789;
      const text = "Test message";

      const result = await tgService.sendMessage(chatId, text);

      expect(result).toEqual(mockTelegramApi.sendMessage.result);
      expect(mockServices.messageService.sendMessage).toHaveBeenCalledWith(
        chatId,
        text,
        undefined
      );
    });

    it("should handle additional parameters", async () => {
      const chatId = 123456789;
      const text = "Test message";
      const params = { parse_mode: "HTML" };

      await tgService.sendMessage(chatId, text, params);

      expect(mockServices.messageService.sendMessage).toHaveBeenCalledWith(
        chatId,
        text,
        params
      );
    });
  });

  describe("pinChatMessage", () => {
    it("should pin message successfully", async () => {
      const chatId = 123456789;
      const messageId = 12345;

      const result = await tgService.pinChatMessage(chatId, messageId);

      expect(result).toBe(true);
      expect(mockServices.messageService.pinChatMessage).toHaveBeenCalledWith(
        chatId,
        messageId,
        undefined
      );
    });

    it("should handle additional parameters for pinning", async () => {
      const chatId = 123456789;
      const messageId = 12345;
      const params = {
        business_connection_id: "business123",
        disable_notification: true,
      };

      await tgService.pinChatMessage(chatId, messageId, params);

      expect(mockServices.messageService.pinChatMessage).toHaveBeenCalledWith(
        chatId,
        messageId,
        params
      );
    });
  });

  describe("unpinChatMessage", () => {
    it("should unpin specific message successfully", async () => {
      const chatId = 123456789;
      const messageId = 12345;

      const result = await tgService.unpinChatMessage(chatId, messageId);

      expect(result).toBe(true);
      expect(mockServices.messageService.unpinChatMessage).toHaveBeenCalledWith(
        chatId,
        messageId,
        undefined
      );
    });

    it("should unpin most recent message when no messageId provided", async () => {
      const chatId = 123456789;

      const result = await tgService.unpinChatMessage(chatId);

      expect(result).toBe(true);
      expect(mockServices.messageService.unpinChatMessage).toHaveBeenCalledWith(
        chatId,
        undefined,
        undefined
      );
    });

    it("should handle additional parameters for unpinning", async () => {
      const chatId = "@testchannel";
      const messageId = 12345;
      const params = {
        business_connection_id: "business123",
      };

      await tgService.unpinChatMessage(chatId, messageId, params);

      expect(mockServices.messageService.unpinChatMessage).toHaveBeenCalledWith(
        chatId,
        messageId,
        params
      );
    });
  });

  describe("unpinAllChatMessages", () => {
    it("should unpin all messages successfully", async () => {
      const chatId = 123456789;

      const result = await tgService.unpinAllChatMessages(chatId);

      expect(result).toBe(true);
      expect(
        mockServices.messageService.unpinAllChatMessages
      ).toHaveBeenCalledWith(chatId);
    });

    it("should work with channel username", async () => {
      const chatId = "@testchannel";

      const result = await tgService.unpinAllChatMessages(chatId);

      expect(result).toBe(true);
      expect(
        mockServices.messageService.unpinAllChatMessages
      ).toHaveBeenCalledWith(chatId);
    });
  });

  describe("sendPoll", () => {
    it("should send poll successfully", async () => {
      const pollParams = {
        chat_id: 123456789,
        question: "What is your favorite color?",
        options: [{ text: "Red" }, { text: "Blue" }],
      };

      const result = await tgService.sendPoll(pollParams);

      expect(result.poll).toBeDefined();
      expect(result.poll?.question).toBe("Test poll?");
      expect(mockServices.messageService.sendPoll).toHaveBeenCalledWith(
        pollParams
      );
    });

    it("should send quiz poll with correct answer", async () => {
      const quizParams = {
        chat_id: 123456789,
        question: "What is 2+2?",
        options: [{ text: "3" }, { text: "4" }, { text: "5" }],
        type: "quiz" as const,
        correct_option_id: 1,
        explanation: "2+2 equals 4",
      };

      const result = await tgService.sendPoll(quizParams);

      expect(result.poll).toBeDefined();
      expect(mockServices.messageService.sendPoll).toHaveBeenCalledWith(
        quizParams
      );
    });

    it("should send anonymous poll with multiple answers", async () => {
      const multiParams = {
        chat_id: "@testchannel",
        question: "Select all that apply:",
        options: [
          { text: "Option A" },
          { text: "Option B" },
          { text: "Option C" },
        ],
        is_anonymous: false,
        allows_multiple_answers: true,
        open_period: 300,
      };

      const result = await tgService.sendPoll(multiParams);

      expect(result.poll).toBeDefined();
      expect(mockServices.messageService.sendPoll).toHaveBeenCalledWith(
        multiParams
      );
    });
  });
});
