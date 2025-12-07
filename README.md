# AntiGravity - Restaurant AI Chatbot System

A smart AI-powered restaurant chatbot with database integration and admin dashboard for order management, menu handling, and customer service.

## Features

### 🤖 AI Chatbot
- **Intent Detection**: Automatically detects user intentions (menu listing, orders, tracking, etc.)
- **RAG Integration**: Uses knowledge base for accurate responses
- **Multi-language**: Supports English and Urdu/Hindi phrases
- **Order Management**: Place, track, and cancel orders via chat

### 📊 Admin Dashboard
- Real-time order statistics
- Category-wise order distribution charts
- Order status management
- Menu CRUD operations
- Built-in chat testing interface

### 🗄️ Database
- SQLite database for easy setup
- Menu and Orders tables
- Full CRUD operations via REST API

## Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Initialize Database with Sample Data
```bash
python seed_data.py
```

### 3. Start the Server
```bash
python app.py
```

### 4. Access the Application
- **Dashboard**: http://localhost:5000/dashboard
- **Chat API**: http://localhost:5000/api/chat
- **Menu API**: http://localhost:5000/api/menu
- **Orders API**: http://localhost:5000/api/orders

## API Endpoints

### Chatbot
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message to chatbot |

### Menu
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | Get all menu items |
| GET | `/api/menu/:id` | Get single item |
| POST | `/api/menu` | Add new item |
| PUT | `/api/menu/:id` | Update item |
| DELETE | `/api/menu/:id` | Delete item |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get single order |
| POST | `/api/orders` | Create order |
| PUT | `/api/orders/:id` | Update order status |
| DELETE | `/api/orders/:id` | Cancel order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Get statistics |

## Chatbot Commands

| Intent | Example Messages |
|--------|-----------------|
| Menu | "Show menu", "Menu dikhao" |
| Item Details | "Tell me about Chicken Tikka Pizza" |
| Order | "Order 2 Margherita Pizza" |
| Track | "Track my order", "Order status" |
| Cancel | "Cancel order 101", "Cancel my order" |

## Project Structure

```
Anti Gravity/
├── backend/
│   ├── app.py              # Flask REST API
│   ├── chatbot.py          # AI Chatbot with intent detection
│   ├── database.py         # SQLAlchemy models & operations
│   ├── rag_engine.py       # RAG for knowledge retrieval
│   ├── seed_data.py        # Sample data seeder
│   ├── requirements.txt    # Python dependencies
│   └── knowledge_base/     # Restaurant knowledge docs
│       ├── menu_info.txt
│       ├── policies.txt
│       └── faqs.txt
├── dashboard/
│   ├── index.html          # Dashboard UI
│   ├── style.css           # Styling
│   └── app.js              # Dashboard logic
└── README.md
```

## Tech Stack

- **Backend**: Python, Flask, SQLAlchemy
- **Database**: SQLite
- **AI/NLP**: Sentence Transformers, FAISS
- **Frontend**: HTML, CSS, JavaScript, Chart.js

## License

MIT License
