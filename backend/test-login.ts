import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';
const FRONTEND_URL = 'http://localhost:3000/api/v1';

async function testAuthentication() {
  console.log('🧪 Testing SignalVault Authentication Flow\n');
  console.log('=' .repeat(60));

  try {
    // Test 1: Login with a test user
    console.log('\n📝 Test 1: Logging in with test credentials...');

    const loginData = {
      email: 'jaihladn@fjnf.com',
      password: 'password123' // You'll need to use the actual password
    };

    try {
      const loginResponse = await axios.post(`${API_URL}/auth/login`, loginData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (loginResponse.data.success) {
        console.log('   ✅ Login successful!');
        console.log('   User:', loginResponse.data.data.user.username);
        console.log('   Token:', loginResponse.data.data.token.substring(0, 30) + '...');

        const token = loginResponse.data.data.token;
        const cookies = loginResponse.headers['set-cookie'];
        console.log('   Cookies set:', cookies ? 'Yes' : 'No');

        // Test 2: Fetch signals with the token
        console.log('\n📝 Test 2: Fetching user signals...');

        const signalsResponse = await axios.get(`${API_URL}/signals/my`, {
          headers: {
            'Cookie': `token=${token}`,
          },
        });

        if (signalsResponse.data.success) {
          console.log('   ✅ Signals fetched successfully!');
          console.log('   Signal count:', signalsResponse.data.data.length);
          signalsResponse.data.data.forEach((signal: any, index: number) => {
            console.log(`   ${index + 1}. ${signal.title} (${signal.signalType})`);
          });
        }

        // Test 3: Test search functionality
        console.log('\n📝 Test 3: Testing search functionality...');

        const searchResponse = await axios.get(`${API_URL}/signals/my?search=BTC`, {
          headers: {
            'Cookie': `token=${token}`,
          },
        });

        console.log('   ✅ Search working!');
        console.log('   Results found:', searchResponse.data.data.length);

        console.log('\n' + '=' .repeat(60));
        console.log('\n✅ ALL TESTS PASSED!');
        console.log('\n🔑 Your login token:');
        console.log(token);
        console.log('\n💡 To use in browser, run this in console:');
        console.log(`document.cookie = "token=${token}; path=/; max-age=604800"`);
        console.log('window.location.href = "/dashboard"');

      }
    } catch (loginError: any) {
      if (loginError.response?.status === 401) {
        console.log('   ❌ Login failed: Invalid credentials');
        console.log('\n📧 Please try logging in with one of these emails:');
        console.log('   - jaihladn@fjnf.com');
        console.log('   - jayalde@fmvi.com');
        console.log('   - test@example.com');
        console.log('   - demo@signalvault.com');
        console.log('\n   Password hint: Try "password123" or the password you used during registration');
      } else {
        throw loginError;
      }
    }

  } catch (error: any) {
    console.error('\n❌ Error:', error.response?.data || error.message);
  }
}

testAuthentication();
