const TelegramBot = require("node-telegram-bot-api");
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token);

export default async function handler(req, res) {
  if (req.method === "POST") {
    bot.processUpdate(req.body);
    res.status(200).send("OK");
  } else {
    res.status(200).send("Webhook is working");
  }
}

