import TelegramBot from "node-telegram-bot-api";
import { execFile } from "child_process";
import fs from "fs";
import path from "path";

const token = "8339681967:AAEOx8xv5oMnsSf5xU2SrE_3fQcHyTIIW-I";
const bot = new TelegramBot(token, { webHook: { port: 3000 } });

const userChoice = {};

export default async function handler(req, res) {
  if (req.method === "POST") {
    bot.processUpdate(req.body);
    return res.status(200).send("ok");
  }

  res.status(200).send("Bot is running!");
}

// /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || "друг";

  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "TikTok", callback_data: "TikTok" },
          { text: "Instagram", callback_data: "Instagram" },
        ],
      ],
    },
  };

  bot.sendMessage(chatId, `Привет, ${firstName}! 👋\nВыбери платформу:`, options);
});

// Кнопки
bot.on("callback_query", (callbackQuery) => {
  const msg = callbackQuery.message;
  const chatId = msg.chat.id;
  userChoice[chatId] = callbackQuery.data;

  bot.sendMessage(chatId, `Отправь ссылку на ${callbackQuery.data} видео:`);
  bot.answerCallbackQuery(callbackQuery.id);
});

// Ссылки
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();
  if (!text || text.startsWith("/start")) return;
  if (!userChoice[chatId]) {
    bot.sendMessage(chatId, "Сначала выбери платформу через /start");
    return;
  }

  const filePath = path.join("/tmp", `${chatId}_video.mp4`);
  const ytdlpPath = path.join(process.cwd(), "yt-dlp");

  bot.sendMessage(chatId, `⏳ Скачиваю видео с ${userChoice[chatId]}...`);

  execFile(ytdlpPath, ["-f", "mp4[height<=720]", "-o", filePath, text], async (err) => {
    if (err) {
      console.error(err);
      return bot.sendMessage(chatId, "❌ Не удалось скачать видео.");
    }

    await bot.sendVideo(chatId, filePath);
    fs.unlinkSync(filePath);
    delete userChoice[chatId];
  });
});
