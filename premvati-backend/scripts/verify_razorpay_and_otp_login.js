const BASE_URL = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers: headers, body: options.body ? JSON.stringify(options.body) : undefined });
  let body;
  try {
    body = await res.json();
  } catch (_) {
    body = null;
  }
  return { status: res.status, body };
}

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✅ PASS: ${message}`);
}

async function testRazorpayAndAuth() {
  console.log('\n======================================================');
  console.log('🧪 VERIFYING RAZORPAY INTEGRATION & OTP-ENFORCED AUTH');
  console.log('======================================================\n');

  // 1. Razorpay Order Creation
  console.log('--- 1. Razorpay Pre-Order Initialization ---');
  const rzCreateRes = await request('/payments/razorpay/create-order', {
    method: 'POST',
    body: {
      amount: 140,
      customerName: 'Sanjay Swaminarayan',
      customerPhone: '9876543210'
    }
  });
  assert((rzCreateRes.status === 200 || rzCreateRes.status === 201) && (rzCreateRes.body.orderId || rzCreateRes.body.razorpayOrderId), 'Razorpay order created with valid orderId');
  const rzOrderId = rzCreateRes.body.orderId || rzCreateRes.body.razorpayOrderId;
  console.log(`  Generated Razorpay Order ID: ${rzOrderId}`);

  // 2. Razorpay Verification
  console.log('\n--- 2. Razorpay Payment Verification ---');
  const rzVerifyRes = await request('/payments/razorpay/verify', {
    method: 'POST',
    body: {
      razorpayOrderId: rzOrderId,
      razorpayPaymentId: `pay_${Date.now()}`,
      razorpaySignature: 'test_sig_verified_hash'
    }
  });
  assert(rzVerifyRes.status === 200 && rzVerifyRes.body.verified === true, 'Razorpay pre-order payment verification succeeded');

  // 3. Customer Registration with 6-Digit OTP Requirement
  console.log('\n--- 3. Registration Flow with Mandatory 6-Digit OTP ---');
  const testEmail = `sattvic_customer_${Date.now()}@example.com`;
  const testPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  const testPassword = 'Password@123';

  const regStep1 = await request('/auth/customer-register', {
    method: 'POST',
    body: {
      name: 'Sattvic Customer',
      email: testEmail,
      phone: testPhone,
      password: testPassword
    }
  });
  assert(regStep1.status === 201 && regStep1.body.requiresOtp === true, 'Registration step 1 mandates 6-digit email OTP verification');
  const sentOtp = regStep1.body.devDemoOtp;
  console.log(`  OTP Dispatched to Email: ${sentOtp}`);

  // 4. Attempt to Login BEFORE Verification - MUST BE BLOCKED
  console.log('\n--- 4. Unverified Account Login Block ---');
  const prematureLogin = await request('/auth/customer-login', {
    method: 'POST',
    body: {
      identifier: testEmail,
      password: testPassword
    }
  });
  console.log('  prematureLogin response:', prematureLogin.status, prematureLogin.body);
  assert(prematureLogin.status === 403, 'Unverified customer login correctly rejected with HTTP 403');
  assert(prematureLogin.body.message.includes('not verified'), 'Error message clearly instructs customer to verify email OTP');

  // 5. Submit 6-Digit OTP to Complete Verification
  console.log('\n--- 5. 6-Digit OTP Verification ---');
  const verifyRes = await request('/auth/customer-register', {
    method: 'POST',
    body: {
      name: 'Sattvic Customer',
      email: testEmail,
      phone: testPhone,
      password: testPassword,
      otp: sentOtp
    }
  });
  assert(verifyRes.status === 201 && verifyRes.body.verified === true, '6-digit OTP verification completes registration');
  assert(verifyRes.body.token, 'JWT session token granted upon successful OTP verification');

  // 6. Login AFTER Verification - MUST SUCCEED
  console.log('\n--- 6. Login After Verification ---');
  const postVerifyLogin = await request('/auth/customer-login', {
    method: 'POST',
    body: {
      identifier: testEmail,
      password: testPassword
    }
  });
  assert(postVerifyLogin.status === 200 && postVerifyLogin.body.token, 'Verified customer logs in successfully');

  // 7. Google OAuth2 Sign-In
  console.log('\n--- 7. Google OAuth2 Authentication ---');
  const googleRes = await request('/auth/google-login', {
    method: 'POST',
    body: {
      email: `google_user_${Date.now()}@gmail.com`,
      name: 'Google Premvati Guest',
      googleId: `g_${Date.now()}`
    }
  });
  assert(googleRes.status === 200 && googleRes.body.token, 'Google OAuth2 customer login succeeded');

  console.log('\n======================================================');
  console.log('🎉 ALL RAZORPAY & OTP-ENFORCED AUTH TESTS PASSED 100%!');
  console.log('======================================================\n');
}

testRazorpayAndAuth().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
