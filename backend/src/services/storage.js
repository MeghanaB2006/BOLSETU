import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedComplaints } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'complaints.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const DEPARTMENTS = {
  water_supply: {
    code: 'RWS',
    name: 'గ్రామీణ నీటి సరఫరా విభాగం (Rural Water Supply - RWS)',
    helpline: '1800-425-1899'
  },
  electricity: {
    code: 'DISCOM',
    name: 'డిస్కమ్ విద్యుత్ పంపిణీ సంస్థ (APEPDCL / TSSPDCL)',
    helpline: '1912'
  },
  road_damage: {
    code: 'R_AND_B',
    name: 'రోడ్లు భవనాల శాఖ (Roads & Buildings Dept - R&B)',
    helpline: '040-23450000'
  },
  waste_management: {
    code: 'SANITATION',
    name: 'గ్రామ పంచాయతీ పారిశుధ్య విభాగం (Panchayat Sanitation)',
    helpline: '1100'
  },
  drainage_sanitation: {
    code: 'DRAINAGE',
    name: 'మురుగునీరు & డ్రైనేజీ నిర్వహణ విభాగం (Drainage Cell)',
    helpline: '1100'
  },
  street_lighting: {
    code: 'LIGHTING',
    name: 'వీధి దీపాల నిర్వహణ విభాగం (Street Light Cell)',
    helpline: '1100'
  },
  general: {
    code: 'CIVIC',
    name: 'గ్రామ సచివాలయం / ప్రజా ఫిర్యాదుల విభాగం (Gram Sachivalayam)',
    helpline: '1902'
  }
};

/**
 * Determine priority tag based on sector and duration
 */
export function calculatePriority(category, duration, urgency) {
  const durLower = (duration || '').toLowerCase();
  const hasMultipleDays = /(\d+|రెండు|మూడు|నాలుగు|వారం|हफ्ते|days?|week)/i.test(durLower);

  if ((category === 'electricity' || category === 'water_supply') && hasMultipleDays) {
    return 'Critical / High Priority';
  }
  if (urgency === 'high') {
    return 'Critical / High Priority';
  }
  if (urgency === 'low') {
    return 'Routine';
  }
  return 'Medium';
}

/**
 * Read complaints from disk or seed with initial realistic complaints
 */
export function readComplaints() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeComplaints(seedComplaints);
      return seedComplaints;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    if (!raw.trim()) {
      writeComplaints(seedComplaints);
      return seedComplaints;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      writeComplaints(seedComplaints);
      return seedComplaints;
    }
    return parsed;
  } catch (err) {
    console.error('Error reading complaints storage, fallback to seed:', err);
    return [...seedComplaints];
  }
}

/**
 * Safely and atomically write complaints to disk
 */
export function writeComplaints(complaints) {
  try {
    const tempFile = `${DATA_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(complaints, null, 2), 'utf-8');
    fs.renameSync(tempFile, DATA_FILE);
    return true;
  } catch (err) {
    console.error('Failed to atomically write complaints:', err);
    fs.writeFileSync(DATA_FILE, JSON.stringify(complaints, null, 2), 'utf-8');
    return true;
  }
}

/**
 * Generate unique human-readable tracking ID: BOL-2026-XXXX
 */
export function generateTrackingId(existingComplaints = []) {
  const year = new Date().getFullYear();
  let candidate;
  let attempts = 0;
  do {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    candidate = `BOL-${year}-${randomNum}`;
    attempts++;
  } while (existingComplaints.some(c => c.id === candidate) && attempts < 50);

  return candidate;
}

/**
 * Query complaints with filtering, search, and pagination
 */
export function getComplaints({ category, status, department, priority, search, language, limit = 50, offset = 0 } = {}) {
  let list = readComplaints();

  if (category && category !== 'all') {
    list = list.filter(c => c.category === category);
  }
  if (status && status !== 'all') {
    list = list.filter(c => c.status && c.status.toLowerCase() === status.toLowerCase());
  }
  if (department && department !== 'all') {
    list = list.filter(c => c.departmentCode === department || (c.department && c.department.includes(department)));
  }
  if (priority && priority !== 'all') {
    list = list.filter(c => c.priority && c.priority.toLowerCase().includes(priority.toLowerCase()));
  }
  if (language && language !== 'all') {
    list = list.filter(c => c.language === language);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(c =>
      (c.id && c.id.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.location && c.location.toLowerCase().includes(q)) ||
      (c.citizenName && c.citizenName.toLowerCase().includes(q)) ||
      (c.citizenPhone && c.citizenPhone.includes(q))
    );
  }

  // Sort newest first
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = list.length;
  const paginated = list.slice(offset, offset + limit);

  return {
    total,
    limit,
    offset,
    complaints: paginated
  };
}

/**
 * Get single complaint by tracking ID
 */
export function getComplaintById(id) {
  if (!id) return null;
  const list = readComplaints();
  const cleanId = id.trim().toUpperCase();
  return list.find(c => c.id.toUpperCase() === cleanId) || null;
}

/**
 * Create and persist a new complaint
 */
export function createComplaint(complaintData) {
  const list = readComplaints();
  const newId = complaintData.id || generateTrackingId(list);

  const cleanCategory = (complaintData.category || 'water_supply').replace(/^categories\./, '');
  const deptInfo = DEPARTMENTS[cleanCategory] || DEPARTMENTS.general;

  // Language-aware honest default if citizen did not state location/duration
  const defaultLoc = complaintData.language === 'hi' 
    ? 'स्थान का उल्लेख नहीं'
    : complaintData.language === 'en'
    ? 'Not specified'
    : 'పేర్కొనలేదు';

  const defaultDur = complaintData.language === 'hi'
    ? 'समय का उल्लेख नहीं'
    : complaintData.language === 'en'
    ? 'Not specified'
    : 'పేర్కొనలేదు';

  const defaultCitizen = complaintData.language === 'hi'
    ? 'नागरिक'
    : complaintData.language === 'en'
    ? 'Citizen'
    : 'పౌరుడు';

  const defaultNote = complaintData.language === 'hi'
    ? 'वॉयस इनपुट द्वारा दर्ज किया गया'
    : complaintData.language === 'en'
    ? 'Logged via voice input'
    : 'వాయిస్ ద్వారా నమోదు చేయబడింది';

  const defaultVerified = complaintData.language === 'hi'
    ? 'समीक्षाधीन'
    : complaintData.language === 'en'
    ? 'Pending verification'
    : 'పరిశీలనలో ఉంది';

  const defaultAssigned = complaintData.language === 'hi'
    ? 'आवंटित नहीं'
    : complaintData.language === 'en'
    ? 'Not yet assigned'
    : 'ఇంకా కేటాయించలేదు';

  const finalLocation = complaintData.location && complaintData.location.trim() 
    ? complaintData.location.trim() 
    : defaultLoc;

  const finalDuration = complaintData.duration && complaintData.duration.trim() 
    ? complaintData.duration.trim() 
    : defaultDur;

  const priority = calculatePriority(cleanCategory, finalDuration, complaintData.urgency || 'medium');

  const newRecord = {
    id: newId,
    createdAt: new Date().toISOString(),
    language: complaintData.language || 'te',
    category: cleanCategory,
    categoryLabel: (complaintData.categoryLabel || cleanCategory).replace(/^categories\./, ''),
    department: deptInfo.name,
    departmentCode: deptInfo.code,
    departmentHelpline: deptInfo.helpline,
    priority: priority,
    description: complaintData.description || '',
    rawTranscript: complaintData.rawTranscript || complaintData.description || '',
    location: finalLocation,
    duration: finalDuration,
    urgency: complaintData.urgency || 'medium',
    citizenName: complaintData.citizenName || defaultCitizen,
    citizenPhone: complaintData.citizenPhone || '',
    status: 'Submitted',
    statusHistory: [
      {
        status: 'Submitted',
        timestamp: new Date().toISOString(),
        note: complaintData.submissionNote || defaultNote
      }
    ],
    verifiedByOfficial: defaultVerified,
    assignedEngineer: defaultAssigned,
    isOfflineDraft: false
  };

  list.unshift(newRecord);
  writeComplaints(list);
  return newRecord;
}

/**
 * Optional External SMS dispatch hook (Twilio / Fast2SMS)
 * Operates gracefully with zero API keys.
 */
export async function dispatchOptionalSms(phone, complaintId, newStatus) {
  const cleanPhone = (phone || '').replace(/\D/g, '');
  if (cleanPhone.length < 10) return;

  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
  const fast2SmsKey = process.env.FAST2SMS_API_KEY;

  const message = `BOLSETU Alert: Your complaint #${complaintId} status has been updated to '${newStatus}'. Track: http://localhost:3000?track=${complaintId}`;

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
      const toNumber = cleanPhone.startsWith('91') ? `+${cleanPhone}` : `+91${cleanPhone.slice(-10)}`;
      const params = new URLSearchParams({
        From: twilioFrom,
        To: toNumber,
        Body: message
      });
      await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });
      console.log(`[SMS] Twilio alert successfully dispatched to ${toNumber}`);
    } catch (err) {
      console.warn('[SMS] Twilio dispatch error (ignoring to prevent failure):', err.message);
    }
  } else if (fast2SmsKey) {
    try {
      const target10 = cleanPhone.slice(-10);
      await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'authorization': fast2SmsKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: 'q',
          message: message,
          numbers: target10
        })
      });
      console.log(`[SMS] Fast2SMS alert successfully dispatched to ${target10}`);
    } catch (err) {
      console.warn('[SMS] Fast2SMS dispatch error (ignoring to prevent failure):', err.message);
    }
  }
}

/**
 * Update complaint status (Officer action)
 */
export function updateComplaintStatus(id, newStatus, note, officialName = 'Ward Officer', assignedEngineer = null) {
  const list = readComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = list.findIndex(c => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    return null;
  }

  const complaint = list[index];
  complaint.status = newStatus;
  complaint.verifiedByOfficial = officialName;
  if (assignedEngineer) {
    complaint.assignedEngineer = assignedEngineer;
  }

  if (!complaint.statusHistory) {
    complaint.statusHistory = [];
  }

  complaint.statusHistory.push({
    status: newStatus,
    timestamp: new Date().toISOString(),
    note: note || `Status updated to ${newStatus} by ${officialName}`
  });

  // If a citizen mobile number was provided, log notification entry in the ticket's status timeline
  const cleanPhone = (complaint.citizenPhone || '').replace(/\D/g, '');
  if (cleanPhone.length >= 4) {
    const last4 = cleanPhone.slice(-4);
    complaint.statusHistory.push({
      status: newStatus,
      timestamp: new Date().toISOString(),
      note: `WhatsApp / SMS status update logged for +91-XXXXXX${last4}`
    });

    // Invoke optional external SMS hook asynchronously if keys exist
    dispatchOptionalSms(cleanPhone, complaint.id, newStatus).catch(() => {});
  }

  list[index] = complaint;
  writeComplaints(list);
  return complaint;
}

/**
 * Log official email dispatch receipt
 */
export function logEmailDispatch(id, recipientEmail, subject) {
  const list = readComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = list.findIndex(c => c.id.toUpperCase() === cleanId);

  if (index === -1) return null;

  const complaint = list[index];
  if (!complaint.statusHistory) complaint.statusHistory = [];

  complaint.statusHistory.push({
    status: complaint.status,
    timestamp: new Date().toISOString(),
    note: `అధికారిక గ్రీవెన్స్ ఈమెయిల్ పంపబడింది (Official email dispatched to ${recipientEmail})`
  });

  complaint.emailDispatched = true;
  complaint.lastDispatchedAt = new Date().toISOString();

  list[index] = complaint;
  writeComplaints(list);
  return complaint;
}

/**
 * Aggregate real-time analytics
 */
export function getAnalytics() {
  const list = readComplaints();

  const total = list.length;
  const byCategory = {};
  const byStatus = {
    'Submitted': 0,
    'Under Review': 0,
    'In Progress': 0,
    'Resolved': 0
  };
  const byLanguage = { te: 0, hi: 0, en: 0 };
  const byUrgency = { high: 0, medium: 0, low: 0 };
  const byPriority = { 'Critical / High Priority': 0, 'Medium': 0, 'Routine': 0 };

  list.forEach(c => {
    const cat = c.category || 'other';
    byCategory[cat] = (byCategory[cat] || 0) + 1;

    if (byStatus[c.status] !== undefined) {
      byStatus[c.status]++;
    } else {
      byStatus[c.status] = 1;
    }

    const lang = c.language || 'te';
    byLanguage[lang] = (byLanguage[lang] || 0) + 1;

    const urg = c.urgency || 'medium';
    byUrgency[urg] = (byUrgency[urg] || 0) + 1;

    const pri = c.priority || 'Medium';
    byPriority[pri] = (byPriority[pri] || 0) + 1;
  });

  return {
    total,
    byCategory,
    byStatus,
    byLanguage,
    byUrgency,
    byPriority,
    recentCount: Math.min(5, list.length),
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Reset data to seed (useful for demonstration/testing)
 */
export function resetData() {
  writeComplaints(seedComplaints);
  return seedComplaints;
}
