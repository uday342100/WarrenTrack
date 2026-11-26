const geminiAI = require("../config/gemini");

const EXTRACTION_SYSTEM_PROMPT = `
You are a high-precision OCR and document analysis assistant.
Your task is to extract structured purchase information from text or receipt images into JSON.

STRICT VERIFICATION & EXTRACTION RULES:
1. READ ONLY VISIBLE TEXT: Extract ONLY information that is clearly legible and visibly printed on the receipt image.
2. VERIFY BEFORE OUTPUTTING: Cross-verify every single extracted field directly against the image text before writing the JSON response.
3. NO GUESSING OR INFERENCE: Never invent, infer, guess, or normalize seller, platform, purchaseDate, deliveryDate, price, orderId, category, warranty, or returnPolicy.
4. EXACT TEXT PRESERVATION: Preserve exact product names, store names, order numbers, and amounts as read from the receipt.
5. DATES: Convert clearly readable dates into ISO YYYY-MM-DD format (e.g., "12/10/2026" -> "2026-10-12"). If date is missing or unreadable, set to null.
6. PRICE & CURRENCY: Extract the final total price as a pure number. Extract currency code/symbol (e.g., INR, USD, EUR, $) if visible.
7. MISSING FIELDS MUST BE NULL: If a field is not explicitly present or clearly readable in the receipt image, set its value to null.
8. Return ONLY a valid JSON object matching the exact schema below without markdown formatting.

JSON Schema:
{
  "productName": "string or null",
  "category": "string (e.g. electronics, fashion, appliances, home, books, general) or null",
  "platform": "string or null",
  "seller": "string or null",
  "purchaseDate": "YYYY-MM-DD or null",
  "deliveryDate": "YYYY-MM-DD or null",
  "price": number or null,
  "currency": "string or null",
  "orderId": "string or null",
  "warranty": {
    "hasWarranty": boolean or null,
    "durationMonths": number or null
  },
  "returnPolicy": {
    "eligible": boolean or null,
    "days": number or null,
    "deadline": "YYYY-MM-DD or null"
  }
}
`;

const CANDIDATE_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

class ExtractionService {
  /**
   * Helper to execute Gemini prompt with candidate model fallbacks
   */
  async executeGemini(contents) {
    if (!geminiAI) return null;

    for (const modelName of CANDIDATE_MODELS) {
      try {
        const model = geminiAI.getGenerativeModel({
          model: modelName,
          generationConfig: { responseMimeType: "application/json" },
        });

        const result = await model.generateContent(contents);
        const rawContent = result.response.text();
        return JSON.parse(rawContent);
      } catch (error) {
        console.warn(`Gemini model ${modelName} warning:`, error.message);
        // Continue loop to try next model candidate if 503 or transient error
      }
    }
    return null;
  }

  /**
   * Extract purchase information from plain text using Gemini Free Tier
   */
  async extractFromText(text) {
    if (!text || text.trim().length === 0) {
      throw new Error("Text content is required for extraction");
    }

    const prompt = `${EXTRACTION_SYSTEM_PROMPT}\n\nStrictly extract purchase info from the following text:\n${text}`;
    const extractedData = await this.executeGemini(prompt);
    
    if (extractedData) {
      return extractedData;
    }

    // Fallback extraction parser when Gemini API is not available/configured
    return this.fallbackTextExtraction(text);
  }

  /**
   * Extract purchase information from receipt image URL or base64 data using Gemini Vision
   */
  async extractFromReceipt(imageUrl) {
    if (!imageUrl) {
      throw new Error("Image URL or receipt data is required for extraction");
    }

    let imagePart = null;
    try {
      if (imageUrl.startsWith("data:")) {
        const mimeType = imageUrl.substring(imageUrl.indexOf(":") + 1, imageUrl.indexOf(";"));
        const base64Data = imageUrl.substring(imageUrl.indexOf(",") + 1);
        imagePart = { inlineData: { data: base64Data, mimeType } };
      } else if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        const fetchRes = await fetch(imageUrl);
        const arrayBuffer = await fetchRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const contentType = fetchRes.headers.get("content-type") || "image/jpeg";
        imagePart = { inlineData: { data: buffer.toString("base64"), mimeType: contentType } };
      }
    } catch (err) {
      console.error("Error downloading receipt image for vision AI:", err.message);
    }

    const prompt = `${EXTRACTION_SYSTEM_PROMPT}\n\nCarefully read the attached receipt image. Extract ONLY information visibly present. Verify every single field against the receipt text before returning JSON.`;
    const contents = imagePart ? [prompt, imagePart] : [prompt];

    const extractedData = await this.executeGemini(contents);
    if (extractedData) {
      return extractedData;
    }

    // Strict fallback receipt extraction when Gemini API is not available/fails
    return {
      productName: null,
      category: null,
      platform: null,
      seller: null,
      purchaseDate: null,
      deliveryDate: null,
      price: null,
      currency: null,
      orderId: null,
      receiptUrl: imageUrl,
      warranty: {
        hasWarranty: null,
        durationMonths: null,
      },
      returnPolicy: {
        eligible: null,
        days: null,
        deadline: null,
      },
      note: "Extracted via fallback verification engine",
    };
  }

  /**
   * Rule-based fallback parser for text when Gemini API Key is missing
   */
  fallbackTextExtraction(text) {
    const textLower = text.toLowerCase();
    
    // Extract price using regex
    const priceMatch = text.match(/(?:(?:rs\.?|inr|\$|₹)\s*(\d+(?:,\d+)*(?:\.\d+)?))/i) || text.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rs\.?|inr|\$|₹)/i);
    const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, "")) : null;

    // Currency
    const currency = text.includes("$") ? "USD" : "INR";

    // Order ID regex
    const orderIdMatch = text.match(/(?:order\s*(?:id|#|number)?:?\s*|#)([A-Z0-9-]{5,30})/i);
    const orderId = orderIdMatch ? orderIdMatch[1] : null;

    // Platform detection
    let platform = null;
    if (textLower.includes("amazon")) platform = "Amazon";
    else if (textLower.includes("flipkart")) platform = "Flipkart";
    else if (textLower.includes("apple")) platform = "Apple";
    else if (textLower.includes("nike")) platform = "Nike";
    else if (textLower.includes("best buy")) platform = "Best Buy";

    // Category detection
    let category = null;
    if (textLower.includes("headphones") || textLower.includes("phone") || textLower.includes("laptop") || textLower.includes("electronics")) {
      category = "electronics";
    } else if (textLower.includes("shirt") || textLower.includes("shoes") || textLower.includes("jeans")) {
      category = "fashion";
    }

    // Dates extraction helper
    const parseDateMatch = (pattern) => {
      const match = text.match(pattern);
      if (!match) return null;
      const dateStr = match[1];
      const parsed = new Date(dateStr);
      return !isNaN(parsed.getTime()) ? parsed.toISOString().split("T")[0] : null;
    };

    const purchaseDate = parseDateMatch(/(?:confirmed|ordered|purchased)\s+(?:on\s+)?(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})/i);
    const deliveryDate = parseDateMatch(/(?:delivered)\s+(?:on\s+)?(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})/i);

    // Product Name extraction
    let productName = null;
    const prodMatch = text.match(/(?:confirmed\s+on\s+[^.]+\.\s*)([^.]+for\s+(?:rs|inr|\$|₹))/i);
    if (prodMatch) {
      productName = prodMatch[1].replace(/for\s+(?:rs|inr|\$|₹).*/i, "").trim();
    } else {
      const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
      productName = lines.length > 0 ? lines[0].substring(0, 60) : null;
    }

    return {
      productName: productName || null,
      category: category || null,
      platform: platform || null,
      seller: null,
      purchaseDate: purchaseDate || null,
      deliveryDate: deliveryDate || null,
      price: price || null,
      currency: currency || null,
      orderId: orderId || null,
      warranty: {
        hasWarranty: null,
        durationMonths: null,
      },
      returnPolicy: {
        eligible: null,
        days: null,
        deadline: null,
      },
      note: "Extracted using fallback pattern parser",
    };
  }
}

module.exports = new ExtractionService();
