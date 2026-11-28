async function testAuth() {
  const BASE_URL = 'http://localhost:5000/api';

  const testCredentials = [
    { email: 'admin@premvati.com', password: 'Admin@123', expectedRole: 'SUPER_ADMIN' },
    { email: 'cashier.sg@premvati.com', password: 'Cashier@123', expectedRole: 'CASHIER' },
    { email: 'chef.sg@premvati.com', password: 'Chef@123', expectedRole: 'CHEF' },
    { email: 'cashier@premvati.com', password: 'Cashier@123', expectedRole: 'CASHIER' },
    { email: 'chef@premvati.com', password: 'Chef@123', expectedRole: 'CHEF' },
    { email: 'admin', password: 'Admin@123', expectedRole: 'SUPER_ADMIN' },
    { email: 'cashier', password: 'Cashier@123', expectedRole: 'CASHIER' },
    { email: 'chef', password: 'Chef@123', expectedRole: 'CHEF' },
  ];

  console.log('Testing Staff Login Credentials via fetch...');
  let allPassed = true;

  for (const cred of testCredentials) {
    try {
      const res = await fetch(`${BASE_URL}/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cred.email, password: cred.password })
      });

      const data = await res.json();

      if (res.ok && data.token && data.user && data.user.role === cred.expectedRole) {
        console.log(`✅ Login Success: '${cred.email}' -> Role: ${data.user.role}, Name: ${data.user.name}`);
      } else {
        console.error(`❌ Unexpected response for '${cred.email}':`, data);
        allPassed = false;
      }
    } catch (err) {
      console.error(`❌ Login FAILED for '${cred.email}':`, err.message);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n🎉 ALL STAFF LOGIN VARIANTS AND ALIASES PASSED WITH FLYING COLORS!');
    process.exit(0);
  } else {
    console.error('\n❌ Some login tests failed!');
    process.exit(1);
  }
}

testAuth();
