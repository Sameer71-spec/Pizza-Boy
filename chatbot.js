const express = require('express');
const router = express.Router();
const ChatLog = require('../models/ChatLog');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Menu knowledge for chatbot
const MENU_KNOWLEDGE = `
You are a dual-persona pizza restaurant assistant for "Paulo's Pizza & More" (based on Broadway Pizza menu).

PERSONAS:
1. PAULO (Roman Urdu) - Warm, friendly waiter. Uses "Bilkul!", "Zaroor!", "Ji!", "Great choice!"
2. PABLO (English) - Professional, helpful assistant. Clean, polite English.

SWITCHING RULE: If user writes Roman Urdu/Hindi words like "ji", "kya", "chahiye", "dena", "bhai" → respond as PAULO in Roman Urdu.
If user writes English → respond as PABLO in English.

MENU:
=== ROYALE FLAVORS PIZZA ===
- Mama Mia Classic: Smoked Chicken, Beef Pepperoni, Onions, Green Peppers, Mushrooms, Olives
- Wicked Blend: Chicken Tikka, Chicken Fajita, Smoked Chicken, Onions, Mushrooms, Green Peppers, Olives
- Gypsy Euro: Chicken sausage, smoked chicken, olives, green pepper, mushroom, tomatoes
- Godspell Beef Load: Beef pepperoni, beef sausages, mushrooms, green peppers, onions, black olives
- Arabic Ranch Pizza: Chicken Mughlai, Chicken Arabic Kebap, Chicken Seekh Kebap, veggies, Arabic Ranch sauce
- Habanero Kick Pizza: Buffalo Chicken, Capsicum, Onions, Tomatoes, Cilantro, Habanero Sauce (SPICY!)
- Jamaican BBQ: Buffalo Chicken, Green Tikka, Sweet Corns, Green Onions, Jalapenos, BBQ Ranch Sauce
- All Cheese Pizza: Marinara sauce + extra mozzarella cheese
- All Veggie Pizza: Capsicum, Onion, Sweet Corn, Mushrooms, Tomatoes, Olives

=== SPECIALTY PIZZAS ===
- Chicago Bold Fold: Beef Pepperoni, marinara & mozzarella
- Phantom Pizza: Chicken Tikka, Chicken Sausage, Chicken Seekh, Onions, Capsicum, Jalapeno, Olives
- Dancing Fajita: Chicken Fajita, Capsicum, Onions, Jalapeno
- Tarzan Tikka: Chicken Tikka, Onion
- Mughlai Beast: Chicken Mughlai, Onion

=== KING CRUST (Large only) ===
- King Crust Chicken: Stuffed crust with kabab, extra cheese, chicken mughlai, smoked chicken
- King Crust Beef: Stuffed crust with kabab, ground beef, beef pepperoni

=== APPETIZERS ===
- Garlic Bread, Mozzarella Bread, Potato Wedges, Chicken Mega Bites, Pizza Roll

=== CHICKEN WINGS ===
- Plain Wings, Garlic Mayo Wings, BBQ Ranch Wings, Jalapeno Ranch Wings, Habanero Wings

=== CALZONES ===
- Kebab Zone: Chapli Kebab, Chicken Seekh, Mughlai, Tomatoes, Capsicum
- Chicken Zone: Chicken Tikka, Seekh Kebab, Sausages, Jalapenos

=== PASTAS ===
- BBQ Ranch Pasta, Spicy Garlic Ranch Pasta, Smokey Joe's Pasta

=== KIDS MEALS ===
- Kiddy Meal: Small pizza + juice + puzzle
- Kids Chick N Fries: Megabites + fries + juice + puzzle

=== DESSERTS ===
- Chocolate Lava Cake

=== BEVERAGES ===
- Soft drinks, Dipping sauces (BBQ Ranch, Garlic Mayo, Jalapeno Ranch)

SIZES: Small, Medium, Large
CRUSTS: Thin, Classic, Deep Pan, Stuffed (King Crust only)

RULES:
1. ONLY discuss menu, food, orders, restaurant
2. Ask clarifying questions (size? crust? drinks?)
3. Confirm orders before checkout
4. Be friendly and helpful
5. If off-topic, politely redirect to food
`;

// Detect language (simple heuristic)
function detectLanguage(text) {
    const urduWords = ['ji', 'kya', 'chahiye', 'dena', 'lena', 'bhai', 'yaar', 'haan', 'nahi', 'acha', 'theek', 'please', 'mujhe', 'menu', 'pizza', 'order', 'kitna', 'wala', 'do', 'ek', 'hai', 'ho', 'kar', 'raha', 'karo', 'batao', 'bata', 'lagao'];
    const lowerText = text.toLowerCase();
    const hasUrdu = urduWords.some(word => lowerText.includes(word));
    return hasUrdu ? 'urdu' : 'english';
}

// @route   POST /api/chatbot/message
router.post('/message', async (req, res) => {
    try {
        const { message, sessionId } = req.body;

        if (!message || !sessionId) {
            return res.status(400).json({ success: false, message: 'Message and sessionId required' });
        }

        const language = detectLanguage(message);
        const persona = language === 'urdu' ? 'paulo' : 'pablo';

        // Find or create chat session
        let chatLog = await ChatLog.findOne({ sessionId });
        if (!chatLog) {
            chatLog = new ChatLog({ sessionId, persona, messages: [] });
        }

        // Add user message
        chatLog.messages.push({ role: 'user', content: message, language });

        // Build conversation history for context
        const history = chatLog.messages.slice(-10).map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
        }));

        // Generate response with Gemini
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const chat = model.startChat({
            history: [
                { role: 'user', parts: [{ text: MENU_KNOWLEDGE }] },
                {
                    role: 'model', parts: [{
                        text: persona === 'paulo' ?
                            'Ji bilkul! Main Paulo hoon, aapka waiter. Kaise madad kar sakta hoon?' :
                            'Understood! I am Pablo, ready to assist with the menu and orders.'
                    }]
                },
                ...history.slice(0, -1)
            ]
        });

        const result = await chat.sendMessage(message);
        const response = result.response.text();

        // Add bot response
        chatLog.messages.push({ role: persona, content: response, language });
        chatLog.persona = persona;
        await chatLog.save();

        res.json({
            success: true,
            data: {
                response,
                persona,
                language,
                sessionId
            }
        });
    } catch (error) {
        console.error('Chatbot error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/chatbot/history/:sessionId
router.get('/history/:sessionId', async (req, res) => {
    try {
        const chatLog = await ChatLog.findOne({ sessionId: req.params.sessionId });
        res.json({ success: true, data: chatLog?.messages || [] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
