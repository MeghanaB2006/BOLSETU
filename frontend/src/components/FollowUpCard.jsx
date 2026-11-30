import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { IconMic, IconVolume, IconVolumeX, IconCheckCircle } from './Icons.jsx';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';

export function FollowUpCard({
  followUp,
  onProvideAnswer,
  currentIndex,
  totalFollowUps
}) {
  const { t, getSpeechLangCode, audioGuidance, language } = useLanguage();
  const { speak, stop, isSpeaking } = useSpeechSynthesis();
  const {
    isListening,
    transcript,
    startListening,
    stopListening
  } = useSpeechRecognition({ defaultLang: getSpeechLangCode() });

  const [textAnswer, setTextAnswer] = useState('');

  // Automatically read question aloud if audioGuidance is enabled
  React.useEffect(() => {
    if (audioGuidance && followUp.spokenPrompt) {
      speak(followUp.spokenPrompt, getSpeechLangCode());
    }
    return () => stop();
  }, [followUp, audioGuidance]);

  // When speech recognition produces text, populate it
  React.useEffect(() => {
    if (transcript) {
      setTextAnswer(transcript);
    }
  }, [transcript]);

  const handleSpeakQuestion = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(followUp.spokenPrompt || followUp.question, getSpeechLangCode());
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(getSpeechLangCode());
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!textAnswer.trim()) return;
    onProvideAnswer(followUp.field, textAnswer.trim());
    setTextAnswer('');
  };

  return (
    <div className="follow-up-card" role="region" aria-labelledby="followup-heading">
      <div className="follow-up-header">
        <span className="follow-up-badge">
          {t('needMoreInfoTitle')} ({currentIndex + 1} / {totalFollowUps})
        </span>
        <button
          type="button"
          className="btn-audio-pill"
          onClick={handleSpeakQuestion}
          title={isSpeaking ? t('stopAudio') : t('readAloud')}
          aria-label={isSpeaking ? t('stopAudio') : t('readAloud')}
        >
          {isSpeaking ? <IconVolumeX size={18} /> : <IconVolume size={18} />}
          <span>{isSpeaking ? t('stopAudio') : t('readAloud')}</span>
        </button>
      </div>

      <h3 id="followup-heading" className="follow-up-question">
        {followUp.question}
      </h3>

      {/* Voice or text response */}
      <form onSubmit={handleSubmit} className="follow-up-form">
        <div className="input-with-mic-group">
          <input
            type="text"
            className="form-input follow-up-input"
            placeholder={followUp.placeholder || (language === 'hi' ? 'उत्तर बोलें या लिखें' : language === 'en' ? 'Speak or type your answer' : 'సమాధానం చెప్పండి లేదా టైప్ చేయండి')}
            value={textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            aria-label={followUp.question}
            autoFocus
          />

          <button
            type="button"
            className={`btn-mic-inline ${isListening ? 'listening' : ''}`}
            onClick={handleMicToggle}
            title={isListening ? t('listening') : t('answerByVoice')}
            aria-label={isListening ? t('listening') : t('answerByVoice')}
          >
            <IconMic size={20} />
          </button>
        </div>

        {isListening && (
          <p className="listening-hint" aria-live="polite">
            🎙️ {t('listening')}
          </p>
        )}

        <div className="follow-up-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!textAnswer.trim()}
          >
            <IconCheckCircle size={18} />
            <span>{t('continueNext')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
