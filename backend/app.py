"""
Flask REST API for Restaurant AI Chatbot
"""
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from database import Database
from chatbot import RestaurantChatbot
import os

DASHBOARD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dashboard'))

app = Flask(__name__)
CORS(app)

db = Database()
chatbot = RestaurantChatbot()

# ==================== STATIC FILES ====================

@app.route('/')
def index():
    return send_from_directory(DASHBOARD_DIR, 'index.html')

@app.route('/dashboard')
@app.route('/dashboard/')
def dashboard():
    return send_from_directory(DASHBOARD_DIR, 'index.html')

@app.route('/style.css')
def style():
    return send_from_directory(DASHBOARD_DIR, 'style.css')

@app.route('/app.js')
def appjs():
    return send_from_directory(DASHBOARD_DIR, 'app.js')

# ==================== CHATBOT ====================

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'Message is required'}), 400
    
    response = chatbot.process_message(data['message'], data.get('user_id', 'anonymous'))
    return jsonify(response)

# ==================== MENU ====================

@app.route('/api/menu', methods=['GET'])
def get_menu():
    items = db.get_all_menu_items()
    return jsonify({'items': items, 'count': len(items)})

@app.route('/api/menu/<int:item_id>', methods=['GET'])
def get_menu_item(item_id):
    item = db.get_menu_item_by_id(item_id)
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    return jsonify(item)

@app.route('/api/menu', methods=['POST'])
def add_menu_item():
    data = request.get_json()
    if not all(field in data for field in ['item', 'price', 'category']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    item = db.add_menu_item(data['item'], float(data['price']), data['category'], data.get('item_detail', ''))
    return jsonify({'message': 'Item added', 'item': item}), 201

@app.route('/api/menu/<int:item_id>', methods=['PUT'])
def update_menu_item(item_id):
    data = request.get_json()
    item = db.update_menu_item(item_id, **data)
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    return jsonify({'message': 'Item updated', 'item': item})

@app.route('/api/menu/<int:item_id>', methods=['DELETE'])
def delete_menu_item(item_id):
    if not db.delete_menu_item(item_id):
        return jsonify({'error': 'Item not found'}), 404
    return jsonify({'message': 'Item deleted'})

# ==================== ORDERS ====================

@app.route('/api/orders', methods=['GET'])
def get_orders():
    orders = db.get_all_orders()
    return jsonify({'orders': orders, 'count': len(orders)})

@app.route('/api/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    order = db.get_order_by_id(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify(order)

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    if not all(field in data for field in ['itemid', 'totalamount']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    order = db.create_order(int(data['itemid']), float(data['totalamount']), data.get('userdetail', ''))
    return jsonify({'message': 'Order created', 'order': order}), 201

@app.route('/api/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    data = request.get_json()
    if 'orderstatus' not in data:
        return jsonify({'error': 'orderstatus required'}), 400
    
    order = db.update_order_status(order_id, data['orderstatus'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify({'message': 'Order updated', 'order': order})

@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def cancel_order(order_id):
    order = db.cancel_order(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify({'message': 'Order cancelled', 'order': order})

# ==================== DASHBOARD ====================

@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    return jsonify({
        'stats': db.get_dashboard_stats(),
        'category_stats': db.get_category_stats(),
        'recent_orders': db.get_recent_orders(10)
    })

if __name__ == '__main__':
    print("🚀 Restaurant AI Chatbot (Gemini Powered)")
    print("📊 Dashboard: http://localhost:5000")
    print("🤖 Chat API: http://localhost:5000/api/chat")
    print("-" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)
