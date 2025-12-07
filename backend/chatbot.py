"""
AntiGravity Restaurant AI Chatbot - Powered by Gemini API
"""
import re
import os
import requests
from database import Database
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

class RestaurantChatbot:
    def __init__(self):
        self.db = Database()
        self.api_key = GEMINI_API_KEY
        print(f"✅ Chatbot initialized. API Key: {'Set' if self.api_key else 'Missing!'}")
    
    def process_message(self, message, user_id='default'):
        intent = self._detect_intent(message)
        
        if intent == 'greeting':
            response = self._handle_greeting()
        elif intent == 'menu_listing':
            response = self._handle_menu()
        elif intent == 'order_placement':
            response = self._handle_order(message, user_id)
        elif intent == 'order_tracking':
            response = self._handle_tracking(user_id)
        elif intent == 'order_cancellation':
            response = self._handle_cancellation(message, user_id)
        elif intent == 'item_details':
            response = self._handle_item_details(message)
        else:
            response = self._ask_gemini(message)
        
        return {'intent': intent, 'response': response, 'user_id': user_id}
    
    def _detect_intent(self, message):
        msg = message.lower().strip()
        
        # Greeting
        if msg in ['hi', 'hello', 'hey', 'hii', 'helo', 'salam', 'assalam', 'namaste']:
            return 'greeting'
        if any(w in msg for w in ['good morning', 'good afternoon', 'good evening']):
            return 'greeting'
        
        # Menu
        if any(w in msg for w in ['menu', 'list', 'dikhao', 'show menu', 'what do you have']):
            return 'menu_listing'
        
        # Item details
        if any(w in msg for w in ['about', 'detail', 'price of', 'tell me about', 'what is']):
            return 'item_details'
        
        # Order
        if any(w in msg for w in ['order', 'chahiye', 'want', 'book', 'give me', 'i want']):
            return 'order_placement'
        
        # Track
        if any(w in msg for w in ['track', 'status', 'kahan', 'where is my']):
            return 'order_tracking'
        
        # Cancel
        if any(w in msg for w in ['cancel', 'hatao']):
            return 'order_cancellation'
        
        return 'general'
    
    def _handle_greeting(self):
        return "Hello! Welcome to our restaurant! 🍕🍔\n\nI'm AntiGravity, your AI assistant. How may I help you today?\n\n• Say 'Show menu' to see our items\n• Or just tell me what you'd like to order!"
    
    def _handle_menu(self):
        items = self.db.get_all_menu_items()
        if not items:
            return "Menu not available right now."
        
        categories = {}
        for item in items:
            cat = item['category']
            if cat not in categories:
                categories[cat] = []
            categories[cat].append(item)
        
        response = "🍽️ **Our Menu:**\n\n"
        for cat, cat_items in categories.items():
            response += f"**{cat}:**\n"
            for item in cat_items:
                response += f"  • {item['item']} - Rs.{item['price']:.0f}\n"
            response += "\n"
        response += "What would you like to order?"
        return response
    
    def _handle_item_details(self, message):
        item_name = self._find_menu_item(message)
        if item_name:
            item = self.db.get_menu_item_by_name(item_name)
            if item:
                return f"**{item['item']}** ({item['category']})\n\n📝 {item['item_detail'] or 'A delicious choice!'}\n\n💰 Price: Rs.{item['price']:.0f}\n\nWould you like to order this?"
        return self._ask_gemini(message)
    
    def _handle_order(self, message, user_id):
        item_name = self._find_menu_item(message)
        if item_name:
            item = self.db.get_menu_item_by_name(item_name)
            if item:
                qty = self._get_quantity(message)
                total = item['price'] * qty
                order = self.db.create_order(item['id'], total, user_id)
                return f"✅ Order Confirmed!\n\n📋 Order #{order['orderid']}\n🍽️ {item['item']} x{qty}\n💰 Total: Rs.{total:.0f}\n\nTrack anytime with 'Track my order'"
        
        return "What would you like to order? Please mention an item from our menu.\n\nSay 'Show menu' to see available items."
    
    def _handle_tracking(self, user_id):
        order = self.db.get_latest_order_by_user(user_id)
        if order:
            return f"📋 Order #{order['orderid']}\n🍽️ {order.get('item_name', 'Item')}\n💰 Rs.{order['totalamount']:.0f}\n📊 Status: **{order['orderstatus']}**"
        return "No orders found. Would you like to place one?"
    
    def _handle_cancellation(self, message, user_id):
        match = re.search(r'#?(\d+)', message)
        if match:
            order_id = int(match.group(1))
            order = self.db.cancel_order(order_id)
            if order:
                return f"✅ Order #{order_id} cancelled successfully!"
            return f"Order #{order_id} not found."
        
        order = self.db.get_latest_order_by_user(user_id)
        if order and order['orderstatus'] == 'Pending':
            self.db.cancel_order(order['orderid'])
            return f"✅ Order #{order['orderid']} cancelled!"
        return "No pending orders to cancel."
    
    def _ask_gemini(self, message):
        """Get response from Gemini API"""
        if not self.api_key:
            return "How can I help you? You can ask about our menu, place an order, or track your order!"
        
        try:
            menu = self.db.get_all_menu_items()
            menu_text = ", ".join([f"{m['item']} (Rs.{m['price']})" for m in menu])
            
            prompt = f"""You are AntiGravity, a friendly restaurant assistant. Be helpful and concise.

Our menu: {menu_text}

Customer says: {message}

Respond in 1-2 short sentences:"""
            
            response = requests.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={self.api_key}",
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.7, "maxOutputTokens": 150}
                },
                timeout=10
            )
            
            print(f"Gemini Status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if 'candidates' in data and len(data['candidates']) > 0:
                    text = data['candidates'][0]['content']['parts'][0]['text']
                    return text
            
            print(f"Gemini Error: {response.text}")
            
        except Exception as e:
            print(f"Gemini Exception: {e}")
        
        return "I'm here to help! You can ask about our menu, place an order, or track your order. What would you like?"
    
    def _find_menu_item(self, message):
        items = self.db.get_all_menu_items()
        msg = message.lower()
        for item in items:
            if item['item'].lower() in msg:
                return item['item']
            for word in item['item'].lower().split():
                if len(word) > 3 and word in msg:
                    return item['item']
        return None
    
    def _get_quantity(self, message):
        match = re.search(r'(\d+)', message)
        return int(match.group(1)) if match else 1
    
    def close(self):
        self.db.close()
