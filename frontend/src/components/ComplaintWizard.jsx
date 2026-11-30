import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { VoiceMicButton } from './VoiceMicButton.jsx';
import { FollowUpCard } from './FollowUpCard.jsx';
import { StructuredReview } from './StructuredReview.jsx';
import { ManualInputModal } from './ManualInputModal.jsx';
import { OfficialLetterModal } from './OfficialLetterModal.jsx';
import {
  IconCheckCircle,
  IconEdit,
  IconRefresh,
  IconAlertCircle,
  IconMapPin
} from './Icons.jsx';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { analyzeTranscript, submitComplaint, dispatchComplaintEmail } from '../services/api.js';
import {
  formatDepartment,
  formatCategory,
  formatField,
  buildOfficialReceiptText
} from '../utils/formatters.js';

export function ComplaintWizard({ onComplaintSubmitted, onGoToTrack, onSaveOfflineDraft }) {
  const { t, language, getSpeechLangCode, audioGuidance } = useLanguage();
  const { speak, stop: stopTTS } = useSpeechSynthesis();

  const {
    isSupported,
    isListening,
    transcript,
    setTranscript,
    interimTranscript,
    error: speechError,
    errorCode,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition({ defaultLang: getSpeechLangCode() });

  // Wizard Steps: 'record' -> 'analyzing' -> 'followup' -> 'review' -> 'success'
  const [step, setStep] = useState('record');
  const [isProcessing, setIsProcessing] = useState(false);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  // Extracted intelligence results
  const [analysisResult, setAnalysisResult] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [activeFollowUpIndex, setActiveFollowUpIndex] = useState(0);

  // Completed submission data
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [userMobile, setUserMobile] = useState('');

  // Dispatch state
  const [emailDispatching, setEmailDispatching] = useState(false);
  const [dispatchNotice, setDispatchNotice] = useState(null);

  // Spoken welcome greeting on mount if audioGuidance is enabled
  useEffect(() => {
    if (audioGuidance && step === 'record') {
      const welcomeMap = {
        te: "నమస్కారం! బోల్ సేతుకు స్వాగతం. మీ సమస్యను నమోదు చేయడానికి కింద ఉన్న పెద్ద మైక్రోఫోన్ బటన్ నొక్కి మాట్లాడండి.",
        hi: "नमस्ते! बोल सेतु में आपका स्वागत है। समस्या दर्ज करने के लिए माइक बटन दबाकर बोलें।",
        en: "Welcome to BOLSETU. Tap the microphone button to speak and report your civic issue."
      };
      speak(welcomeMap[language] || welcomeMap.te, getSpeechLangCode());
    }
  }, [language]);

  const handleStopListening = () => {
    stopListening();
  };

  const handleProcessTranscript = async (textToAnalyze) => {
    const text = (textToAnalyze || transcript).trim();
    if (!text) return;

    setIsProcessing(true);
    setStep('analyzing');

    try {
      const resp = await analyzeTranscript(text, language);
      setAnalysisResult(resp.analysis.data);

      if (resp.analysis.followUps && resp.analysis.followUps.length > 0) {
        setFollowUps(resp.analysis.followUps);
        setActiveFollowUpIndex(0);
        setStep('followup');
      } else {
        setStep('review');
        if (audioGuidance && resp.analysis.confirmationScript) {
          speak(resp.analysis.confirmationScript, getSpeechLangCode());
        }
      }
    } catch (err) {
      console.error('Failed to analyze transcript:', err);
      // Fallback: create base structure directly
      setAnalysisResult({
        language,
        category: 'water_supply',
        categoryLabel: t('categories.water_supply'),
        description: text,
        location: null,
        duration: null,
        citizenPhone: '',
        urgency: 'medium',
        extractionMode: 'local_rule_based'
      });
      setStep('review');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFollowUpAnswer = (field, answer) => {
    setAnalysisResult(prev => {
      const updated = { ...prev, [field]: answer };
      if (field === 'category') {
        const cleanCat = answer.replace(/^categories\./, '');
        updated.category = cleanCat;
        updated.categoryLabel = t(`categories.${cleanCat}`) || cleanCat;
      }
      return updated;
    });

    if (activeFollowUpIndex + 1 < followUps.length) {
      setActiveFollowUpIndex(prev => prev + 1);
    } else {
      setStep('review');
      if (audioGuidance) {
        const confirmMsg = language === 'te'
          ? "ధన్యవాదాలు. మీ ఫిర్యాదు వివరాలు సిద్ధమయ్యాయి. దయచేసి సరిచూసి నిర్ధారించండి."
          : language === 'hi'
          ? "धन्यवाद। आपकी शिकायत का विवरण तैयार है। कृपया जांचकर पुष्टि करें।"
          : "Thank you. Your complaint details are ready. Please review and confirm.";
        speak(confirmMsg, getSpeechLangCode());
      }
    }
  };

  const handleConfirmSubmit = async () => {
    if (!analysisResult) return;
    setIsSubmitting(true);

    try {
      const cleanCat = (analysisResult.category || 'water_supply').replace(/^categories\./, '');
      const phoneToSubmit = analysisResult.citizenPhone || userMobile || '';
      const payload = {
        description: analysisResult.description,
        rawTranscript: transcript || analysisResult.description,
        category: cleanCat,
        categoryLabel: (analysisResult.categoryLabel || cleanCat).replace(/^categories\./, ''),
        location: analysisResult.location ? analysisResult.location.trim() : null,
        duration: analysisResult.duration ? analysisResult.duration.trim() : null,
        urgency: analysisResult.urgency || 'medium',
        language: analysisResult.language || language,
        citizenName: t('citizenNameDefault'),
        citizenPhone: phoneToSubmit
      };

      const res = await submitComplaint(payload);
      setSubmittedComplaint(res.complaint);
      setUserMobile(phoneToSubmit);
      setStep('success');

      if (onComplaintSubmitted) {
        onComplaintSubmitted(res.complaint);
      }

      if (audioGuidance) {
        const successSpeech = language === 'te'
          ? `మీ ఫిర్యాదు విజయవంతంగా నమోదైంది. మీ ట్రాకింగ్ నంబర్: ${res.complaint.id}. ధన్యవాదాలు.`
          : language === 'hi'
          ? `आपकी शिकायत दर्ज हो गई है। आपका ट्रैकिंग नंबर है: ${res.complaint.id}। धन्यवाद।`
          : `Your complaint is registered. Reference ID is: ${res.complaint.id}. Thank you.`;
        speak(successSpeech, getSpeechLangCode());
      }
    } catch (err) {
      console.error('Submission failed, checking offline fallback:', err);
      if (onSaveOfflineDraft) {
        onSaveOfflineDraft(analysisResult);
        alert(
          language === 'te'
            ? 'సర్వర్ కనెక్ట్ కాలేదు. మీ ఫిర్యాదు ఆఫ్‌లైన్ డ్రాఫ్ట్‌లలో భద్రపరచబడింది.'
            : language === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। शिकायत ऑफ़लाइन ड्राफ्ट में सुरक्षित कर ली गई है।'
            : 'Could not connect to server. Complaint saved to Offline Drafts.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleManualModalSubmit = (formData) => {
    setAnalysisResult(formData);
    setTranscript(formData.description);
    if (formData.citizenPhone) {
      setUserMobile(formData.citizenPhone);
    }
    setStep('review');
  };

  const handleReset = () => {
    resetTranscript();
    setAnalysisResult(null);
    setFollowUps([]);
    setSubmittedComplaint(null);
    setDispatchNotice(null);
    setUserMobile('');
    setStep('record');
  };

  const handleCopyId = () => {
    if (!submittedComplaint) return;
    navigator.clipboard.writeText(submittedComplaint.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 3000);
  };

  // 1. WhatsApp Dispatch handler (Zero-key Click-to-Chat)
  const handleWhatsAppDispatch = () => {
    if (!submittedComplaint) return;
    const msg = buildOfficialReceiptText(submittedComplaint, t, language);
    const cleanDigits = (userMobile || submittedComplaint.citizenPhone || '').replace(/\D/g, '');

    let url;
    if (cleanDigits.length === 10) {
      url = `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(msg)}`;
    } else if (cleanDigits.length === 12 && cleanDigits.startsWith('91')) {
      url = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(msg)}`;
    } else {
      url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }

    window.open(url, '_blank');
  };

  // 2. Copy formatted complaint receipt to clipboard
  const handleCopyReceiptText = () => {
    if (!submittedComplaint) return;
    const msg = buildOfficialReceiptText(submittedComplaint, t, language);
    navigator.clipboard.writeText(msg);
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 3000);
  };

  // 3. Official Email Dispatch handler
  const handleOfficialEmailDispatch = async () => {
    if (!submittedComplaint) return;
    setEmailDispatching(true);
    try {
      const res = await dispatchComplaintEmail(submittedComplaint.id);
      setDispatchNotice(`${t('emailDispatchedNotice')} (${res.recipient})`);
      if (res.mailtoUrl) {
        window.location.href = res.mailtoUrl;
      }
    } catch (e) {
      alert(`Email dispatch error: ${e.message}`);
    } finally {
      setEmailDispatching(false);
    }
  };

  // Demo presets for easy evaluation
  const demoSamples = {
    te: [
      { text: "మా వీధిలో బోరు పంపు పని చేయడం లేదు రామాలయం దగ్గర 3 రోజులుగా నీరు లేదు", label: "మంచినీటి సమస్య" },
      { text: "స్కూల్ ముందు రోడ్డు చాలా దెబ్బతింది పెద్ద గుంతలు పడ్డాయి వారం రోజులుగా", label: "రోడ్డు మరమ్మతు" },
      { text: "రైతు వేదిక పక్కన ట్రాన్స్‌ఫార్మర్ నుంచి నిప్పురవ్వలు వస్తున్నాయి కరెంట్ పోయింది", label: "విద్యుత్ సమస్య" }
    ],
    hi: [
      { text: "बाजार वाली गली में स्ट्रीट लाइट दो हफ्ते से खराब है अंधेरा रहता है", label: "स्ट्रीट लाइट" },
      { text: "सड़क पर बड़े गड्ढे हैं मेन मार्केट में कल से दुर्घटना हो रही है", label: "सड़क खराबी" },
      { text: "नाली का पानी सड़क पर बह रहा है वार्ड नंबर 3 में तीन दिन से", label: "नाली समस्या" }
    ],
    en: [
      { text: "Borewell tap is broken near Ram temple for 3 days no water supply", label: "Water Supply" },
      { text: "Heavy potholes on main school road creating accidents since last week", label: "Road Damage" },
      { text: "Open drainage overflow near community hall since 4 days", label: "Drainage Issue" }
    ]
  };

  const currentDemos = demoSamples[language] || demoSamples.te;

  return (
    <div className="wizard-container" role="main" aria-live="polite">
      {/* STEP 1: VOICE RECORDING */}
      {step === 'record' && (
        <section className="wizard-step-record" aria-labelledby="record-title">
          <div className="hero-prompt-card text-center">
            <span className="step-tag">{t('step1Title')}</span>
            <h2 id="record-title" className="hero-prompt-heading">
              {t('speakNowPrompt')}
            </h2>

            {/* Giant Tactile Mic Button */}
            <VoiceMicButton
              isListening={isListening}
              isProcessing={isProcessing}
              isSupported={isSupported}
              onStart={() => startListening(getSpeechLangCode())}
              onStop={handleStopListening}
            />

            {/* Live interim / recognized speech box */}
            {(transcript || interimTranscript) && (
              <div className="recognized-transcript-card" aria-live="polite">
                <span className="transcript-badge">{t('recordedText')}</span>
                <p className="transcript-live-text">
                  {transcript} <span className="interim-text">{interimTranscript}</span>
                </p>
                <div className="transcript-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleProcessTranscript(transcript)}
                    disabled={!transcript.trim()}
                  >
                    <span>{t('analyzingSpeech')}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={resetTranscript}
                  >
                    <IconRefresh size={16} />
                    <span>{t('tryAgain')}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Microphone error / permission warning */}
            {speechError && (
              <div className="alert-box alert-warning" role="alert">
                <IconAlertCircle size={22} />
                <div className="alert-content">
                  <strong>
                    {errorCode === 'not-allowed'
                      ? t('micPermissionDenied')
                      : errorCode === 'no-speech'
                      ? t('noSpeechDetected')
                      : speechError}
                  </strong>
                  <div className="mt-2">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setManualModalOpen(true)}
                    >
                      {t('orTypeManually')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Fallback to Manual Typing link */}
            <div className="manual-fallback-link">
              <button
                type="button"
                className="btn-link"
                onClick={() => setManualModalOpen(true)}
              >
                ✏️ {t('orTypeManually')}
              </button>
            </div>

            {/* Demonstration One-Click Voice Presets */}
            <div className="demo-presets-container">
              <span className="demo-presets-title">{t('demoPresetsTitle')}</span>
              <div className="demo-presets-grid">
                {currentDemos.map((demo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn-demo-preset"
                    onClick={() => {
                      setTranscript(demo.text);
                      handleProcessTranscript(demo.text);
                    }}
                  >
                    <span className="demo-tag">{demo.label}</span>
                    <span className="demo-text">"{demo.text}"</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: CIVIC INTELLIGENCE PROCESSING */}
      {step === 'analyzing' && (
        <section className="wizard-step-analyzing text-center" aria-live="assertive">
          <div className="analyzing-card">
            <div className="civic-spinner" />
            <h2 className="analyzing-heading">{t('processing')}</h2>
            <p className="analyzing-sub">
              {t('analyzingSub')}
            </p>
          </div>
        </section>
      )}

      {/* STEP 3: CONTEXT-AWARE FOLLOW-UP QUESTIONS */}
      {step === 'followup' && followUps.length > 0 && (
        <section className="wizard-step-followup">
          <FollowUpCard
            followUp={followUps[activeFollowUpIndex]}
            currentIndex={activeFollowUpIndex}
            totalFollowUps={followUps.length}
            onProvideAnswer={handleFollowUpAnswer}
          />
        </section>
      )}

      {/* STEP 4: STRUCTURED REVIEW & CONFIRMATION */}
      {step === 'review' && analysisResult && (
        <section className="wizard-step-review">
          <StructuredReview
            extractedData={analysisResult}
            confirmationScript={
              analysisResult.confirmationScript ||
              `${t('extractedCategory')}: ${analysisResult.categoryLabel}. ${t('extractedLocation')}: ${analysisResult.location || t('notSpecified')}.`
            }
            onConfirm={handleConfirmSubmit}
            onCancel={handleReset}
            onEditField={(updated) => setAnalysisResult(prev => ({ ...prev, ...updated }))}
            isSubmitting={isSubmitting}
          />
        </section>
      )}

      {/* STEP 5: SUBMISSION SUCCESS & MULTI-CHANNEL DISPATCH */}
      {step === 'success' && submittedComplaint && (
        <section className="wizard-step-success" aria-labelledby="success-heading">
          <div className="success-card text-center">
            <div className="success-icon-badge" aria-hidden="true">
              <IconCheckCircle size={56} />
            </div>

            <h2 id="success-heading" className="success-title">
              {t('successTitle')}
            </h2>
            <p className="success-subtitle">
              {t('successSub')}
            </p>

            {/* Prominent Tracking Reference ID */}
            <div className="tracking-id-highlight-box">
              <span className="tracking-id-label">{t('trackingIdLabel')}</span>
              <div className="tracking-id-value-row">
                <span className="tracking-id-number">{submittedComplaint.id}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyId}
                  aria-label={t('copyTrackingId')}
                >
                  {copiedId ? t('copied') : t('copyTrackingId')}
                </button>
              </div>
            </div>

            {/* Quick summary recap */}
            <div className="success-recap-table">
              <div className="recap-row">
                <span className="recap-label">{t('extractedCategory')}:</span>
                <span className="recap-val">{formatCategory(submittedComplaint.category, submittedComplaint.categoryLabel, t)}</span>
              </div>
              <div className="recap-row">
                <span className="recap-label">{t('assignedDepartment')}:</span>
                <span className="recap-val">{formatDepartment(submittedComplaint.department, submittedComplaint.category, t)}</span>
              </div>
              <div className="recap-row">
                <span className="recap-label">{t('extractedLocation')}:</span>
                <span className="recap-val">{formatField(submittedComplaint.location, t)}</span>
              </div>
              <div className="recap-row">
                <span className="recap-label">{t('extractedDuration')}:</span>
                <span className="recap-val">{formatField(submittedComplaint.duration, t)}</span>
              </div>
            </div>

            {/* Real Actionable Official Multi-Channel Dispatch Center */}
            <div className="official-dispatch-panel mt-4 mb-4">
              <div className="dispatch-panel-header">
                <span className="dispatch-tag">⚡ {t('dispatchTitle')}</span>
                <h3 className="dispatch-title">{t('dispatchSubtitle')}</h3>
              </div>

              {/* Citizen Mobile Number Input right above dispatch buttons */}
              <div className="mobile-receipt-input-card mb-3 p-3 text-left" style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', maxWidth: '520px', margin: '0 auto 16px' }}>
                <label htmlFor="confirm-mobile-input" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--teal-900)', display: 'block', marginBottom: '6px' }}>
                  📱 {t('mobileNumberLabel')}
                </label>
                <div className="flex-align-center gap-2">
                  <span style={{ fontWeight: 600, color: 'var(--slate-600)', fontSize: '0.95rem' }}>+91</span>
                  <input
                    id="confirm-mobile-input"
                    type="tel"
                    maxLength={10}
                    className="form-input flex-1"
                    placeholder={t('mobilePlaceholder')}
                    value={userMobile}
                    onChange={(e) => setUserMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </div>
              </div>

              {dispatchNotice && (
                <div className="alert-box alert-success mb-3 text-center">
                  <IconCheckCircle size={18} />
                  <span>{dispatchNotice}</span>
                </div>
              )}

              <div className="dispatch-buttons-grid flex-wrap gap-2 justify-center">
                {/* 1. WhatsApp Dispatch with optional 91<number> Click-to-Chat */}
                <button
                  type="button"
                  className="btn btn-whatsapp"
                  onClick={handleWhatsAppDispatch}
                  title={t('sendWhatsAppReceipt')}
                >
                  <span>📱 {t('sendWhatsAppReceipt')}</span>
                </button>

                {/* 2. Copy Official Grievance Text */}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCopyReceiptText}
                  title={t('copyGrievanceText')}
                >
                  <span>📋 {copiedReceipt ? t('grievanceTextCopied') : t('copyGrievanceText')}</span>
                </button>

                {/* 3. Official Grievance Email */}
                <button
                  type="button"
                  className="btn btn-email-dispatch"
                  onClick={handleOfficialEmailDispatch}
                  disabled={emailDispatching}
                  title={t('sendOfficialEmail')}
                >
                  <span>{emailDispatching ? t('sendingEmail') : `✉️ ${t('sendOfficialEmail')}`}</span>
                </button>

                {/* 4. Official MeeSeva Letter */}
                <button
                  type="button"
                  className="btn btn-letter-print"
                  onClick={() => setLetterModalOpen(true)}
                  title={t('officialReceiptLetter')}
                >
                  <span>📄 {t('officialReceiptLetter')}</span>
                </button>
              </div>
            </div>

            <div className="success-actions flex-wrap gap-3 justify-center">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onGoToTrack(submittedComplaint.id)}
              >
                <span>{t('trackStatusBtn')}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
              >
                <span>{t('newComplaintBtn')}</span>
              </button>
            </div>

            {/* Prototype disclaimer */}
            <p className="prototype-disclaimer">
              {t('disclaimer')}
            </p>
          </div>
        </section>
      )}

      {/* Manual Input Fallback Modal */}
      <ManualInputModal
        isOpen={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onSubmit={handleManualModalSubmit}
      />

      {/* Official Grievance Letter Printable Modal */}
      <OfficialLetterModal
        complaint={submittedComplaint}
        isOpen={letterModalOpen}
        onClose={() => setLetterModalOpen(false)}
      />
    </div>
  );
}
