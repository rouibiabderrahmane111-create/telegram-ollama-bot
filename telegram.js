import TelegramBot from "node-telegram-bot-api";
import { askOllama } from "./ollama.js";
import { getProducts, saveCustomer } from "./sheets.js";

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// لتخزين حالة كل زبون (multi-step conversation)
const customersState = {};
// لتخزين سجل المحادثات (تذكر آخر 10 رسائل)
const chatHistory = {};

bot.on("message", async msg => {
  if (!msg.text) return;

  const chatId = msg.chat.id;
  const userText = msg.text;
  const userName = msg.from.first_name;

  // تهيئة السجل إذا كان جديداً
  if (!chatHistory[chatId]) chatHistory[chatId] = [];

  // تحقق مما إذا كان الزبون في مرحلة إدخال بيانات الشراء
  if (customersState[chatId]) {
    const state = customersState[chatId];

    if (!state.fullName) {
      state.fullName = userText;
      await bot.sendMessage(chatId, "📱 الآن ادخل رقم الهاتف:");
      return;
    }
    if (!state.phone) {
      state.phone = userText;
      await bot.sendMessage(chatId, "🏙 أدخل الولاية:");
      return;
    }
    if (!state.state) {
      state.state = userText;
      await bot.sendMessage(chatId, "🏘 أدخل البلدية:");
      return;
    }
    if (!state.municipality) {
      state.municipality = userText;
      await bot.sendMessage(chatId, "📍 أين تريد تسليم المنتج؟ اكتب 'Office' أو 'Home':");
      return;
    }
    if (!state.deliveryPlace) {
      state.deliveryPlace = userText;

      // حفظ كل البيانات في Google Sheets
      await saveCustomer(
        state.fullName,
        state.product,
        state.phone,
        state.state,
        state.municipality,
        state.deliveryPlace
      );

      await bot.sendMessage(chatId, `✅ شكرًا! تم تسجيل طلبك لشراء ${state.product}`);
      delete customersState[chatId]; // انهاء الحالة
      return;
    }
  }

  // المرحلة الأولى: استدعاء AI لعرض المنتجات مع السجل
  try {
    const products = await getProducts();

    // إرسال السجل الحالي للذكاء الاصطناعي
    const reply = await askOllama(userText, products, userName, chatHistory[chatId]);

    await bot.sendMessage(chatId, reply);

    // إضافة الرسائل للسجل وتثبيته على آخر 10 رسائل (5 تبادلات)
    chatHistory[chatId].push({ role: "user", content: userText });
    chatHistory[chatId].push({ role: "assistant", content: reply });
    if (chatHistory[chatId].length > 10) {
      chatHistory[chatId] = chatHistory[chatId].slice(-10);
    }

    // إذا أشار المستخدم إلى رغبته بالشراء، نبدأ الحوار
    if (userText.toLowerCase().includes("شراء") || userText.toLowerCase().includes("buy")) {
      await bot.sendMessage(chatId, "هل تريد الشراء من المتجر أم التوصيل؟ اكتب 'store' أو 'delivery':");

      customersState[chatId] = { product: "المنتج المطلوب" };
    }
  } catch (err) {
    bot.sendMessage(chatId, "❌ حدث خطأ، حاول مرة أخرى");
    console.error(err);
  }
});
