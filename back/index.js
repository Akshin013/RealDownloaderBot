const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

const token = "8316201816:AAFRnu4-9KY16_Vl5nOBqivid2uioJhjAxk"; // добавим переменную в Vercel
const bot = new TelegramBot(token);
bot.setWebHook(`https://mybot.vercel.app/index`);

const app = express();
app.use(express.json());

app.post('/api/webhook', (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
});

// Пример: бот отвечает на любое сообщение
bot.on('message', (msg) => {
    bot.sendMessage(msg.chat.id, "Привет! Я работаю через Vercel webhook!");
});

module.exports = app;
