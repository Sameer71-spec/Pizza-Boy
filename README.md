# Paulo's Pizza & More 🍕

A complete pizza restaurant ordering system with dual-persona chatbot (Paulo in Roman Urdu, Pablo in English).

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npm install @google/generative-ai  # For Gemini chatbot
npm run seed  # Seed the database
npm run dev   # Start server on port 5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev   # Start on port 3000
```

### 3. Access
- **Website**: http://localhost:3000
- **Admin**: http://localhost:3000/admin
- **API**: http://localhost:5000

## Features

✅ Full menu with categories (Royale Flavors, Specialty, King Crust, etc.)
✅ Add to cart & checkout
✅ Order tracking
✅ Dual-persona AI chatbot (Paulo/Pablo)
✅ Admin dashboard (orders, menu, analytics)
✅ Mobile responsive

## Admin Login
- Email: admin@paulospizza.com
- Password: admin123

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/menu | GET | Get all menu items |
| /api/categories | GET | Get categories |
| /api/orders | POST | Place order |
| /api/orders/track/:number | GET | Track order |
| /api/chatbot/message | POST | Chat with Paulo/Pablo |
| /api/admin/* | ALL | Admin operations |

## Tech Stack

- **Frontend**: Next.js 14, React
- **Backend**: Express.js, Node.js
- **Database**: MongoDB
- **AI**: Google Gemini API
- **Auth**: JWT

## Environment Variables (backend/.env)

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/paulos_pizza
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:3000
```

## Deployment

**Frontend (Vercel)**:
```bash
cd frontend
vercel
```

**Backend (Railway/Render)**:
- Connect GitHub repo
- Set environment variables
- Deploy

**Database (MongoDB Atlas)**:
- Create free cluster
- Update MONGODB_URI in .env

---
Made with ❤️ by Paulo's Pizza & More
