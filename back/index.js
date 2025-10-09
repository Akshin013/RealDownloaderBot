const TelegramBot = require("node-telegram-bot-api");
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

// Твой токен
const bot = new TelegramBot("8316201816:AAFRnu4-9KY16_Vl5nOBqivid2uioJhjAxk", { polling: true });

// Объект для хранения выбора пользователя
const userChoice = {};

// Обработка команды /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || "друг";

  // Inline клавиатура с кнопками TikTok и Instagram
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "TikTok", callback_data: "TikTok" },
          { text: "Instagram", callback_data: "Instagram" }
        ]
      ]
    }
  };

  bot.sendMessage(
    chatId,
    `Привет, ${firstName}! 👋\nВыбери платформу, с которой хочешь скачать видео:`,
    options
  );
});

// Обработка нажатий на кнопки
bot.on("callback_query", (callbackQuery) => {
  const msg = callbackQuery.message;
  const chatId = msg.chat.id;
  const platform = callbackQuery.data;

  bot.sendMessage(chatId, `Отправь ссылку на ${platform} видео:`);

  // Сохраняем выбор пользователя
  userChoice[chatId] = platform;

  bot.answerCallbackQuery(callbackQuery.id); // убирает "часики" на кнопке
});

// Обработка сообщений с ссылкой
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();

  // Игнорируем команды
  if (!text || text.startsWith("/start")) return;

  if (!userChoice[chatId]) {
    bot.sendMessage(chatId, "Сначала выбери платформу через /start");
    return;
  }

  const platform = userChoice[chatId];
  bot.sendMessage(chatId, `⏳ Скачиваю видео с ${platform}...`);

  const filePath = path.join(__dirname, "video.mp4");

  execFile(
    path.join(__dirname, "yt-dlp.exe"),
    ["-f", "mp4", "-o", filePath, text],
    async (err) => {
      if (err) {
        console.error(err);
        return bot.sendMessage(chatId, "❌ Не удалось скачать видео. Проверь ссылку.");
      }

      await bot.sendVideo(chatId, filePath);
      fs.unlinkSync(filePath); // удаляем видео после отправки
      delete userChoice[chatId]; // сброс выбора
    }
  );
});
