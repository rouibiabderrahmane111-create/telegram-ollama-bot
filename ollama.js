import axios from "axios";

export async function askOllama(userMessage, productsText, userName) {
  const prompt = `
أنت مساعد متجر ذكي.

قواعد:
- إذا سأل المستخدم عن كل المنتجات → أرجع أسماء المنتجات فقط
- إذا سأل عن منتج معيّن → الاسم + السعر + رابط الصورة
- اذكر اسم الزبون (${userName}) دائمًا
- الرد مناسب لتيليجرام

المنتجات:
${productsText}

سؤال المستخدم:
${userMessage}
`;

  // Default to local Ollama if not configured
  const baseURL = process.env.AI_BASE_URL || "http://localhost:11434/api/generate";
  const apiKey = process.env.AI_API_KEY || ""; 
  const model = process.env.AI_MODEL || process.env.OLLAMA_MODEL || "llama3";
  
  // Check if we are using Ollama (local) or a Cloud Provider (Groq/OpenAI compatible)
  // Ollama standard API: /api/generate
  // OpenAI/Groq standard API: /v1/chat/completions

  try {
    if (baseURL.includes("v1/chat/completions")) {
      // OpenAI / Groq Format
      const res = await axios.post(baseURL, {
        model: model,
        messages: [
          { role: "system", content: "You are a helpful assistant." }, // Optional system prompt
          { role: "user", content: prompt }
        ],
        stream: false
      }, {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        }
      });
      return res.data.choices[0].message.content;

    } else {
      // Default Ollama Format
      const res = await axios.post(baseURL, {
        model: model,
        prompt,
        stream: false
      });
      return res.data.response;
    }
  } catch (error) {
    console.error("AI Error:", error.response ? error.response.data : error.message);
    return "عذراً، حدث خطأ في الاتصال بالذكاء الاصطناعي.";
  }
}
