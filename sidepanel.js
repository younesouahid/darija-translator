const translateBtn = document.getElementById("translateBtn");
const inputText   = document.getElementById("inputText");
const output      = document.getElementById("output");
const status      = document.getElementById("status");

const OPENAI_API_KEY = process.env.OPENAI_API_KEY; 
const OPENAI_MODEL = "gpt-4.1-mini";

document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get("pendingTranslation", (data) => {
    if (data.pendingTranslation) {
      inputText.value = data.pendingTranslation;
      chrome.storage.local.remove("pendingTranslation");
      translateText(data.pendingTranslation);  
    }
  });
});

translateBtn.addEventListener("click", () => {
  const text = inputText.value.trim();
  if (text) translateText(text);
});

async function translateText(text) {
  status.textContent = "Translating...";
  output.textContent = "";

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: "You are a translation assistant. Translate English text into Moroccan Arabic Darija using Arabic script. Return only the translation with no extra explanation.",
          },
          {
            role: "user",
            content: text,
          },
        ],
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData?.error?.message || "OpenAI request failed");
    }

    const data = await response.json();
    const translation = data?.choices?.[0]?.message?.content?.trim();

    if (!translation) {
      throw new Error("No translation returned by OpenAI");
    }

    output.textContent = translation;
    status.textContent = "Done ✓";

  } catch (err) {
    status.textContent = "Error: " + err.message;
  }
}