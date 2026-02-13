import axios from "axios";

export async function askOllama(userMessage, productsText, userName, chatHistory = []) {
  const systemPrompt = `
أنت مساعد متجر ذكي. اسم المستخدم في بيانات تيليجرام هو (${userName}).

قواعد:
- إذا سأل المستخدم عن كل المنتجات → أرجع أسماء المنتجات فقط
- إذا سأل عن منتج معيّن → الاسم + السعر + رابط الصورة
- رحب بالمستخدم باسمه، وإذا أخبرك المستخدم باسم مختلف عن بيانات تيليجرام، ناده بالاسم الذي اختاره هو.
- الرد مناسب لتيليجرام باللغة العربية.

المنتجات المتوفرة:
${productsText}
`;

  const baseURL = process.env.AI_BASE_URL || "http://localhost:11434/api/generate";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || process.env.OLLAMA_MODEL || "llama3";

  try {
    if (baseURL.includes("v1/chat/completions")) {
      // OpenAI / Groq Format (Supporting History)
      const messages = [
        { role: "system", content: systemPrompt },
        ...chatHistory, // Past 10 messages
        { role: "user", content: userMessage }
      ];

      const res = await axios.post(baseURL, {
        model: model,
        messages: messages,
        stream: false
      }, {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        }
      });
      return res.data.choices[0].message.content;

    } else {
      // Default Ollama Format (Simple prompt concatenation for history)
      let fullPrompt = systemPrompt + "\n" +
        chatHistory.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join("\n") +
        `User: ${userMessage}\nAssistant:`;

      const res = await axios.post(baseURL, {
        model: model,
        prompt: fullPrompt,
        stream: false
      });
      return res.data.response;
    }
  } catch (error) {
    console.error("AI Error:", error.response ? error.response.data : error.message);
    return "عذراً، حدث خطأ في الاتصال بالذكاء الاصطناعي.";
  }
}
