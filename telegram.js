import TelegramBot from "node-telegram-bot-api";
import { askOllama } from "./ollama.js";
import { getProducts, saveCustomer } from "./sheets.js";

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// لتخزين حالة كل زبون (multi-step conversation)
const customersState = {};

bot.on("message", async msg => {
  if (!msg.text) return;

  const chatId = msg.chat.id;
  const userText = msg.text;
  const userName = msg.from.first_name;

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

  // المرحلة الأولى: استدعاء Ollama لعرض المنتجات
  try {
    const products = await getProducts();
    const reply = await askOllama(userText, products, userName);

    await bot.sendMessage(chatId, reply);

    // إذا أشار المستخدم إلى رغبته بالشراء، نبدأ الحوار
    if (userText.toLowerCase().includes("شراء") || userText.toLowerCase().includes("buy")) {
      await bot.sendMessage(chatId, "هل تريد الشراء من المتجر أم التوصيل؟ اكتب 'store' أو 'delivery':");
      
      customersState[chatId] = { product: "اسم المنتج المراد شراءه" }; // يمكن استخراج الاسم من الرد أو من AI
    }
  } catch (err) {
    bot.sendMessage(chatId, "❌ حدث خطأ، حاول مرة أخرى");
    console.error(err);
  }
});
