import assert from 'assert';
import { analyzeCivicInput, CATEGORIES } from '../src/services/intelligence.js';
import {
  readComplaints,
  createComplaint,
  getComplaintById,
  updateComplaintStatus,
  getAnalytics,
  generateTrackingId
} from '../src/services/storage.js';

console.log('--- RUNNING BOLSETU BACKEND & INTELLIGENCE UNIT TESTS ---');

async function runTests() {
  // Test 1: Category definition integrity
  console.log('Test 1: Categories integrity');
  assert.strictEqual(Object.keys(CATEGORIES).length, 6, 'Must have 6 core civic categories');
  assert.ok(CATEGORIES.water_supply, 'water_supply must exist');
  assert.ok(CATEGORIES.road_damage, 'road_damage must exist');
  assert.ok(CATEGORIES.waste_management, 'waste_management must exist');
  assert.ok(CATEGORIES.electricity, 'electricity must exist');
  assert.ok(CATEGORIES.drainage_sanitation, 'drainage_sanitation must exist');
  assert.ok(CATEGORIES.street_lighting, 'street_lighting must exist');
  console.log('✅ Test 1 Passed: All 6 civic categories verified.');

  // Test 2: Telugu Voice Complaint Analysis
  console.log('Test 2: Telugu Voice Input Analysis');
  const teluguInput = "మా వీధిలో బోరు పంపు పని చేయడం లేదు రామాలయం దగ్గర 3 రోజులుగా నీటి సమస్య ఉంది";
  const teluguResult = await analyzeCivicInput(teluguInput);
  assert.strictEqual(teluguResult.success, true);
  assert.strictEqual(teluguResult.data.language, 'te');
  assert.strictEqual(teluguResult.data.category, 'water_supply');
  assert.ok(teluguResult.data.duration, 'Should extract duration');
  assert.ok(teluguResult.confirmationScript, 'Should generate Telugu spoken confirmation');
  console.log('Extracted Telugu Category:', teluguResult.data.categoryLabel);
  console.log('Extracted Telugu Duration:', teluguResult.data.duration);
  console.log('✅ Test 2 Passed: Telugu voice input correctly classified & structured.');

  // Test 3: Hindi Voice Input Analysis
  console.log('Test 3: Hindi Voice Input Analysis');
  const hindiInput = "सड़क पर बड़े गड्ढे हो गए हैं मेन बाजार वाली गली में दो दिन से दुर्घटना हो रही है";
  const hindiResult = await analyzeCivicInput(hindiInput);
  assert.strictEqual(hindiResult.success, true);
  assert.strictEqual(hindiResult.data.language, 'hi');
  assert.strictEqual(hindiResult.data.category, 'road_damage');
  assert.ok(hindiResult.data.duration, 'Should extract duration in Hindi');
  console.log('Extracted Hindi Category:', hindiResult.data.categoryLabel);
  console.log('✅ Test 3 Passed: Hindi input correctly classified.');

  // Test 4: Follow-up question generation when details are missing
  console.log('Test 4: Follow-up question on incomplete complaint');
  const incompleteInput = "కరెంట్ పోయింది"; // Electricity outage, but no location and no duration
  const incompleteResult = await analyzeCivicInput(incompleteInput);
  assert.strictEqual(incompleteResult.data.category, 'electricity');
  assert.ok(incompleteResult.followUps.length > 0, 'Must generate follow-ups when info is missing');
  const hasLocationFollowUp = incompleteResult.followUps.some(f => f.field === 'location');
  assert.ok(hasLocationFollowUp, 'Must ask follow-up for missing location');
  console.log('Generated follow-up count:', incompleteResult.followUps.length);
  console.log('Spoken follow-up:', incompleteResult.followUps[0].spokenPrompt);
  console.log('✅ Test 4 Passed: Follow-up question generated without inventing details.');

  // Test 5: Storage service and tracking ID format
  console.log('Test 5: Storage CRUD and Tracking ID');
  const all = readComplaints();
  assert.ok(Array.isArray(all) && all.length > 0, 'Storage must load seed complaints');

  const testId = generateTrackingId(all);
  assert.match(testId, /^BOL-\d{4}-\d{4}$/, 'ID must match BOL-YYYY-XXXX format');

  const newComplaint = createComplaint({
    id: testId,
    description: 'టెస్ట్ డ్రైనేజీ లీకేజ్ టెస్టింగ్ కొరకు',
    category: 'drainage_sanitation',
    location: 'వార్డు 5, గాంధీ బొమ్మ సెంటర్',
    duration: '2 రోజులుగా',
    urgency: 'high',
    citizenName: 'శ్రీనివాస్',
    citizenPhone: '9848123456',
    language: 'te'
  });
  assert.strictEqual(newComplaint.id, testId);
  assert.strictEqual(newComplaint.status, 'Submitted');
  assert.ok(newComplaint.department, 'Must assign department');
  assert.ok(newComplaint.priority, 'Must calculate priority');

  const fetched = getComplaintById(testId);
  assert.ok(fetched, 'Must retrieve created complaint by ID');
  assert.strictEqual(fetched.citizenName, 'శ్రీనివాస్');

  const updated = updateComplaintStatus(testId, 'Under Review', 'పరిశీలన ప్రారంభించబడింది');
  assert.strictEqual(updated.status, 'Under Review');
  assert.ok(updated.statusHistory.length >= 2);
  assert.ok(
    updated.statusHistory.some(h => h.note.includes('WhatsApp / SMS status update logged for +91-XXXXXX3456')),
    'Must log WhatsApp/SMS status update entry when citizen phone is provided'
  );
  console.log('✅ Test 5 Passed: Storage CRUD, department assignment, and WhatsApp/SMS timeline logging functioning.');

  // Test 6: Analytics Aggregation
  console.log('Test 6: Analytics Aggregation');
  const analytics = getAnalytics();
  assert.ok(analytics.total >= 6, 'Total complaints count correct');
  assert.ok(analytics.byCategory.water_supply >= 1);
  assert.ok(analytics.byStatus['Submitted'] !== undefined);
  console.log('Analytics Total Complaints:', analytics.total);
  console.log('Analytics Categories breakdown:', analytics.byCategory);
  console.log('✅ Test 6 Passed: Analytics aggregation verified.');

  console.log('🎉 ALL BACKEND TESTS PASSED SUCCESSFULLY!');
}

runTests().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
