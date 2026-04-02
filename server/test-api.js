async function test() {
  try {
    console.log('Logging in...');
    const response = await fetch('http://127.0.0.1:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'subagent@example.com', password: 'password123' })
    });
    
    if (!response.ok) {
        console.log('Login failed:', await response.text());
        return;
    }
    
    const loginData = await response.json();
    const token = loginData.token;
    console.log('Got token, fetching quotes...');
    
    const quotesRes = await fetch('http://127.0.0.1:5000/api/portfolio/quotes?symbols=RELIANCE.NS', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const quotesData = await quotesRes.json();
    console.log('Quotes API Status:', quotesRes.status);
    console.log('Success! Result:', quotesData);
  } catch (err) {
    console.log('Network Error:', err.message);
  }
}

test();
