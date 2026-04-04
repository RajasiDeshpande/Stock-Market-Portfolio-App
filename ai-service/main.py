from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from models import train_and_predict, calculate_risk, get_news_sentiment, generate_smart_insights, get_chatbot_response

app = FastAPI(title="Stock AI Service")

# Allow requests from Node backend or React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    symbol: str
    
class PortfolioItem(BaseModel):
    symbol: str
    quantity: float

class RiskRequest(BaseModel):
    portfolio: List[PortfolioItem]

class ChatRequest(BaseModel):
    message: str
    portfolio: List[PortfolioItem]

@app.get("/")
def read_root():
    return {"message": "Stock AI Service is running."}

@app.post("/predict")
def predict_stock(req: PredictRequest):
    result = train_and_predict(req.symbol)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/risk-analysis")
def analyze_risk(req: RiskRequest):
    portfolio_data = [{"symbol": item.symbol, "quantity": item.quantity} for item in req.portfolio]
    result = calculate_risk(portfolio_data)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.get("/news/{symbol}")
def get_news(symbol: str):
    result = get_news_sentiment(symbol)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/smart-insights")
def get_insights(req: RiskRequest):
    portfolio_data = [{"symbol": item.symbol, "quantity": item.quantity} for item in req.portfolio]
    result = generate_smart_insights(portfolio_data)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/chat")
def chatbot(req: ChatRequest):
    portfolio_data = [{"symbol": item.symbol, "quantity": item.quantity} for item in req.portfolio]
    result = get_chatbot_response(req.message, portfolio_data)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
