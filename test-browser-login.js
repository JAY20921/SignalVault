// Quick test to login and get a valid token
const testLogin = async () => {
  const response = await fetch('http://localhost:5000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      email: 'jaihladn@fjnf.com',
      password: 'password123' // Replace with actual password
    })
  });

  const data = await response.json();
  console.log('Login response:', data);

  if (data.success) {
    console.log('✅ Login successful!');
    console.log('Token:', data.data.token);

    // Test stats endpoint
    const statsResponse = await fetch('http://localhost:5000/api/v1/signals/stats', {
      headers: { 'Cookie': `token=${data.data.token}` }
    });
    const statsData = await statsResponse.json();
    console.log('Stats:', statsData);
  } else {
    console.log('❌ Login failed:', data.message);
  }
};

testLogin();
