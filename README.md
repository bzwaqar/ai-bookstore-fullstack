# 📚 AI-Powered Full-Stack Book Scraper & Store

Welcome to the **Book Scraper & Store**! This is an advanced, "developer level" full-stack web application designed to demonstrate robust backend architecture and a highly polished, aesthetic frontend. The platform allows users to browse an extensive fictional/scraped catalog, ask complex queries to an AI Assistant using RAG (Retrieval-Augmented Generation), and seamlessly check out using Stripe. Administrators can manage inventory, block users, and monitor deep sales analytics.

---

## 🌟 Key Features

### User Experience
- **Public Catalog**: A stunningly designed public storefront allowing anyone to browse book categories without logging in.
- **Premium Aesthetics**: Engineered with custom CSS glassmorphism, fluid micro-animations, and dynamic gradient UI components for a modern, sleek feel.
- **Guest Checkout**: Seamlessly integrated Stripe checkout flow that doesn't force users to create an account.
- **AI Chat Assistant (RAG)**: Users can chat with an intelligent assistant powered by HuggingFace embeddings that can find highly specific books based on natural language queries!

### Admin Capabilities
- **Sales Analytics Dashboard**: Administrators have access to a beautiful, custom-built CSS analytics dashboard showing top-selling books and category-level sales metrics.
- **Inventory Management**: Full CRUD operations for Books and Categories.
- **User Moderation**: Admins can view all registered users and instantly block/unblock disruptive users from the platform.
- **Role-Based Authentication**: Strict JWT-based security layers protecting admin routes.

---

## 🛠️ Technology Stack

**Frontend**
- React 18 & Vite
- React Router DOM
- Custom Vanilla CSS (No generic component libraries, true custom design)
- Lucide React (Icons)
- Stripe Elements

**Backend**
- Node.js & Express
- MongoDB & Mongoose (Database & Aggregations)
- JSON Web Tokens (JWT) for stateless authentication
- Stripe API for payment processing
- HuggingFace Inference API & Transformers.js for AI embeddings

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB cluster (Atlas or local)
- Stripe Developer Account
- HuggingFace Account

### Installation

1. **Clone the repository** and navigate to the project directory:
   ```bash
   cd book_scraper_project
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   ```
   - Copy the environment template: `cp .env.example .env`
   - Fill in your `MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, and `HF_API_KEY` in `.env`.
   - Start the backend server:
     ```bash
     npm start
     ```

3. **Frontend Setup**:
   ```bash
   cd ../frontend
   npm install
   ```
   - Make sure your `.env` contains `VITE_API_URL=http://localhost:8000/api`
   - Start the development server:
     ```bash
     npm run dev
     ```

## ☁️ Vercel Deployment

This project is fully architected for **Vercel** serverless deployment. It is configured as a Monorepo, meaning you will create **two separate Vercel projects** connected to the same GitHub repository.

### 1. Deploying the Backend (API)
1. Go to your Vercel Dashboard and click **Add New... > Project**.
2. Import this repository.
3. In the **Configure Project** step:
   - **Framework Preset**: Other
   - **Root Directory**: `backend` (Click Edit and select the `backend` folder).
   - **Build Command**: `npm install`
   - **Install Command**: (Leave default)
4. Add the following **Environment Variables**:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `STRIPE_SECRET_KEY`
   - `HF_API_KEY`
5. Click **Deploy**. Vercel will automatically detect `vercel.json` and export the Express app as Serverless Functions.

### 2. Deploying the Frontend (Client)
1. Go to your Vercel Dashboard and click **Add New... > Project**.
2. Import this repository again.
3. In the **Configure Project** step:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend` (Click Edit and select the `frontend` folder).
4. Add the following **Environment Variables**:
   - `VITE_API_URL`: Set this to the production URL of the backend you deployed in step 1 (e.g., `https://your-backend-app.vercel.app/api`).
5. Click **Deploy**. The `vercel.json` inside the frontend ensures React Router works perfectly without 404 errors.

## 📈 Analytics API Highlights
The backend utilizes powerful MongoDB Aggregation Pipelines to process raw order arrays into actionable intelligence for the Admin Dashboard without needing heavy external charting libraries.

- `GET /api/analytics/books` - Aggregates and ranks the top 10 best-selling books.
- `GET /api/analytics/categories` - Calculates gross volume sold per category.

---
_Designed and developed with precision. Ready for production._
