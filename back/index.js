import express from "express";
import TelegramBot from "node-telegram-bot-api";

const TOKEN = "ТВОЙ_ТОКЕН_БОТА";
const bot = new TelegramBot(TOKEN);
const app = express();

app.use(express.json());

// Telegram будет присылать обновления сюда
app.post(`/bot${TOKEN}`, (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

// Приветствие при старте
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    "Привет! 👋 Я RealDownloaderBot. Выбери платформу:",
    {
      reply_markup: {
        keyboard: [["📸 Instagram", "🎵 TikTok"]],
        resize_keyboard: true,
      },
    }
  );
});

// Обработка выбора
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  if (msg.text === "📸 Instagram") {
    bot.sendMessage(chatId, "Отправь ссылку на видео из Instagram.");
  } else if (msg.text === "🎵 TikTok") {
    bot.sendMessage(chatId, "Отправь ссылку на видео из TikTok.");
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Устанавливаем webhook на адрес Render
  const url = `https://ТВОЙ-ПРОЕКТ-НА-RENDER.onrender.com`;
  bot.setWebHook(`${url}/bot${TOKEN}`);
});
