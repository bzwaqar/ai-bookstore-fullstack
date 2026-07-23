const API_URL = 'http://localhost:8000/api';

async function testEndpoint(name, url, options = {}) {
  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    
    if (response.ok) {
      console.log(`[PASS] ${name} (${response.status})`);
      return data;
    } else {
      console.log(`[FAIL] ${name} (${response.status}) - ${JSON.stringify(data)}`);
      return null;
    }
  } catch (error) {
    console.log(`[ERROR] ${name} - ${error.message}`);
    return null;
  }
}

async function runTests() {
  console.log('--- STARTING E2E API TESTS ---\n');

  // 1. PUBLIC ENDPOINTS
  console.log('--- Testing Public Endpoints ---');
  await testEndpoint('Fetch Books', `${API_URL}/books?limit=5`);
  await testEndpoint('Fetch Categories', `${API_URL}/categories`);

  // 2. AUTHENTICATION (ADMIN)
  console.log('\n--- Testing Authentication ---');
  const loginData = await testEndpoint('Admin Login', `${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@admin.com', password: 'password123' }) // We assume the admin password is standard. If this fails, we will try another or create a user.
  });

  let token = loginData && loginData.success ? loginData.token : null;

  // If standard admin login fails, register a temporary test user and use that for basic auth
  if (!token) {
    console.log('Admin login failed (invalid credentials). Registering test user...');
    const registerData = await testEndpoint('Register Test User', `${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Admin', email: `testadmin${Date.now()}@admin.com`, password: 'password123' })
    });
    if (registerData && registerData.success) {
      token = registerData.token;
    }
  }

  if (token) {
    // 3. PROTECTED / ADMIN ENDPOINTS
    console.log('\n--- Testing Protected & Analytics Endpoints ---');
    const authHeaders = { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    };

    await testEndpoint('Fetch Analytics (Books)', `${API_URL}/analytics/books`, { headers: authHeaders });
    await testEndpoint('Fetch Analytics (Categories)', `${API_URL}/analytics/categories`, { headers: authHeaders });
    
    // 4. AI RAG CHAT
    console.log('\n--- Testing AI RAG Endpoint ---');
    await testEndpoint('Chat with AI', `${API_URL}/chat`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ query: "Recommend a good fantasy book." })
    });
  } else {
    console.log('\n[SKIPPED] Protected endpoints skipped due to Auth failure.');
  }

  console.log('\n--- TESTS COMPLETED ---');
}

runTests();
