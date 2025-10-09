const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

const token = process.env.BOT_TOKEN; // Telegram токен
const bot = new TelegramBot(token);
bot.setWebHook(`${process.env.URL}/api/webhook`);

const app = express();
app.use(express.json());

app.post('/api/webhook', (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
});

// Пример ответа на сообщение
bot.on('message', (msg) => {
    bot.sendMessage(msg.chat.id, "Привет! Я работаю на Vercel!");
});

module.exports = app;
