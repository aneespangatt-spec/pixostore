
function toggleAIChat() {
    const chat = document.getElementById("ai-chat-box");

    chat.style.display =
        chat.style.display === "flex" ? "none" : "flex";
}

function addAIMessage(message, type) {
    const messages = document.getElementById("ai-chat-messages");
    const div = document.createElement("div");

    div.className = type === "user"
        ? "ai-user-message"
        : "ai-bot-message";

    div.textContent = message;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

function sendAIMessage() {
    const input = document.getElementById("ai-user-input");
    const text = input.value.trim();

    if (!text) return;

    addAIMessage(text, "user");
    input.value = "";

    const reply = getAIReply(text.toLowerCase());
    addAIMessage(reply, "bot");
}

function getAIReply(message) {

    // Supabase products array
    const storeProducts = typeof products !== "undefined"
        ? products
        : [];

    // Product price
    function getPrice(product) {
        const regular = Number(product.price || 0);
        const offer = Number(product.offer_price || 0);

        return offer > 0 && offer < regular ? offer : regular;
    }

    // Product list
    if (
        message.includes("all products") ||
        message.includes("available products") ||
        message.includes("products") ||
        message.includes("product list")
    ) {
        if (!storeProducts.length) {
            return "Products are loading. Please try again shortly.";
        }

        return "Available products:\n\n" +
            storeProducts.map(p =>
                p.name + " - ₹" + getPrice(p).toLocaleString("en-IN")
            ).join("\n");
    }

    // Find a specific product
    const matchedProduct = storeProducts.find(p =>
        message.includes(String(p.name).toLowerCase())
    );

    if (matchedProduct) {
        const price = getPrice(matchedProduct);
        const stock = Number(matchedProduct.stock_quantity || 0);

        return "📦 " + matchedProduct.name +
            "\nCategory: " + (matchedProduct.category || "General") +
            "\nPrice: ₹" + price.toLocaleString("en-IN") +
            "\nStock: " + (stock > 0 ? stock + " available" : "Out of stock") +
            "\nDescription: " +
            (matchedProduct.description || "No description available.");
    }

    // Offers
    if (
        message.includes("offer") ||
        message.includes("discount")
    ) {
        const offers = storeProducts.filter(p => {
            const regular = Number(p.price || 0);
            const offer = Number(p.offer_price || 0);
            return offer > 0 && offer < regular;
        });

        if (!offers.length) {
            return "Currently, no special offers are available.";
        }

        return "🎉 Current Offers:\n\n" +
            offers.map(p =>
                p.name + " - ₹" + getPrice(p).toLocaleString("en-IN")
            ).join("\n");
    }

    // Stock
    if (
        message.includes("stock") ||
        message.includes("available")
    ) {
        const available = storeProducts.filter(p =>
            Number(p.stock_quantity || 0) > 0
        );

        return "Currently " + available.length +
            " products are in stock.";
    }

    // Greetings
    if (
        message.includes("hello") ||
        message.includes("hi") ||
        message.includes("ഹായ്")
    ) {
        return "Hello! 👋 Welcome to PixoStore. How can I help you?";
    }

    if (
        message.includes("thank") ||
        message.includes("നന്ദി")
    ) {
        return "You're welcome! ❤️ Happy shopping!";
    }

    return "I can help you with product details, prices, offers and stock. 😊";
}
