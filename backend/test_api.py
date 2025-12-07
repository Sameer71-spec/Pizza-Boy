"""
Test script for Restaurant AI Chatbot API
Run after starting server: python app.py
"""
import requests

BASE_URL = 'http://localhost:5000/api'

def test_chat(message):
    print(f"\n📤 User: {message}")
    try:
        response = requests.post(f'{BASE_URL}/chat', json={'message': message, 'user_id': 'test_user'})
        data = response.json()
        print(f"🤖 Bot [{data.get('intent')}]: {data.get('response', '')[:200]}...")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_menu():
    print("\n=== Testing Menu API ===")
    try:
        response = requests.get(f'{BASE_URL}/menu')
        data = response.json()
        print(f"✅ GET /menu: {data['count']} items found")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_orders():
    print("\n=== Testing Orders API ===")
    try:
        response = requests.get(f'{BASE_URL}/orders')
        data = response.json()
        print(f"✅ GET /orders: {data['count']} orders found")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_dashboard():
    print("\n=== Testing Dashboard API ===")
    try:
        response = requests.get(f'{BASE_URL}/dashboard/stats')
        data = response.json()
        print(f"✅ Stats: Total={data['stats']['total_orders']}, Pending={data['stats']['pending_orders']}, Revenue=Rs.{data['stats']['total_revenue']}")
    except Exception as e:
        print(f"❌ Error: {e}")

def run_all_tests():
    print("=" * 50)
    print("🧪 Restaurant AI Chatbot - API Tests")
    print("=" * 50)
    
    try:
        print("\n=== Testing Chatbot ===")
        test_chat("Hello")
        test_chat("Show me the menu")
        test_chat("Tell me about Chicken Tikka Pizza")
        
        test_menu()
        test_orders()
        test_dashboard()
        
        print("\n" + "=" * 50)
        print("✅ All tests completed!")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ Could not connect. Make sure server is running: python app.py")

if __name__ == '__main__':
    run_all_tests()
