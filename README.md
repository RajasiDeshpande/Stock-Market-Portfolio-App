# Stock Management Portfolio App (AI-Powered)

This is a full-stack MERN application enhanced with a Python AI microservice for stock trend prediction and portfolio risk analysis.

## Prerequisites

- **Node.js**: v18+ (tested on v20+)
- **MongoDB**: Local or Atlas connection string
- **Python**: v3.9+ (with `pip`)
- **Git**

---

## Project Structure

- `client/`: React frontend (Vite)
- `server/`: Node.js Express backend
- `ai-service/`: Python FastAPI AI service

---

## Getting Started

Follow these steps to run all three services:

### 1. Backend Server (Node.js)
Open a terminal in the `server` directory:
```bash
cd server
npm install
# Create .env file with your MONGODB_URI and JWT_SECRET
npm run dev
```
The server will run on `http://localhost:5000`.

### 2. AI Microservice (Python)
Open a separate terminal in the `ai-service` directory:
```bash
cd ai-service
# (Optional) Create a virtual environment
python -m venv venv
.\venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
python main.py
```
The AI service will run on `http://localhost:8000`.

### 3. Frontend Client (React)
Open a third terminal in the `client` directory:
```bash
cd client
npm install
npm run dev
```
The client will run on `http://localhost:5173`.

---

## Features

- **Real-time Data**: Integrated with Yahoo Finance API.
- **AI Predictions**: 30-day stock trend forecasting with Buy/Sell/Hold suggestions.
- **Portfolio Analytics**: Deep insights into your asset allocation and performance.
- **Risk Analysis**: AI-calculated volatility and risk level classification.
- **Modern UI**: Full-screen dashboard with glassmorphism aesthetics and responsive charts.

---

## Troubleshooting

- **MongoDB connection**: Ensure MongoDB is running and the `MONGODB_URI` in `server/.env` is correct.
- **AI Service connection**: Verify `ai-service` is running on port 8000.
- **Python Dependencies**: If you encounter errors, try `pip install --upgrade pip` and re-run the `requirements.txt` installation.
