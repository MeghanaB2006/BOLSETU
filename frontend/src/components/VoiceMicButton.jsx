import React from 'react';
import { IconMic, IconMicOff } from './Icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

/**
 * Web Audio API synthesizer for tactile start/stop audio chimes
 */
function playChime(type = 'start') {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'start') {
      osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else {
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch (_) {
    // Audio synthesizer fallback
  }
}

export function VoiceMicButton({
  isListening,
  isProcessing,
  isSupported,
  onStart,
  onStop,
  disabled = false
}) {
  const { t, audioGuidance } = useLanguage();

  const handleClick = () => {
    if (disabled || isProcessing) return;

    if (isListening) {
      if (audioGuidance) playChime('stop');
      onStop();
    } else {
      if (audioGuidance) playChime('start');
      onStart();
    }
  };

  const getStatusText = () => {
    if (isProcessing) return t('processing');
    if (isListening) return t('listening');
    return t('tapToSpeak');
  };

  return (
    <div className="mic-interactive-container">
      {/* Visual pulse rings when listening */}
      <div className={`mic-ring-anchor ${isListening ? 'listening-active' : ''}`}>
        {isListening && (
          <>
            <span className="pulse-ring ring-1" aria-hidden="true" />
            <span className="pulse-ring ring-2" aria-hidden="true" />
            <span className="pulse-ring ring-3" aria-hidden="true" />
          </>
        )}

        <button
          type="button"
          className={`btn-giant-mic ${isListening ? 'is-listening' : ''} ${isProcessing ? 'is-processing' : ''}`}
          onClick={handleClick}
          disabled={disabled || isProcessing}
          aria-label={isListening ? t('listening') : t('tapToSpeak')}
          aria-live="polite"
        >
          {isProcessing ? (
            <div className="mic-spinner" aria-label={t('processing')} />
          ) : !isSupported ? (
            <IconMicOff size={44} />
          ) : (
            <IconMic size={48} />
          )}
        </button>
      </div>

      {/* Prominent Text Label */}
      <div className="mic-status-label" aria-live="polite">
        <span className={`status-pill ${isListening ? 'pill-active' : isProcessing ? 'pill-proc' : 'pill-idle'}`}>
          {getStatusText()}
        </span>
      </div>

      {/* Waveform graphic when active */}
      {isListening && (
        <div className="audio-visualizer-wave" aria-hidden="true">
          <span className="wave-bar b1" />
          <span className="wave-bar b2" />
          <span className="wave-bar b3" />
          <span className="wave-bar b4" />
          <span className="wave-bar b5" />
          <span className="wave-bar b6" />
          <span className="wave-bar b7" />
          <span className="wave-bar b8" />
        </div>
      )}
    </div>
  );
}
