"""
Database models and operations for Restaurant AI Chatbot
"""
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

Base = declarative_base()

class Menu(Base):
    __tablename__ = 'menu'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    item = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    item_detail = Column(String)
    
    def to_dict(self):
        return {
            'id': self.id,
            'item': self.item,
            'price': self.price,
            'category': self.category,
            'item_detail': self.item_detail
        }


class Order(Base):
    __tablename__ = 'orders'
    
    orderid = Column(Integer, primary_key=True, autoincrement=True)
    itemid = Column(Integer, ForeignKey('menu.id'), nullable=False)
    orderstatus = Column(String, default='Pending')
    totalamount = Column(Float, nullable=False)
    userdetail = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    menu_item = relationship("Menu")
    
    def to_dict(self):
        return {
            'orderid': self.orderid,
            'itemid': self.itemid,
            'item_name': self.menu_item.item if self.menu_item else None,
            'orderstatus': self.orderstatus,
            'totalamount': self.totalamount,
            'userdetail': self.userdetail,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Database:
    def __init__(self, db_path='restaurant.db'):
        self.engine = create_engine(f'sqlite:///{db_path}')
        Base.metadata.create_all(self.engine)
        Session = sessionmaker(bind=self.engine)
        self.session = Session()
    
    def get_all_menu_items(self):
        items = self.session.query(Menu).all()
        return [item.to_dict() for item in items]
    
    def get_menu_item_by_id(self, item_id):
        item = self.session.query(Menu).filter_by(id=item_id).first()
        return item.to_dict() if item else None
    
    def get_menu_item_by_name(self, item_name):
        item = self.session.query(Menu).filter(Menu.item.ilike(f'%{item_name}%')).first()
        return item.to_dict() if item else None
    
    def get_menu_by_category(self, category):
        items = self.session.query(Menu).filter_by(category=category).all()
        return [item.to_dict() for item in items]
    
    def add_menu_item(self, item, price, category, item_detail=None):
        new_item = Menu(item=item, price=price, category=category, item_detail=item_detail)
        self.session.add(new_item)
        self.session.commit()
        return new_item.to_dict()
    
    def update_menu_item(self, item_id, **kwargs):
        item = self.session.query(Menu).filter_by(id=item_id).first()
        if not item:
            return None
        for key, value in kwargs.items():
            if hasattr(item, key):
                setattr(item, key, value)
        self.session.commit()
        return item.to_dict()
    
    def delete_menu_item(self, item_id):
        item = self.session.query(Menu).filter_by(id=item_id).first()
        if not item:
            return False
        self.session.delete(item)
        self.session.commit()
        return True
    
    def create_order(self, itemid, totalamount, userdetail=None):
        new_order = Order(itemid=itemid, totalamount=totalamount, userdetail=userdetail, orderstatus='Pending')
        self.session.add(new_order)
        self.session.commit()
        return new_order.to_dict()
    
    def get_all_orders(self):
        orders = self.session.query(Order).all()
        return [order.to_dict() for order in orders]
    
    def get_order_by_id(self, order_id):
        order = self.session.query(Order).filter_by(orderid=order_id).first()
        return order.to_dict() if order else None
    
    def get_latest_order_by_user(self, userdetail):
        order = self.session.query(Order).filter_by(userdetail=userdetail).order_by(Order.created_at.desc()).first()
        return order.to_dict() if order else None
    
    def update_order_status(self, order_id, status):
        order = self.session.query(Order).filter_by(orderid=order_id).first()
        if not order:
            return None
        order.orderstatus = status
        self.session.commit()
        return order.to_dict()
    
    def cancel_order(self, order_id):
        return self.update_order_status(order_id, 'Cancelled')
    
    def get_dashboard_stats(self):
        from sqlalchemy import func
        total_orders = self.session.query(Order).count()
        pending_orders = self.session.query(Order).filter_by(orderstatus='Pending').count()
        cancelled_orders = self.session.query(Order).filter_by(orderstatus='Cancelled').count()
        completed_orders = self.session.query(Order).filter_by(orderstatus='Delivered').count()
        
        total_sales = self.session.query(func.sum(Order.totalamount)).filter(Order.orderstatus != 'Cancelled').scalar()
        
        return {
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'cancelled_orders': cancelled_orders,
            'completed_orders': completed_orders,
            'total_revenue': total_sales or 0
        }
    
    def get_category_stats(self):
        from sqlalchemy import func
        results = self.session.query(Menu.category, func.count(Order.orderid).label('count')).join(Order, Menu.id == Order.itemid).group_by(Menu.category).all()
        return [{'category': cat, 'count': count} for cat, count in results]
    
    def get_recent_orders(self, limit=10):
        orders = self.session.query(Order).order_by(Order.created_at.desc()).limit(limit).all()
        return [order.to_dict() for order in orders]
    
    def close(self):
        self.session.close()
