import assert from 'assert';
import app from '../src/index.js';

process.env.NODE_ENV = 'test';
const TEST_PORT = 5099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

console.log('--- STARTING BOLSETU END-TO-END REST API TESTS ---');

const server = app.listen(TEST_PORT, '127.0.0.1', async () => {
  try {
    // 1. Test Health Endpoint
    console.log('E2E Test 1: GET /api/health');
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    assert.strictEqual(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.strictEqual(healthData.status, 'healthy');
    assert.strictEqual(healthData.service, 'BOLSETU Backend API');
    console.log('✅ Healthcheck verified:', healthData.service);

    // 2. Test Civic Intelligence Analysis Endpoint
    console.log('E2E Test 2: POST /api/analyze with Telugu Voice Transcript');
    const analyzeRes = await fetch(`${BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'మా ఊరిలో రోడ్డు పూర్తిగా పాడైంది స్కూల్ ఎదురుగా పెద్ద గుంతలు ఉన్నాయి వారం రోజులుగా',
        language: 'te'
      })
    });
    assert.strictEqual(analyzeRes.status, 200);
    const analyzeData = await analyzeRes.json();
    assert.strictEqual(analyzeData.success, true);
    assert.strictEqual(analyzeData.analysis.data.category, 'road_damage');
    assert.strictEqual(analyzeData.analysis.data.language, 'te');
    console.log('✅ Intelligence analysis verified:', analyzeData.analysis.data.categoryLabel);

    // 3. Test Create Complaint Endpoint
    console.log('E2E Test 3: POST /api/complaints');
    const createRes = await fetch(`${BASE_URL}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: 'రైతు వేదిక వద్ద ట్రాన్స్‌ఫార్మర్ స్పార్క్ అవుతోంది',
        category: 'electricity',
        categoryLabel: 'విద్యుత్ సమస్యలు (Electricity)',
        location: 'రైతు వేదిక దగ్గర, వార్డు 2',
        duration: 'నిన్నటి నుండి',
        urgency: 'high',
        citizenName: 'వెంకట్రావు',
        citizenPhone: '9848123456',
        language: 'te'
      })
    });
    assert.strictEqual(createRes.status, 201);
    const createData = await createRes.json();
    assert.strictEqual(createData.success, true);
    const createdId = createData.complaint.id;
    assert.match(createdId, /^BOL-\d{4}-\d{4}$/);
    assert.ok(createData.complaint.department, 'Department must be assigned');
    console.log('✅ Complaint created successfully with ID:', createdId);

    // 4. Test Track Complaint By ID
    console.log(`E2E Test 4: GET /api/complaints/${createdId}`);
    const trackRes = await fetch(`${BASE_URL}/api/complaints/${createdId}`);
    assert.strictEqual(trackRes.status, 200);
    const trackData = await trackRes.json();
    assert.strictEqual(trackData.complaint.id, createdId);
    assert.strictEqual(trackData.complaint.category, 'electricity');
    assert.strictEqual(trackData.complaint.status, 'Submitted');
    console.log('✅ Track by ID verified. Current status:', trackData.complaint.status);

    // 5. Test Update Complaint Status (Officer / Sachivalayam action)
    console.log(`E2E Test 5: PATCH /api/complaints/${createdId}/status`);
    const updateRes = await fetch(`${BASE_URL}/api/complaints/${createdId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'In Progress',
        note: 'లైన్‌మెన్ బృందం సంఘటన స్థలానికి చేరుకుంది (Lineman team reached site)',
        officialName: 'విద్యుత్ శాఖ సహాయ ఇంజనీర్',
        assignedEngineer: 'లైన్‌మెన్ బృందం 2'
      })
    });
    assert.strictEqual(updateRes.status, 200);
    const updateData = await updateRes.json();
    assert.strictEqual(updateData.complaint.status, 'In Progress');
    assert.strictEqual(updateData.complaint.assignedEngineer, 'లైన్‌మెన్ బృందం 2');
    console.log('✅ Status updated to:', updateData.complaint.status);

    // 6. Test Multi-channel Official Email Dispatch
    console.log(`E2E Test 6: POST /api/complaints/${createdId}/dispatch-email`);
    const emailRes = await fetch(`${BASE_URL}/api/complaints/${createdId}/dispatch-email`, {
      method: 'POST'
    });
    assert.strictEqual(emailRes.status, 200);
    const emailData = await emailRes.json();
    assert.strictEqual(emailData.success, true);
    assert.ok(emailData.mailtoUrl.startsWith('mailto:'), 'Must generate valid mailto: link');
    console.log('✅ Official Email dispatch verified. Recipient:', emailData.recipient);

    // 7. Test Analytics Endpoint
    console.log('E2E Test 7: GET /api/complaints/stats/analytics');
    const statsRes = await fetch(`${BASE_URL}/api/complaints/stats/analytics`);
    assert.strictEqual(statsRes.status, 200);
    const statsData = await statsRes.json();
    assert.ok(statsData.stats.total >= 7);
    assert.ok(statsData.stats.byStatus['In Progress'] >= 1);
    console.log('✅ Analytics verified. Total complaints in database:', statsData.stats.total);

    // 8. Test Filtered Complaints Listing
    console.log('E2E Test 8: GET /api/complaints?category=electricity');
    const filterRes = await fetch(`${BASE_URL}/api/complaints?category=electricity`);
    assert.strictEqual(filterRes.status, 200);
    const filterData = await filterRes.json();
    assert.ok(filterData.complaints.length >= 1);
    const allAreElectricity = filterData.complaints.every(c => c.category === 'electricity');
    assert.strictEqual(allAreElectricity, true);
    console.log('✅ Filtered listing verified. Matched count:', filterData.complaints.length);

    // 9. Test TTS Endpoint format validation
    console.log('E2E Test 9: GET /api/tts?lang=te&text=నమస్కారం');
    const ttsRes = await fetch(`${BASE_URL}/api/tts?lang=te&text=${encodeURIComponent('నమస్కారం')}`);
    // Status will be 200 if network is available, or 503 if offline/sandbox without crashing!
    assert.ok([200, 503].includes(ttsRes.status), `TTS endpoint responded gracefully with status ${ttsRes.status}`);
    console.log('✅ TTS proxy endpoint verified. Status:', ttsRes.status);

    console.log('🎉 ALL 9 END-TO-END REST API TESTS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ E2E Test Failure:', err);
    process.exitCode = 1;
  } finally {
    server.close(() => {
      console.log('E2E test server closed cleanly.');
      process.exit(process.exitCode || 0);
    });
  }
});
