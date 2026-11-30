/**
 * Audio guidance scripts and localized prompts for BOLSETU
 * High-clarity, respectful spoken scripts designed for rural citizens.
 */

export const VOICE_PROMPTS = {
  te: {
    welcome: "నమస్కారం! బోల్ సేతుకు స్వాగతం. మీ ఊరి సమస్యను సులభంగా మాట్లాడి నమోదు చేయండి. కింద ఉన్న పెద్ద మైక్రోఫోన్ బటన్ నొక్కి మాట్లాడండి.",
    listening: "వింటున్నాము... మీ సమస్యను స్పష్టంగా చెప్పండి.",
    processing: "మీ మాటలను నమోదు చేస్తున్నాము...",
    confirmRequest: "మీ ఫిర్యాదు సిద్ధమైంది. వివరాలు వినండి మరియు నిర్ధారించండి.",
    submittedSuccess: "మీ ఫిర్యాదు విజయవంతంగా నమోదైంది! మీ ట్రాకింగ్ నంబర్ తెరపై కనిపిస్తుంది. ధన్యవాదాలు.",
    micError: "మైక్రోఫోన్ అనుమతి లేదా సదుపాయం లభించలేదు. దయచేసి టైప్ చేయండి లేదా మళ్లీ ప్రయత్నించండి.",
    audioGuidanceEnabled: "వాయిస్ గైడెన్స్ ఆన్ చేయబడింది.",
    audioGuidanceDisabled: "వాయిస్ గైడెన్స్ ఆఫ్ చేయబడింది."
  },
  hi: {
    welcome: "नमस्ते! बोल सेतु में आपका स्वागत है। अपनी समस्या बोलकर दर्ज करें। नीचे दिए गए बड़े माइक बटन को दबाकर बोलें।",
    listening: "सुन रहे हैं... कृपया अपनी समस्या बताएं।",
    processing: "आपकी बात को दर्ज किया जा रहा है...",
    confirmRequest: "आपकी शिकायत तैयार है। कृपया विवरण सुनकर पुष्टि करें।",
    submittedSuccess: "आपकी शिकायत सफलतापूर्वक दर्ज हो गई है! आपका ट्रैकिंग नंबर स्क्रीन पर है। धन्यवाद।",
    micError: "माइक्रोफोन की अनुमति नहीं मिली। कृपया लिखकर बताएं या पुनः प्रयास करें।",
    audioGuidanceEnabled: "आवाज़ मार्गदर्शन चालू किया गया।",
    audioGuidanceDisabled: "आवाज़ मार्गदर्शन बंद किया गया।"
  },
  en: {
    welcome: "Welcome to BOLSETU. Voice-first civic assistance platform. Press the microphone button to speak and report your civic issue.",
    listening: "Listening... please state your civic problem clearly.",
    processing: "Processing your voice complaint...",
    confirmRequest: "Your complaint summary is ready. Please review and confirm.",
    submittedSuccess: "Your complaint has been successfully registered! Your tracking reference ID is on screen. Thank you.",
    micError: "Microphone permission unavailable. Please type or try again.",
    audioGuidanceEnabled: "Voice guidance enabled.",
    audioGuidanceDisabled: "Voice guidance disabled."
  }
};
