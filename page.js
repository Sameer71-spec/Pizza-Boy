'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const menuData = [
    { id: 1, name: 'Mama Mia Classic', category: 'Royale Flavors', description: 'Smoked Chicken, Beef Pepperoni, Onions, Green Peppers, Mushrooms, Olives', price: 1199, isBestSeller: true },
    { id: 2, name: 'Wicked Blend', category: 'Royale Flavors', description: 'Chicken Tikka, Chicken Fajita, Smoked Chicken, Onions, Mushrooms', price: 1249, isBestSeller: true },
    { id: 3, name: 'Habanero Kick', category: 'Royale Flavors', description: 'Buffalo Chicken, Capsicum, Onions, Tomatoes, Habanero Sauce', price: 1249, isSpicy: true },
    { id: 4, name: 'All Veggie Pizza', category: 'Royale Flavors', description: 'Capsicum, Onion, Sweet Corn, Mushrooms, Tomatoes, Olives', price: 1049, isVeg: true },
    { id: 5, name: 'Phantom Pizza', category: 'Specialty', description: 'Chicken Tikka, Sausage, Seekh, Onions, Capsicum, Jalapeno', price: 1249, isBestSeller: true },
    { id: 6, name: 'Dancing Fajita', category: 'Specialty', description: 'Chicken Fajita, Capsicum, Onions, Jalapeno', price: 1149 },
    { id: 7, name: 'King Crust Chicken', category: 'King Crust', description: 'Stuffed crust with kabab, extra cheese, chicken mughlai', price: 2199 },
    { id: 8, name: 'Garlic Bread', category: 'Appetizers', description: 'Baked bread with garlic sauce', price: 299 },
    { id: 9, name: 'BBQ Ranch Wings', category: 'Wings', description: 'Wings topped with sweet smoky BBQ-ranch sauce', price: 599 },
    { id: 10, name: 'Chocolate Lava Cake', category: 'Desserts', description: 'Decadent cake with molten chocolate center', price: 399 },
];

const categories = ['All', 'Royale Flavors', 'Specialty', 'King Crust', 'Appetizers', 'Wings', 'Desserts'];

export default function Home() {
    const [activeCategory, setActiveCategory] = useState('All');
    const [cart, setCart] = useState([]);
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', content: "Hi ji! Paulo's Pizza mein khush aamdeed! 🍕 Aaj kya laoon?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const filteredMenu = activeCategory === 'All'
        ? menuData
        : menuData.filter(item => item.category === activeCategory);

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, { ...item, qty: 1 }];
        });
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

    const sendMessage = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg, sessionId: 'session-' + Date.now() })
            });
            const data = await res.json();
            setMessages(prev => [...prev, { role: 'bot', content: data.data?.response || 'Sorry, try again!' }]);
        } catch {
            setMessages(prev => [...prev, { role: 'bot', content: 'Connection error. Please try again!' }]);
        }
        setLoading(false);
    };

    return (
        <>
            {/* Header */}
            <header className="header">
                <div className="header-content">
                    <div className="logo">🍕 Paulo's Pizza</div>
                    <nav className="nav">
                        <Link href="/">Home</Link>
                        <Link href="/menu">Menu</Link>
                        <Link href="/track">Track Order</Link>
                    </nav>
                    <Link href="/cart" className="cart-btn">
                        🛒 Cart <span className="cart-count">{cartCount}</span>
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="hero">
                <h1>Delicious Pizza, Delivered Hot! 🔥</h1>
                <p>Fresh ingredients, authentic taste, at your doorstep</p>
                <button className="hero-btn" onClick={() => document.getElementById('menu').scrollIntoView()}>
                    Order Now
                </button>
            </section>

            {/* Menu Section */}
            <main className="container" id="menu">
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>🍕 Our Menu</h2>

                {/* Categories */}
                <div className="categories">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Menu Grid */}
                <div className="menu-grid">
                    {filteredMenu.map(item => (
                        <div key={item.id} className="menu-card">
                            <div className="menu-card-img">🍕</div>
                            <div className="menu-card-body">
                                <div>
                                    {item.isBestSeller && <span className="badge badge-bestseller">⭐ Best Seller</span>}
                                    {item.isSpicy && <span className="badge badge-spicy">🌶️ Spicy</span>}
                                    {item.isVeg && <span className="badge badge-veg">🥬 Veg</span>}
                                </div>
                                <h3>{item.name}</h3>
                                <p>{item.description}</p>
                                <div className="menu-card-footer">
                                    <span className="price">Rs. {item.price}</span>
                                    <button className="add-btn" onClick={() => addToCart(item)}>+ Add</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div>
                        <h3>Paulo's Pizza & More</h3>
                        <p>Serving happiness since 2024</p>
                        <p>📞 0311-1234567</p>
                    </div>
                    <div>
                        <h3>Quick Links</h3>
                        <a href="/menu">Full Menu</a>
                        <a href="/track">Track Order</a>
                        <a href="/contact">Contact Us</a>
                    </div>
                    <div>
                        <h3>Hours</h3>
                        <p>Mon-Sun: 11AM - 11PM</p>
                        <p>Delivery available all day!</p>
                    </div>
                </div>
            </footer>

            {/* Chat Widget */}
            <div className="chat-widget">
                {chatOpen && (
                    <div className="chat-box">
                        <div className="chat-header">
                            <h3>🍕 Paulo & Pablo</h3>
                            <button onClick={() => setChatOpen(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                        </div>
                        <div className="chat-messages">
                            {messages.map((msg, i) => (
                                <div key={i} className={`message ${msg.role}`}>{msg.content}</div>
                            ))}
                            {loading && <div className="message bot">Typing...</div>}
                        </div>
                        <div className="chat-input">
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && sendMessage()}
                                placeholder="Type a message..."
                            />
                            <button onClick={sendMessage}>➤</button>
                        </div>
                    </div>
                )}
                <button className="chat-toggle" onClick={() => setChatOpen(!chatOpen)}>
                    {chatOpen ? '✕' : '💬'}
                </button>
            </div>
        </>
    );
}
