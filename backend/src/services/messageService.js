const geminiAI = require("../config/gemini");

class MessageService {
  /**
   * Generates a formal return request, warranty claim, or support inquiry message using Gemini Free Tier
   */
  async generateMessage(purchase, messageType = "return") {
    if (!purchase) {
      throw new Error("Purchase object is required for message generation");
    }

    const type = ["return", "warranty", "support"].includes(messageType)
      ? messageType
      : "return";

    if (geminiAI) {
      try {
        const model = geminiAI.getGenerativeModel({ model: "gemini-3.8-flash" });

        const prompt = `
You are an expert customer service communication assistant.
Generate a polite, clear, and professional customer request email for the following purchase.

Message Type: ${type.toUpperCase()} REQUEST
Product Name: ${purchase.productName}
Platform: ${purchase.platform || "N/A"}
Order ID: ${purchase.orderId || "N/A"}
Purchase Date: ${purchase.purchaseDate ? new Date(purchase.purchaseDate).toISOString().split("T")[0] : "N/A"}
Price: ${purchase.currency} ${purchase.price || "N/A"}
Return Deadline: ${purchase.returnPolicy?.deadline ? new Date(purchase.returnPolicy.deadline).toISOString().split("T")[0] : "N/A"}
Warranty Expiry: ${purchase.warranty?.expiryDate ? new Date(purchase.warranty.expiryDate).toISOString().split("T")[0] : "N/A"}

Instructions:
1. Do NOT invent order numbers, dates, or prices that are not explicitly provided above.
2. Keep the tone polite, firm, and formal.
3. Write a suitable subject line and email body.
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        return {
          success: true,
          type,
          message: text,
        };
      } catch (error) {
        console.error("Gemini message generation error:", error.message);
      }
    }

    // Fallback template generator when Gemini API is not available
    return {
      success: true,
      type,
      message: this.buildFallbackMessage(purchase, type),
    };
  }

  buildFallbackMessage(purchase, type) {
    const orderRef = purchase.orderId ? `(Order ID: ${purchase.orderId})` : "";
    const pDate = purchase.purchaseDate
      ? new Date(purchase.purchaseDate).toLocaleDateString()
      : "recent date";

    if (type === "warranty") {
      const expDate = purchase.warranty?.expiryDate
        ? new Date(purchase.warranty.expiryDate).toLocaleDateString()
        : "N/A";
      return `Subject: Warranty Service Request for ${purchase.productName} ${orderRef}

Dear ${purchase.platform || "Customer Support"} Team,

I am reaching out regarding my purchase of "${purchase.productName}" bought on ${pDate} ${orderRef}.

The product has developed an issue during its official warranty period (valid until ${expDate}). As per the warranty terms, I would like to initiate a warranty claim for repair or replacement.

Please provide instructions on how I can send/bring the item for inspection.

Thank you,
Purchaser`;
    }

    if (type === "support") {
      return `Subject: Support Inquiry for ${purchase.productName} ${orderRef}

Dear ${purchase.platform || "Customer Support"} Team,

I am contacting you regarding my order of "${purchase.productName}" purchased on ${pDate} ${orderRef}.

I require assistance regarding this purchase. Please let me know the best way to get in touch with your technical/support team.

Kind regards,
Purchaser`;
    }

    // Default: return request
    const retDeadline = purchase.returnPolicy?.deadline
      ? new Date(purchase.returnPolicy.deadline).toLocaleDateString()
      : "N/A";
    return `Subject: Return Request for ${purchase.productName} ${orderRef}

Dear ${purchase.platform || "Customer Support"} Team,

I am writing to request a return and refund for my purchase of "${purchase.productName}" ${orderRef}, purchased on ${pDate}.

As per your return policy, this product is eligible for return until ${retDeadline}. The item is in original condition and ready for return pickup/dropoff.

Please share the return label and pickup instructions at your earliest convenience.

Best regards,
Purchaser`;
  }
}

module.exports = new MessageService();
