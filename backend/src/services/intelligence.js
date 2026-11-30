/**
 * BOLSETU Civic Intelligence Engine
 * Multilingual entity extraction and classification for rural and semi-urban civic complaints.
 * Supports:
 *   1. Zero-key local rule-based / regex extraction in Telugu, Hindi, English, and code-mixed formats.
 *   2. Optional Google Gemini LLM extraction when GEMINI_API_KEY is configured.
 *   3. Never crashes if keys are absent or network fails; seamlessly falls back.
 */

export const CATEGORIES = {
  water_supply: {
    id: "water_supply",
    labels: {
      te: "మంచినీటి సరఫరా (Water Supply)",
      hi: "जल आपूर्ति (Water Supply)",
      en: "Water Supply"
    },
    icon: "droplet",
    department: "గ్రామీణ నీటి సరఫరా విభాగం (Rural Water Supply - RWS)",
    keywords: {
      te: [
        "నీళ్ళు", "నీళ్లు", "మంచినీళ్లు", "తాగునీరు", "బోరు", "పంపు", "పైపు", "లీకేజ్", 
        "మోటార్", "ట్యాంకర్", "సరఫరా", "వాటర్", "కాలుష్య నీరు", "నల్ల", "నల్లా", "నల్లాలు"
      ],
      hi: [
        "पानी", "जल", "नल", "पाइप", "बोरवेल", "टैंकर", "आपूर्ति", "लीकेज", 
        "गंदा पानी", "मोटर", "सप्लाई", "हैंडपंप"
      ],
      en: [
        "water", "drinking water", "tap", "pipe", "pipeline", "leak", "leakage",
        "borewell", "tanker", "supply", "pump", "handpump", "motor"
      ]
    }
  },
  road_damage: {
    id: "road_damage",
    labels: {
      te: "రోడ్ల మరమ్మతులు (Road Damage)",
      hi: "सड़क की खराबी (Road Damage)",
      en: "Road Damage"
    },
    icon: "truck",
    department: "రోడ్లు భవనాల శాఖ (Roads & Buildings Dept - R&B)",
    keywords: {
      te: [
        "రోడ్డు", "రోడ్లు", "గుంత", "గుంతలు", "తారు", "సిమెంట్ రోడ్డు", "పాడైంది", 
        "రాళ్ళు", "యాక్సిడెంట్", "ప్రమాదం", "బైక్", "రవాణా", "రోడ్డు దెబ్బతింది"
      ],
      hi: [
        "सड़क", "रोड", "गड्ढे", "गड्ढा", "खड्डे", "टूटी", "दुर्घटना", "हादसा", 
        "रास्ता", "तारकोल", "डामर"
      ],
      en: [
        "road", "pothole", "potholes", "street", "damage", "broken", "accident", 
        "asphalt", "crater", "highway", "path", "tarmac"
      ]
    }
  },
  waste_management: {
    id: "waste_management",
    labels: {
      te: "చెత్త సేకరణ (Waste Management)",
      hi: "कचरा प्रबंधन (Waste Management)",
      en: "Waste Management"
    },
    icon: "trash-2",
    department: "గ్రామ పంచాయతీ పారిశుధ్య విభాగం (Gram Panchayat Sanitation)",
    keywords: {
      te: [
        "చెత్త", "చెత్తకుప్ప", "కుప్పలు", "దుర్వాసన", "వాసన", "డస్ట్‌బిన్", "మున్సిపల్", 
        "చెత్త బండి", "ప్లాస్టిక్", "డంపింగ్", "కాలుష్యం"
      ],
      hi: [
        "कचरा", "कूड़ा", "कूड़ेदान", "बदबू", "गंदगी", "सफाई", "डस्टबिन", 
        "कूड़े का ढेर", "सड़न", "कचरे"
      ],
      en: [
        "garbage", "trash", "waste", "rubbish", "dump", "stench", "smell", 
        "dustbin", "litter", "debris", "filth", "dumping"
      ]
    }
  },
  electricity: {
    id: "electricity",
    labels: {
      te: "విద్యుత్ సమస్యలు (Electricity)",
      hi: "बिजली समस्या (Electricity)",
      en: "Electricity"
    },
    icon: "zap",
    department: "డిస్కమ్ విద్యుత్ పంపిణీ సంస్థ (APEPDCL / TSSPDCL DISCOM)",
    keywords: {
      te: [
        "కరెంట్", "విద్యుత్", "పవర్", "ట్రాన్స్‌ఫార్మర్", "కరెంట్ పోయింది", "వైరు", 
        "తీగ", "స్తంభం", "నిప్పురవ్వలు", "వోల్టేజ్", "షార్ట్ సర్క్యూట్", "కరెంట్ కట్"
      ],
      hi: [
        "बिजली", "करंट", "पावर", "ट्रांसफार्मर", "तार", "खंभा", "वोल्टेज", 
        "शॉर्ट सर्किट", "बिजली कट", "अंधेरा", "स्पार्क"
      ],
      en: [
        "electricity", "power", "current", "transformer", "wire", "pole", 
        "voltage", "outage", "blackout", "spark", "sparking", "short circuit"
      ]
    }
  },
  drainage_sanitation: {
    id: "drainage_sanitation",
    labels: {
      te: "డ్రైనేజీ మరియు పారిశుధ్యం (Drainage & Sanitation)",
      hi: "नाली और स्वच्छता (Drainage & Sanitation)",
      en: "Drainage & Sanitation"
    },
    icon: "alert-circle",
    department: "మురుగునీరు & డ్రైనేజీ నిర్వహణ విభాగం (Drainage Cell)",
    keywords: {
      te: [
        "డ్రైనేజీ", "మురుగు", "కాలువ", "మురుగునీరు", "పొంగిపొర్లుతోంది", "దోమలు", 
        "జామ్", "కంపు", "మురుగు కాలువ", "టాయిలెట్", "పారిశుధ్యం"
      ],
      hi: [
        "नाली", "नाला", "सीवर", "गटर", "गंदा पानी", "उफान", "मच्छर", 
        "बदबू", "जाम", "सफाई", "जलभराव"
      ],
      en: [
        "drainage", "drain", "sewer", "sewage", "gutter", "overflow", 
        "stagnant", "mosquitoes", "blockage", "clogged", "sanitation"
      ]
    }
  },
  street_lighting: {
    id: "street_lighting",
    labels: {
      te: "వీధి దీపాలు (Street Lighting)",
      hi: "स्ट्रीट लाइट (Street Lighting)",
      en: "Street Lighting"
    },
    icon: "sun",
    department: "గ్రామ పంచాయతీ వీధి దీపాల విభాగం (Street Light Cell)",
    keywords: {
      te: [
        "వీధి దీపాలు", "స్ట్రీట్ లైట్", "లైట్లు", "లైటు వెలగడం లేదు", "చీకటి", 
        "బల్బు", "లైట్", "రాత్రి వేళ", "పోల్ లైట్"
      ],
      hi: [
        "स्ट्रीट लाइट", "बत्ती", "बत्ती नहीं जल रही", "अंधेरा", "खंभे की लाइट", 
        "बल्ब", "स्ट्रीटलाइट", "रोशनी"
      ],
      en: [
        "street light", "streetlight", "lamp", "darkness", "bulb", "light not working", 
        "street lamp", "pole light", "dark at night"
      ]
    }
  }
};

/**
 * Detect primary language from text content
 */
export function detectLanguage(text) {
  if (!text || typeof text !== 'string') return 'te';

  const teluguMatch = text.match(/[\u0C00-\u0C7F]/g);
  const hindiMatch = text.match(/[\u0900-\u097F]/g);

  const teluguCount = teluguMatch ? teluguMatch.length : 0;
  const hindiCount = hindiMatch ? hindiMatch.length : 0;

  if (teluguCount > 2 || teluguCount > hindiCount) return 'te';
  if (hindiCount > 2) return 'hi';

  const lower = text.toLowerCase();
  if (/\b(neellu|chetta|current|poyindi|raaledu|daggara|gramam|gunta|veedhi|undi|ledu)\b/.test(lower)) {
    return 'te';
  }
  if (/\b(pani|sadak|bijli|nahi|gaddhe|kooda|kachra|wali|gali|hai|raha)\b/.test(lower)) {
    return 'hi';
  }

  return 'en';
}

/**
 * Classify category based on keyword matching and scoring
 * ALWAYS returns one of the 6 canonical keys: water_supply, road_damage, waste_management, electricity, drainage_sanitation, street_lighting
 */
export function classifyCategory(text, detectedLang = 'te') {
  if (!text) return { category: 'water_supply', confidence: 0.5, matchedKeywords: [] };

  const lowerText = text.toLowerCase();
  let bestCategory = null;
  let highestScore = 0;
  let bestMatched = [];

  for (const [catKey, catData] of Object.entries(CATEGORIES)) {
    let score = 0;
    const matched = [];

    for (const [lang, kwList] of Object.entries(catData.keywords)) {
      for (const kw of kwList) {
        const kwLower = kw.toLowerCase();
        if (lowerText.includes(kwLower)) {
          score += (lang === detectedLang ? 2 : 1);
          matched.push(kw);
        }
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestCategory = catKey;
      bestMatched = matched;
    }
  }

  if (!bestCategory || highestScore === 0) {
    return {
      category: 'water_supply',
      confidence: 0.35,
      matchedKeywords: [],
      needsClarification: true
    };
  }

  const confidence = Math.min(0.95, 0.45 + (highestScore * 0.15));
  return {
    category: bestCategory,
    confidence,
    matchedKeywords: bestMatched,
    needsClarification: confidence < 0.6
  };
}

/**
 * Extract duration mentioned in speech
 * NEVER invents or hardcodes a dummy value. Returns null if not spoken.
 */
export function extractDuration(text) {
  if (!text) return null;

  // Telugu duration patterns
  const teluguPatterns = [
    /(\d+|ఒకటి|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|ఏడు|పది|వారం|రెండు వారాలు|నెల)\s*(రోజులు|రోజులుగా|రోజుల నుండి|రోజుల నుంచీ|వారాలు|వారాలుగా|నెలలు|నెలలుగా|గంటలు)/i,
    /(నిన్నటి నుండి|నిన్నటి నుంచీ|నిన్నటినుండి|నిన్న సాయంత్రం నుండి|గత కొన్ని రోజులుగా|చాలా రోజులుగా|వారం రోజులుగా)/i
  ];

  for (const pat of teluguPatterns) {
    const match = text.match(pat);
    if (match) return match[0].trim();
  }

  // Hindi duration patterns
  const hindiPatterns = [
    /(\d+|एक|दो|तीन|चार|पांच|छह|सात|हफ्ते|महीने)\s*(दिन|दिनों से|हफ्तों से|महीनों से|घंटों से)/i,
    /(कल से|परसों से|काफी दिनों से|एक हफ्ते से|दो दिन से|तीन दिन से)/i
  ];

  for (const pat of hindiPatterns) {
    const match = text.match(pat);
    if (match) return match[0].trim();
  }

  // English duration patterns
  const englishPatterns = [
    /(\d+|one|two|three|four|five|several|few)\s*(days?|weeks?|months?|hours?)/i,
    /(since yesterday|for \d+ days?|past \d+ days?|for past week|since last week|for several days)/i
  ];

  for (const pat of englishPatterns) {
    const match = text.match(pat);
    if (match) return match[0].trim();
  }

  return null;
}

/**
 * Extract location or landmarks
 * NEVER invents or hardcodes a dummy location. Returns null if not spoken.
 */
export function extractLocation(text) {
  if (!text) return null;

  // Specific Telugu landmark and location constructs
  // e.g. "గాంధీ విగ్రహం దగ్గర", "పాఠశాల ఎదురుగా", "రామాలయం వీధిలో", "రైతు వేదిక పక్కన"
  const teluguLandmarkRegex = /([A-Za-z\u0C00-\u0C7F0-9\s]{2,30}?)\s*(వద్ద|దగ్గర|ఎదురుగా|పక్కన|వెనుక|ముందు)/i;
  const matchTeLandmark = text.match(teluguLandmarkRegex);
  if (matchTeLandmark && matchTeLandmark[1].trim().length > 2) {
    const candidate = `${matchTeLandmark[1].trim()} ${matchTeLandmark[2]}`;
    // Exclude false matches like "మా దగ్గర"
    if (!/^(మా|నా|మేము|నువ్వు)\s/i.test(candidate)) {
      return candidate;
    }
  }

  // Telugu Street/Ward/Colony/Village mentions
  const teluguAreaRegex = /([A-Za-z\u0C00-\u0C7F0-9\s]{2,25}?\s*(?:వీధి|గల్లీ|కాలనీ|నగర్|గ్రామం|వార్డు\s*\d+|చౌరస్తా|సెంటర్|బజార్))/i;
  const matchTeArea = text.match(teluguAreaRegex);
  if (matchTeArea && matchTeArea[1].trim().length > 3) {
    return matchTeArea[1].trim();
  }

  // Hindi location patterns: "के पास", "के सामने", "गली नंबर", "चौराहा", "मोहल्ला"
  const hindiLocRegex = /([A-Za-z\u0900-\u097F0-9\s]{2,25}?)\s*(?:के पास|के सामने|वाली गली|चौराहे पर|वार्ड नंबर\s*\d+|मोहल्ले में)/i;
  const matchHi = text.match(hindiLocRegex);
  if (matchHi && matchHi[0].length < 35) {
    return matchHi[0].trim();
  }

  // English location patterns: "near ...", "opposite to ...", "in ward ...", "at ..."
  const englishLocRegex = /(?:near|opposite to|opposite|behind|beside|at)\s+([A-Za-z0-9\s]{2,30}?(?:temple|school|center|centre|hospital|bazaar|market|junction|gate|circle|colony|nagar|ward\s*\d+|street|road))/i;
  const matchEn = text.match(englishLocRegex);
  if (matchEn && matchEn[0].length < 40) {
    return matchEn[0].trim();
  }

  // Ward or Street number alone (e.g. "Ward 4", "వార్డు నం 4")
  const wardMatch = text.match(/(?:ward|వార్డు|वार्ड)\s*(?:no\.?|నం\.?|नंबर)?\s*\d+/i);
  if (wardMatch) {
    return wardMatch[0].trim();
  }

  return null;
}

/**
 * Assess urgency from danger keywords
 */
export function assessUrgency(text) {
  if (!text) return 'medium';
  const lower = text.toLowerCase();

  const highTriggers = [
    // Telugu
    "నిప్పురవ్వలు", "షాక్", "వైరు తెగింది", "ప్రమాదం", "చిన్నారులు", "ఆసుపత్రి", "కాలుష్యం", "మునిగిపోయింది", "ప్రాణాపాయం", "స్పార్క్",
    // Hindi
    "स्पार्क", "तार टूट", "हादसा", "खतरा", "करंट लग", "अस्पताल", "बच्चे", "गंभीर",
    // English
    "spark", "live wire", "danger", "electrocution", "accident", "emergency", "hazardous", "hospital", "school"
  ];

  for (const trigger of highTriggers) {
    if (lower.includes(trigger.toLowerCase())) {
      return 'high';
    }
  }

  const lowTriggers = [
    "చిన్న సమస్య", "కొద్దిగా", "సాధారణ", "minor", "small", "धूल", "thodaga"
  ];

  for (const trigger of lowTriggers) {
    if (lower.includes(trigger.toLowerCase())) {
      return 'low';
    }
  }

  return 'medium';
}

/**
 * Optional Gemini LLM Extraction (Active only when GEMINI_API_KEY is present)
 */
async function tryGeminiExtraction(transcript, apiKey) {
  if (!apiKey || !apiKey.trim()) return null;

  try {
    const prompt = `You are the civic intelligence extractor for BOLSETU (rural India civic assistance).
Extract structured details from this citizen complaint in Telugu, Hindi, or English:
"${transcript}"

Output strictly valid JSON with these exact keys:
{
  "category": (MUST be one of: "water_supply", "road_damage", "waste_management", "electricity", "drainage_sanitation", "street_lighting"),
  "location": (string of the specific landmark/street/village mentioned, or null if NOT explicitly stated),
  "duration": (string of how long the problem has existed like "3 days" or "వారం రోజులుగా", or null if NOT explicitly stated),
  "urgency": ("high", "medium", or "low")
}
Do NOT invent or guess any location or duration not in the transcript.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey.trim()}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    if (!res.ok) {
      console.warn('[Gemini LLM] API response not ok:', res.status);
      return null;
    }

    const json = await res.json();
    const candidateText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) return null;

    const parsed = JSON.parse(candidateText);
    const validCategories = ['water_supply', 'road_damage', 'waste_management', 'electricity', 'drainage_sanitation', 'street_lighting'];

    if (validCategories.includes(parsed.category)) {
      return {
        category: parsed.category,
        location: parsed.location || null,
        duration: parsed.duration || null,
        urgency: ['high', 'medium', 'low'].includes(parsed.urgency) ? parsed.urgency : 'medium',
        confidence: 0.95
      };
    }
    return null;
  } catch (err) {
    console.warn('[Gemini LLM] Fallback to local rule-based extraction:', err.message);
    return null;
  }
}

/**
 * Generate context-aware follow-up question if essential details are missing
 */
export function generateFollowUps(extracted, lang) {
  const followUps = [];

  // Missing Location
  if (!extracted.location) {
    if (lang === 'te') {
      followUps.push({
        field: 'location',
        question: 'సమస్య ఉన్న ఖచ్చితమైన స్థలం, ల్యాండ్‌మార్క్ లేదా వీధి పేరు చెప్పండి.',
        spokenPrompt: 'సమస్య ఏ వీధిలో లేదా ఏ ప్రాంతంలో ఉందో చెప్పండి.',
        placeholder: 'ఉదా: రామాలయం వీధి, వార్డు నం. 4'
      });
    } else if (lang === 'hi') {
      followUps.push({
        field: 'location',
        question: 'कृपया बताएं कि यह समस्या किस जगह, गली या लैंडमार्क के पास है?',
        spokenPrompt: 'कृपया जगह या गली का नाम बताइए।',
        placeholder: 'उदा: मंदिर के पास, वार्ड नं 3'
      });
    } else {
      followUps.push({
        field: 'location',
        question: 'Please mention the specific street, landmark, or area of this issue.',
        spokenPrompt: 'Which street or landmark is this issue located near?',
        placeholder: 'e.g., Near Ram Temple, Ward No 4'
      });
    }
  }

  // Missing Duration
  if (!extracted.duration) {
    if (lang === 'te') {
      followUps.push({
        field: 'duration',
        question: 'ఈ సమస్య ఎన్ని రోజులుగా లేదా ఎప్పటి నుండి ఉంది?',
        spokenPrompt: 'ఈ సమస్య ఎన్ని రోజులుగా ఉంది?',
        placeholder: 'ఉదా: 3 రోజులుగా, నిన్నటి నుండి'
      });
    } else if (lang === 'hi') {
      followUps.push({
        field: 'duration',
        question: 'यह समस्या कितने दिनों से या कब से बनी हुई है?',
        spokenPrompt: 'यह परेशानी कितने समय से है?',
        placeholder: 'उदा: 3 दिन से, कल से'
      });
    } else {
      followUps.push({
        field: 'duration',
        question: 'How long has this issue been persisting?',
        spokenPrompt: 'How many days has this issue been going on?',
        placeholder: 'e.g., Since 3 days, from yesterday'
      });
    }
  }

  return followUps;
}

/**
 * Generate human confirmation summary for spoken TTS playback
 */
export function generateConfirmationSummary(complaint, lang) {
  const cleanCatKey = (complaint.category || 'water_supply').replace(/^categories\./, '');
  const catObj = CATEGORIES[cleanCatKey] || CATEGORIES.water_supply;
  const catLabel = catObj.labels[lang] || catObj.labels.en;

  const loc = complaint.location || (lang === 'te' ? 'స్థానం పేర్కొనలేదు' : lang === 'hi' ? 'स्थान का उल्लेख नहीं' : 'Not specified');
  const dur = complaint.duration || (lang === 'te' ? 'వ్యవధి పేర్కొనలేదు' : lang === 'hi' ? 'समय का उल्लेख नहीं' : 'Not specified');

  if (lang === 'te') {
    return `మీ ఫిర్యాదు వివరాలు: వర్గం: ${catLabel}. ప్రదేశం: ${loc}. వ్యవధి: ${dur}. వివరాలను సరిచూసి నిర్ధారించండి.`;
  } else if (lang === 'hi') {
    return `आपकी शिकायत का विवरण: श्रेणी: ${catLabel}। स्थान: ${loc}। समय: ${dur}। कृपया विवरण की पुष्टि करें।`;
  } else {
    return `Complaint Summary: Category: ${catLabel}. Location: ${loc}. Duration: ${dur}. Please confirm to submit.`;
  }
}

/**
 * Main Civic Intelligence entry point
 */
export async function analyzeCivicInput(transcript, explicitLang = null) {
  const lang = explicitLang || detectLanguage(transcript);
  const geminiKey = process.env.GEMINI_API_KEY;

  let extractionMode = 'local_rule_based';
  let extraction = null;

  if (geminiKey) {
    extraction = await tryGeminiExtraction(transcript, geminiKey);
    if (extraction) {
      extractionMode = 'ai_assisted';
    }
  }

  // Fallback to local rule-based extractor
  if (!extraction) {
    const classification = classifyCategory(transcript, lang);
    const duration = extractDuration(transcript);
    const location = extractLocation(transcript);
    const urgency = assessUrgency(transcript);

    extraction = {
      category: classification.category,
      confidence: classification.confidence,
      matchedKeywords: classification.matchedKeywords,
      needsClarification: classification.needsClarification,
      location: location,
      duration: duration,
      urgency: urgency
    };
  }

  const cleanCategory = extraction.category.replace(/^categories\./, '');
  const categoryData = CATEGORIES[cleanCategory] || CATEGORIES.water_supply;

  const extracted = {
    language: lang,
    category: cleanCategory,
    categoryLabel: categoryData.labels[lang] || categoryData.labels.en,
    categoryIcon: categoryData.icon,
    department: categoryData.department,
    confidence: extraction.confidence || 0.85,
    matchedKeywords: extraction.matchedKeywords || [],
    location: extraction.location, // will be null if not spoken
    duration: extraction.duration, // will be null if not spoken
    urgency: extraction.urgency || 'medium',
    description: transcript.trim(),
    extractionMode: extractionMode
  };

  const followUps = generateFollowUps(extracted, lang);
  const confirmationScript = generateConfirmationSummary(extracted, lang);

  return {
    success: true,
    data: extracted,
    followUps,
    confirmationScript,
    isComplete: followUps.length === 0,
    extractionMode
  };
}
