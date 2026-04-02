# Stock Management Portfolio App - V2 Tasks

## 1. Backend Data & Analytics
- [ ] Install `yahoo-finance2` on the backend to fetch real-time stock data without strict rate limits.
- [ ] Create an API endpoint (`/api/portfolio/quotes`) to fetch real-time prices for the user's holdings and watchlist.
- [ ] Update Portfolio API to return analytics (Total Profit/Loss, Percentage Returns).

## 2. Frontend Real-time Integration & Analytics
- [ ] Fetch real-time quotes from backend and automatically update Dashboard.
- [ ] Calculate and display Individual Price Change ($ and %) and Profit/Loss per stock.
- [ ] Calculate and display Total Profit/Loss and Overall Percentage Return on the Dashboard.
- [ ] Implement a real-time polling mechanism (e.g., fetching every 30 seconds) or refresh button.

## 3. UI Upgrades & Dark Mode
- [ ] Implement Dark/Light mode toggle context and CSS variables.
- [ ] Refine the Dashboard layout to include new analytics cards (Profit/Loss).
- [ ] Add basic Toast Notifications (e.g., using `react-hot-toast` or custom) to alert users if a stock changes significantly (e.g., > 5% swing today) upon fetching data.

## 4. Advanced Data Visualization (Recharts)
- [ ] Update the mock AreaChart to reflect actual data (or realistic historical data for holdings).
- [ ] Add a Bar Graph comparing individual stock values in the portfolio.
- [ ] Ensure charts automatically adapt to the dark/light theme toggle.

## 5. Verification
- [ ] Verify Yahoo Finance API is fetching correctly.
- [ ] Verify Profit/Loss math is accurate.
- [ ] Verify Theme Toggle persists and changes styles smoothly.
