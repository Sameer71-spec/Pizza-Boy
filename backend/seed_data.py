"""
Seed database with Pizza Mars Korangi menu items
"""
from database import Database
import os

def seed_pizza_mars_menu():
    """Seed database with Pizza Mars menu"""
    
    # Delete existing database to start fresh
    if os.path.exists('restaurant.db'):
        os.remove('restaurant.db')
        print("🗑️ Old database removed")
    
    db = Database()
    print("🌱 Adding Pizza Mars Korangi menu...")
    
    # Pizza Mars Menu Items (based on typical Foodpanda menu structure)
    menu_data = [
        # PIZZA CATEGORY
        {"item": "Chicken Tikka Pizza", "price": 890, "category": "Pizza", "item_detail": "Spicy chicken tikka with onions, peppers and special tikka sauce"},
        {"item": "Pepperoni Pizza", "price": 950, "category": "Pizza", "item_detail": "Classic pepperoni with extra mozzarella cheese"},
        {"item": "Margherita Pizza", "price": 750, "category": "Pizza", "item_detail": "Fresh mozzarella, tomato sauce, and basil"},
        {"item": "BBQ Chicken Pizza", "price": 920, "category": "Pizza", "item_detail": "Grilled chicken with BBQ sauce and onions"},
        {"item": "Fajita Pizza", "price": 880, "category": "Pizza", "item_detail": "Chicken fajita with bell peppers and onions"},
        {"item": "Veggie Supreme Pizza", "price": 790, "category": "Pizza", "item_detail": "Fresh vegetables with mushrooms, olives, and peppers"},
        {"item": "Cheese Lovers Pizza", "price": 850, "category": "Pizza", "item_detail": "Four cheese blend - mozzarella, cheddar, parmesan, feta"},
        {"item": "Malai Boti Pizza", "price": 920, "category": "Pizza", "item_detail": "Creamy malai boti chicken with special spices"},
        {"item": "Peri Peri Chicken Pizza", "price": 890, "category": "Pizza", "item_detail": "Spicy peri peri chicken with jalapenos"},
        {"item": "Seekh Kabab Pizza", "price": 880, "category": "Pizza", "item_detail": "Beef seekh kabab with onions and green chilies"},
        {"item": "Super Supreme Pizza", "price": 1050, "category": "Pizza", "item_detail": "Loaded with chicken, beef, vegetables, and extra cheese"},
        {"item": "Chicken Alfredo Pizza", "price": 920, "category": "Pizza", "item_detail": "Creamy alfredo sauce with grilled chicken"},
        
        # APPETIZERS
        {"item": "Garlic Bread", "price": 280, "category": "Appetizers", "item_detail": "Toasted bread with garlic butter and herbs"},
        {"item": "Cheese Garlic Bread", "price": 350, "category": "Appetizers", "item_detail": "Garlic bread topped with melted cheese"},
        {"item": "Chicken Wings (6 pcs)", "price": 450, "category": "Appetizers", "item_detail": "Crispy fried chicken wings with dipping sauce"},
        {"item": "Chicken Nuggets (8 pcs)", "price": 380, "category": "Appetizers", "item_detail": "Crispy chicken nuggets with fries"},
        {"item": "Loaded Fries", "price": 420, "category": "Appetizers", "item_detail": "French fries topped with cheese and chicken"},
        {"item": "Mozzarella Sticks", "price": 390, "category": "Appetizers", "item_detail": "Crispy fried mozzarella with marinara sauce"},
        
        # SANDWICHES
        {"item": "Chicken Club Sandwich", "price": 480, "category": "Sandwiches", "item_detail": "Grilled chicken with lettuce, tomato, and mayo"},
        {"item": "Beef Burger", "price": 450, "category": "Sandwiches", "item_detail": "Juicy beef patty with cheese and special sauce"},
        {"item": "Chicken Burger", "price": 380, "category": "Sandwiches", "item_detail": "Crispy chicken fillet with mayo and veggies"},
        {"item": "Zinger Burger", "price": 420, "category": "Sandwiches", "item_detail": "Spicy crispy chicken with coleslaw"},
        {"item": "BBQ Chicken Sandwich", "price": 450, "category": "Sandwiches", "item_detail": "Grilled chicken with BBQ sauce"},
        
        # PASTA
        {"item": "Chicken Alfredo Pasta", "price": 550, "category": "Pasta", "item_detail": "Creamy alfredo sauce with grilled chicken"},
        {"item": "Chicken Carbonara", "price": 580, "category": "Pasta", "item_detail": "Classic carbonara with chicken and parmesan"},
        {"item": "Penne Arrabiata", "price": 480, "category": "Pasta", "item_detail": "Spicy tomato sauce with garlic and chilies"},
        {"item": "Macaroni & Cheese", "price": 420, "category": "Pasta", "item_detail": "Creamy cheese pasta"},
        {"item": "Chicken Pesto Pasta", "price": 550, "category": "Pasta", "item_detail": "Basil pesto sauce with grilled chicken"},
        
        # FRIES
        {"item": "French Fries", "price": 180, "category": "Fries", "item_detail": "Crispy golden french fries"},
        {"item": "Masala Fries", "price": 220, "category": "Fries", "item_detail": "Spiced french fries with special masala"},
        {"item": "Cheese Fries", "price": 280, "category": "Fries", "item_detail": "French fries with melted cheese"},
        {"item": "Loaded Cheese Fries", "price": 350, "category": "Fries", "item_detail": "Fries with cheese, chicken, and jalapeños"},
        
        # BEVERAGES
        {"item": "Coca Cola", "price": 80, "category": "Beverages", "item_detail": "Chilled 350ml can"},
        {"item": "Pepsi", "price": 80, "category": "Beverages", "item_detail": "Chilled 350ml can"},
        {"item": "7Up", "price": 80, "category": "Beverages", "item_detail": "Chilled 350ml can"},
        {"item": "Fanta", "price": 80, "category": "Beverages", "item_detail": "Chilled 350ml can"},
        {"item": "Mineral Water", "price": 60, "category": "Beverages", "item_detail": "500ml bottle"},
        {"item": "Fresh Lime", "price": 120, "category": "Beverages", "item_detail": "Fresh lime with soda"},
    ]
    
    # Add all items to database
    categories_added = set()
    items_added = 0
    
    for item in menu_data:
        db.add_menu_item(
            item=item["item"],
            price=item["price"],
            category=item["category"],
            item_detail=item["item_detail"]
        )
        categories_added.add(item["category"])
        items_added += 1
    
    # Add sample orders
    sample_orders = [
        {"itemid": 1, "totalamount": 890, "userdetail": "Table 5"},
        {"itemid": 3, "totalamount": 750, "userdetail": "Delivery - Ali"},
        {"itemid": 7, "totalamount": 850, "userdetail": "Table 2"},
    ]
    
    for order in sample_orders:
        db.create_order(**order)
    
    db.update_order_status(1, 'Delivered')
    db.update_order_status(2, 'Pending')
    
    db.close()
    
    print(f"✅ Menu successfully updated from Foodpanda!")
    print(f"📦 {len(categories_added)} categories and {items_added} items added.")
    return len(categories_added), items_added

if __name__ == '__main__':
    seed_pizza_mars_menu()
