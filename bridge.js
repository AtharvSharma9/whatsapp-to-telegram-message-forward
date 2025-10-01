const { Client, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');

// --- Telegram Setup ---
const TELEGRAM_BOT_TOKEN = "8316948976:AAGV4LBoM7p6ZVKheZwyX0ORR54-eoz5_gw";
const TELEGRAM_CHAT_ID = "5656041674";
const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });

// --- WhatsApp Setup ---
const client = new Client();

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('WhatsApp client is ready!');
});

// Handle incoming WhatsApp messages
client.on('message', async message => {
    try {
        // If the message has media
        if (message.hasMedia) {
            const media = await message.downloadMedia();

            if (media) {
                // Convert base64 to Buffer
                const buffer = Buffer.from(media.data, 'base64');

                // Send as file to Telegram
                await bot.sendDocument(TELEGRAM_CHAT_ID, buffer, {
                    caption: `📩 From WhatsApp:\n${message.from}`,
                }, {
                    filename: `file.${media.mimetype.split('/')[1]}`, // auto name
                    contentType: media.mimetype
                });
            }
        } else {
            // Normal text message
            const text = `📩 From WhatsApp:\n${message.from}:\n${message.body}`;
            await bot.sendMessage(TELEGRAM_CHAT_ID, text);
        }
    } catch (err) {
        console.error("Error forwarding message:", err);
    }
});

client.initialize();
