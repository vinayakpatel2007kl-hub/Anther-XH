async function testEndpoints() {
  console.log('--- Verifying HTTP Endpoints on http://localhost:3000 ---');

  // 1. Test Login Page contains Admin account
  try {
    const loginRes = await fetch('http://localhost:3000/login');
    const loginHtml = await loginRes.text();
    const hasAdmin = loginHtml.includes('admin@antherxh.demo') && loginHtml.includes('Tier 4 Administrator');
    console.log('1. /login page has admin@antherxh.demo:', hasAdmin ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('Login check failed:', err.message);
  }

  // 2. Test Repository Page has floating widget markup
  try {
    const repoRes = await fetch('http://localhost:3000/repository');
    const repoHtml = await repoRes.text();
    const hasLauncher = repoHtml.includes('Ask AntherXH AI');
    console.log('2. /repository page has Floating Widget launcher:', hasLauncher ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('Repository page check failed:', err.message);
  }

  // 3. Test Full Page /ask-antherxh
  try {
    const askRes = await fetch('http://localhost:3000/ask-antherxh');
    const askHtml = await askRes.text();
    const hasFullPage = askHtml.includes('Ask AntherXH Polar Intelligence') && askHtml.includes('Suggested Polar Inquiries');
    console.log('3. /ask-antherxh full page rendered:', hasFullPage ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('Ask page check failed:', err.message);
  }

  // 4. Test /api/chat with non-streaming
  let createdMessageId = null;
  let createdSessionId = null;
  try {
    const chatRes = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'What sensors are on the IndARC mooring?',
        stream: false,
        guestToken: 'test-guest-token-123',
        mode: 'TECHNICAL_RIGOR',
      }),
    });
    const chatData = await chatRes.json();
    console.log('4. /api/chat (non-streaming) status:', chatRes.status);
    console.log('   Model:', chatData.model);
    console.log('   Answer excerpt:', chatData.answer?.slice(0, 120));
    console.log('   Citations count:', chatData.citations?.length);
    createdMessageId = chatData.messageId;
    createdSessionId = chatData.sessionId;
  } catch (err) {
    console.error('Chat endpoint failed:', err.message);
  }

  // 5. Test /api/chat/feedback
  if (createdMessageId) {
    try {
      const fbRes = await fetch('http://localhost:3000/api/chat/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId: createdMessageId,
          feedback: 'UP',
        }),
      });
      const fbData = await fbRes.json();
      console.log('5. /api/chat/feedback status:', fbRes.status, 'feedback recorded:', fbData.feedback);
    } catch (err) {
      console.error('Feedback endpoint failed:', err.message);
    }
  }

  // 6. Test /api/chat/sessions
  try {
    const sessRes = await fetch('http://localhost:3000/api/chat/sessions?guestToken=test-guest-token-123');
    const sessData = await sessRes.json();
    console.log('6. /api/chat/sessions count for guest:', sessData.sessions?.length);
  } catch (err) {
    console.error('Sessions endpoint failed:', err.message);
  }

  console.log('\n--- Endpoint Verification Finished ---');
}

testEndpoints();
