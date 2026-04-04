import yfinance as yf
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta
import os
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Sentiment Analyzer
analyzer = SentimentIntensityAnalyzer()

def train_and_predict(symbol: str, predict_days: int = 30):
    """
    Fetches historical data, trains a simple linear regression model, 
    and predicts future prices.
    """
    try:
        # Fetch last 1 year of data
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="1y")
        
        if hist.empty:
            return {"error": f"No data found for symbol {symbol}"}
            
        # We only care about the Close price
        hist = hist[['Close']].reset_index()
        
        # We need a numeric feature for linear regression (e.g., days since start)
        hist['Days'] = (hist['Date'] - hist['Date'].min()).dt.days
        
        X = hist[['Days']].values
        y = hist['Close'].values
        
        # Train model
        model = LinearRegression()
        model.fit(X, y)
        
        # Predict historical for the trend line on UI
        hist['Predicted'] = model.predict(X)
        
        # Predict future
        last_date = hist['Date'].max()
        last_day_num = hist['Days'].max()
        
        future_days = np.array([[last_day_num + i] for i in range(1, predict_days + 1)])
        future_preds = model.predict(future_days)
        
        future_dates = [last_date + timedelta(days=i) for i in range(1, predict_days + 1)]
        
        # Determine trend
        slope = model.coef_[0]
        # arbitrary threshold for stable
        current_price = y[-1]
        
        # % change per day
        percent_change_per_day = (slope / current_price) * 100
        
        if percent_change_per_day > 0.1:
            trend = "Upward"
            suggestion = "Buy"
        elif percent_change_per_day < -0.1:
            trend = "Downward"
            suggestion = "Sell"
        else:
            trend = "Stable"
            suggestion = "Hold"
            
        # Format output for frontend
        historical_data = [
            {"date": row['Date'].strftime("%Y-%m-%d"), "actual": round(row['Close'], 2), "predicted": round(row['Predicted'], 2)}
            for _, row in hist.tail(60).iterrows() # Return last 60 days
        ]
        
        future_data = [
            {"date": future_dates[i].strftime("%Y-%m-%d"), "predicted": round(future_preds[i], 2)}
            for i in range(predict_days)
        ]
        
        return {
            "symbol": symbol,
            "trend": trend,
            "suggestion": suggestion,
            "currentPrice": round(current_price, 2),
            "predictedPrice30Days": round(future_preds[-1], 2),
            "historical": historical_data,
            "forecast": future_data
        }
        
    except Exception as e:
        print(f"Error predicting for {symbol}: {e}")
        return {"error": str(e)}

def calculate_risk(portfolio_data: list):
    """
    portfolio_data is a list of dicts: [{"symbol": "AAPL", "quantity": 10}, ...]
    Calculates portfolio volatility to determine risk level.
    """
    if not portfolio_data:
        return {"riskLevel": "Low", "volatility": 0, "message": "Empty portfolio"}
        
    try:
        symbols = list(set(item['symbol'] for item in portfolio_data))
        quantities = {item['symbol']: item['quantity'] for item in portfolio_data}
        
        df = yf.download(symbols, period="1y", interval="1d", auto_adjust=True, progress=False)
        
        if df.empty:
            return {"error": "Could not fetch any market data for symbols."}

        if isinstance(df.columns, pd.MultiIndex):
            data = df['Close'] if 'Close' in df.columns.levels[0] else df
        else:
            if 'Close' in df.columns:
                data = df[['Close']]
                data.columns = [symbols[0]]
            else:
                data = df

        valid_symbols = [s for s in symbols if s in data.columns]
        if not valid_symbols:
            return {"error": "None of the symbols could be validated."}
        
        data = data[valid_symbols].dropna()
        if data.empty or len(data) < 5:
            return {"error": "Insufficient historical data."}

        recent_prices = data.iloc[-1]
        values = np.array([recent_prices[s] * quantities[s] for s in valid_symbols])
        total_value = values.sum()
        
        if total_value == 0:
             return {"error": "Total portfolio value is zero."}

        weights = values / total_value
        returns = data.pct_change().dropna()
        
        if len(valid_symbols) == 1:
            portfolio_volatility = returns.iloc[:, 0].std() * np.sqrt(252)
        else:
            cov_matrix = returns.cov() * 252 
            portfolio_variance = np.dot(weights.T, np.dot(cov_matrix, weights))
            portfolio_volatility = np.sqrt(portfolio_variance)
        
        if portfolio_volatility < 0.15:
            risk_level, color = "Low", "green"
        elif portfolio_volatility < 0.25:
            risk_level, color = "Medium", "yellow"
        else:
            risk_level, color = "High", "red"
            
        return {
            "riskLevel": risk_level,
            "volatility": round(float(portfolio_volatility) * 100, 2),
            "color": color,
            "validSymbols": valid_symbols
        }
    except Exception as e:
        return {"error": str(e)}

def get_news_sentiment(symbol):
    """Fetches news and calculates sentiment for a single symbol."""
    try:
        ticker = yf.Ticker(symbol)
        news = ticker.news
        if not news:
            return {"message": "No recent news found", "items": []}
            
        processed_news = []
        sentiment_scores = []
        
        for item in news[:8]: # Limit to 8 items
            title = item.get('title', '')
            score = analyzer.polarity_scores(title)
            compound = score['compound']
            
            if compound >= 0.05:
                sentiment = "Positive"
            elif compound <= -0.05:
                sentiment = "Negative"
            else:
                sentiment = "Neutral"
                
            processed_news.append({
                "title": title,
                "publisher": item.get('publisher'),
                "link": item.get('link'),
                "sentiment": sentiment,
                "score": compound
            })
            sentiment_scores.append(compound)
            
        avg_sentiment = np.mean(sentiment_scores) if sentiment_scores else 0
        overall = "Positive" if avg_sentiment >= 0.05 else "Negative" if avg_sentiment <= -0.05 else "Neutral"
        
        return {
            "symbol": symbol,
            "overallSentiment": overall,
            "items": processed_news
        }
    except Exception as e:
        return {"error": str(e)}

def generate_smart_insights(portfolio_data):
    """Generates AI-driven insights for the portfolio."""
    risk_data = calculate_risk(portfolio_data)
    if "error" in risk_data:
        return {"error": risk_data["error"]}
        
    vol = risk_data["volatility"]
    risk = risk_data["riskLevel"]
    count = len(risk_data.get("validSymbols", []))
    
    insights = []
    
    # Simple logic-based insights (Fallback)
    if count < 5:
        insights.append({"type": "diversification", "text": "Your portfolio is concentrated in only few assets. Consider adding 3-5 more stocks to reduce unsystematic risk.", "impact": "High"})
    else:
        insights.append({"type": "diversification", "text": "Good diversification! Your portfolio covers multiple assets.", "impact": "Low"})
        
    if risk == "High":
        insights.append({"type": "risk", "text": "Overall volatility is high. You might want to hedge with defensive stocks or bonds.", "impact": "Medium"})
    elif risk == "Medium":
         insights.append({"type": "risk", "text": "Moderate risk level. Performance appears stable but monitor market volatility.", "impact": "Low"})
         
    # Integration with OpenAI if key exists
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        try:
            client = OpenAI(api_key=api_key)
            prompt = f"Analyze this portfolio: {portfolio_data}. Statistics: {risk} risk, {vol}% volatility. Give 3 short financial tips."
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            ai_tips = response.choices[0].message.content.split('\n')
            for tip in ai_tips:
                if tip.strip():
                    insights.append({"type": "ai-tip", "text": tip.strip(), "impact": "AI"})
        except Exception as e:
            print(f"OpenAI Insight error: {e}")
            
    return {"insights": insights[:5]}

def get_chatbot_response(message, portfolio_data):
    """Generic AI chatbot response logic."""
    api_key = os.getenv("OPENAI_API_KEY")
    
    # Portfolio context
    context = f"User Portfolio: {portfolio_data}."
    
    if api_key:
        try:
            client = OpenAI(api_key=api_key)
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a helpful financial assistant for a stock management app. Use the provided portfolio context to answer."},
                    {"role": "user", "content": f"{context}\nUser Question: {message}"}
                ]
            )
            return {"response": response.choices[0].message.content}
        except Exception as e:
            return {"response": f"AI Error: {str(e)}. (Fallback: Try asking about your stocks specifically!)"}
            
    # Rule-based fallback if no API key
    msg = message.lower()
    if "risk" in msg:
        risk_data = calculate_risk(portfolio_data)
        return {"response": f"Your current portfolio risk is {risk_data.get('riskLevel', 'unknown')} with {risk_data.get('volatility', 0)}% volatility."}
    elif "stocks" in msg or "portfolio" in msg:
        symbols = [s['symbol'] for s in portfolio_data]
        return {"response": f"You are currently tracking: {', '.join(symbols)}. Would you like me to predict a specific trend?"}
    
    return {"response": "I'm currently in basic mode. Please provide an OpenAI API key for advanced financial reasoning!"}
