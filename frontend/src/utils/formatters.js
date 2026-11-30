/**
 * BOLSETU Localization & Receipt Formatters
 * Ensures 100% strict language isolation across English, Hindi, and Telugu.
 */

/**
 * Strips raw "categories." or "departments." prefixes from any stored string.
 */
export function stripPrefix(str) {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/^(departments\.|categories\.)+/gi, '').trim();
}

export function formatDepartment(dept, category, t) {
  const cleanDeptStr = stripPrefix(dept);
  const cleanCatKey = stripPrefix(category) || 'water_supply';

  if (cleanDeptStr) {
    const dUpper = cleanDeptStr.toUpperCase();
    if (dUpper === 'RWS' || dUpper.includes('RWS') || cleanDeptStr.includes('నీటి') || cleanDeptStr.includes('जल') || cleanDeptStr.includes('Water')) {
      return t('departments.RWS');
    }
    if (dUpper === 'DISCOM' || dUpper.includes('DISCOM') || cleanDeptStr.includes('విద్యుత్') || cleanDeptStr.includes('बिजली') || cleanDeptStr.includes('Electricity')) {
      return t('departments.DISCOM');
    }
    if (dUpper === 'R_AND_B' || dUpper.includes('R&B') || cleanDeptStr.includes('రోడ్లు') || cleanDeptStr.includes('सड़क') || cleanDeptStr.includes('Road')) {
      return t('departments.R_AND_B');
    }
    if (dUpper === 'SANITATION' || cleanDeptStr.includes('పారిశుధ్య') || cleanDeptStr.includes('कचरा') || cleanDeptStr.includes('Sanitation') || cleanDeptStr.includes('Waste')) {
      return t('departments.SANITATION');
    }
    if (dUpper === 'DRAINAGE' || cleanDeptStr.includes('డ్రైనేజీ') || cleanDeptStr.includes('नाली') || cleanDeptStr.includes('Drainage') || cleanDeptStr.includes('Sewer')) {
      return t('departments.DRAINAGE');
    }
    if (dUpper === 'LIGHTING' || cleanDeptStr.includes('దీపాల') || cleanDeptStr.includes('लाइट') || cleanDeptStr.includes('Light')) {
      return t('departments.LIGHTING');
    }
    if (dUpper === 'CIVIC' || cleanDeptStr.includes('సచివాలయం') || cleanDeptStr.includes('सचिवालय') || cleanDeptStr.includes('Sachivalayam')) {
      return t('departments.CIVIC');
    }

    const localizedDirect = t(`departments.${cleanDeptStr}`);
    if (localizedDirect && !localizedDirect.startsWith('departments.')) {
      return localizedDirect;
    }
  }

  return t(`departments.${cleanCatKey}`) || t('departments.general');
}

export function formatCategory(category, categoryLabel, t) {
  const cleanKey = stripPrefix(category) || stripPrefix(categoryLabel) || 'water_supply';
  const localized = t(`categories.${cleanKey}`);
  if (localized && !localized.startsWith('categories.')) {
    return localized;
  }
  if (categoryLabel) {
    const cleanLabel = stripPrefix(categoryLabel);
    if (!cleanLabel.startsWith('categories.') && !cleanLabel.startsWith('departments.')) {
      return cleanLabel;
    }
  }
  return cleanKey.replace(/_/g, ' ');
}

export function formatPriority(priority, t) {
  if (!priority) return t('priorities.Medium');
  const pLower = priority.toLowerCase();
  if (pLower.includes('critical') || pLower.includes('high')) return t('priorities.Critical');
  if (pLower.includes('routine') || pLower.includes('low')) return t('priorities.Routine');
  return t('priorities.Medium');
}

export function formatField(val, t) {
  if (!val || typeof val !== 'string' || !val.trim()) {
    return t('notSpecified');
  }
  const clean = stripPrefix(val.trim());
  if (
    clean.includes('Not specified') ||
    clean.includes('పేర్కొనలేదు') ||
    clean.includes('उल्लेख नहीं')
  ) {
    return t('notSpecified');
  }
  return clean;
}

export function formatCitizenName(name, t) {
  if (!name || typeof name !== 'string' || !name.trim()) {
    return t('citizenNameDefault');
  }
  const n = stripPrefix(name.trim());
  if (n.includes('Citizen') || n.includes('పౌరుడు') || n.includes('नागरिक')) {
    return t('citizenNameDefault');
  }
  return n;
}

export function formatEngineer(engineer, t) {
  if (!engineer || typeof engineer !== 'string' || !engineer.trim()) {
    return t('pendingVerification');
  }
  const e = stripPrefix(engineer.trim());
  if (e.includes('Pending') || e.includes('పరిశీలనలో') || e.includes('समीक्षा')) {
    return t('pendingVerification');
  }
  if (e.includes('Not yet assigned') || e.includes('కేటాయించబడలేదు') || e.includes('आवंटित नहीं')) {
    return t('notAssigned');
  }
  return e;
}

/**
 * Builds the official text receipt used for WhatsApp and Clipboard
 */
export function buildOfficialReceiptText(complaint, t, lang) {
  if (!complaint) return '';

  const id = complaint.id;
  const category = formatCategory(complaint.category, complaint.categoryLabel, t);
  const department = formatDepartment(complaint.department, complaint.category, t);
  const location = formatField(complaint.location, t);
  const duration = formatField(complaint.duration, t);
  const priority = formatPriority(complaint.priority, t);
  const status = t(`statuses.${complaint.status}`) || complaint.status;
  const description = complaint.description || complaint.rawTranscript || '';
  const dateStr = new Date(complaint.createdAt || Date.now()).toLocaleString();
  const trackUrl = `${window.location.origin}?track=${id}`;

  if (lang === 'hi') {
    return `🏛️ *बोल सेतु - आधिकारिक नागरिक शिकायत पावती*
📌 *शिकायत संख्या (Ticket ID):* ${id}
⚠️ *समस्या श्रेणी (Category):* ${category}
🏢 *संबंधित विभाग (Department):* ${department}
🚨 *गंभीरता (Priority):* ${priority}
📍 *स्थान (Location):* ${location}
⏳ *अवधि (Duration):* ${duration}
📊 *वर्तमान स्थिति (Status):* ${status}
📝 *नागरिक वक्तव्य:* "${description}"
🕒 *पंजीकरण समय:* ${dateStr}
🔗 *ऑनलाइन ट्रैकिंग:* ${trackUrl}
---------------------------------------------
बोल सेतु नागरिक शिकायत निवारण सेवा`;
  }

  if (lang === 'en') {
    return `🏛️ *BOLSETU OFFICIAL CIVIC GRIEVANCE RECEIPT*
📌 *Ticket Reference ID:* ${id}
⚠️ *Category:* ${category}
🏢 *Department:* ${department}
🚨 *Priority:* ${priority}
📍 *Location:* ${location}
⏳ *Duration:* ${duration}
📊 *Current Status:* ${status}
📝 *Statement:* "${description}"
🕒 *Registered Time:* ${dateStr}
🔗 *Track Online:* ${trackUrl}
---------------------------------------------
Dispatched via BOLSETU Civic Redressal Desk`;
  }

  // Default Telugu
  return `🏛️ *బోల్ సేతు - అధికారిక పౌర సమస్య రసీదు*
📌 *ఫిర్యాదు సంఖ్య (Ticket ID):* ${id}
⚠️ *సమస్య విభాగం:* ${category}
🏢 *సంబంధిత శాఖ:* ${department}
🚨 *తీవ్రత:* ${priority}
📍 *ప్రదేశం:* ${location}
⏳ *వ్యవధి:* ${duration}
📊 *ప్రస్తుత స్థితి:* ${status}
📝 *సమస్య వివరాలు:* "${description}"
🕒 *నమోదైన సమయం:* ${dateStr}
🔗 *ఆన్‌లైన్ ట్రాకింగ్ లింక్:* ${trackUrl}
---------------------------------------------
బోల్ సేతు ప్రజా సమస్యల పరిష్కార వేదిక`;
}
