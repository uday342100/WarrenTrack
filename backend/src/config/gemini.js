let GoogleGenerativeAI = null;
try {
  GoogleGenerativeAI = require("@google/generative-ai").GoogleGenerativeAI;
} catch (err) {
  // @google/generative-ai optional dependency fallback
}

const apiKey = process.env.GEMINI_API_KEY;

let geminiAI = null;

if (GoogleGenerativeAI && apiKey && apiKey !== "your_gemini_api_key_here") {
  geminiAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn("NOTICE: GEMINI_API_KEY not set or @google/generative-ai optional package. Operating in smart local fallback AI mode.");
}

module.exports = geminiAI;
