import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useSpeechSynthesis
 * Resilient multi-engine TTS utility for BOLSETU.
 * 1. Checks window.speechSynthesis.getVoices() for an authentic native voice (te, hi, en).
 * 2. If the OS/browser lacks an installed Telugu (or target language) voice pack,
 *    automatically falls back to streaming via the backend proxy endpoint (/api/tts).
 * 3. Maintains a continuous `isSpeaking` visual indicator across both engines.
 */
export function useSpeechSynthesis() {
  const [isSupported, setIsSupported] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  
  const synthRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;

      const updateVoices = () => {
        try {
          const available = window.speechSynthesis.getVoices();
          if (available && available.length > 0) {
            setVoices(available);
          }
        } catch (_) {}
      };

      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }

    return () => {
      if (synthRef.current) {
        try { synthRef.current.cancel(); } catch (_) {}
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = '';
        } catch (_) {}
      }
    };
  }, []);

  /**
   * Look for a genuine voice matching the language prefix (e.g. 'te' for Telugu)
   */
  const findGenuineVoice = useCallback((langCode) => {
    if (!voices.length) return null;

    const prefix = langCode.split('-')[0].toLowerCase();
    
    // 1. Exact BCP-47 tag match (e.g., te-IN, hi-IN, en-IN)
    let match = voices.find(v => v.lang && v.lang.toLowerCase() === langCode.toLowerCase());
    if (match) return match;

    // 2. Language prefix match (e.g., 'te', 'hi', 'en')
    match = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
    if (match) return match;

    // 3. Name inspection fallback (e.g. if voice name contains "Telugu" or "Hindi")
    if (prefix === 'te') {
      match = voices.find(v => v.name && v.name.toLowerCase().includes('telugu'));
      if (match) return match;
    }
    if (prefix === 'hi') {
      match = voices.find(v => v.name && (v.name.toLowerCase().includes('hindi') || v.name.includes('हिन्दी')));
      if (match) return match;
    }

    return null;
  }, [voices]);

  /**
   * Play audio via backend TTS proxy (/api/tts)
   */
  const playAudioFallback = useCallback((text, langCode, onEndCallback) => {
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }

      const langPrefix = langCode.split('-')[0].toLowerCase();
      const ttsUrl = `/api/tts?lang=${encodeURIComponent(langPrefix)}&text=${encodeURIComponent(text)}`;
      
      const audio = new Audio(ttsUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setIsSpeaking(true);
      };

      audio.onended = () => {
        setIsSpeaking(false);
        if (onEndCallback) onEndCallback();
      };

      audio.onerror = (err) => {
        console.warn('[useSpeechSynthesis] Backend TTS proxy audio error:', err);
        setIsSpeaking(false);
        if (onEndCallback) onEndCallback();
      };

      audio.play().catch(playErr => {
        console.warn('[useSpeechSynthesis] Audio element autoplay was prevented:', playErr);
        setIsSpeaking(false);
        if (onEndCallback) onEndCallback();
      });
    } catch (e) {
      console.warn('[useSpeechSynthesis] Audio playback exception:', e);
      setIsSpeaking(false);
      if (onEndCallback) onEndCallback();
    }
  }, []);

  /**
   * Primary speak function
   */
  const speak = useCallback((text, langCode = 'te-IN', onEndCallback = null) => {
    if (!text || !text.trim()) return;

    // Stop any active audio or utterance first
    stop();

    const cleanLang = langCode || 'te-IN';
    const genuineVoice = findGenuineVoice(cleanLang);

    // If an authentic native voice is present in the browser, use SpeechSynthesisUtterance
    if (genuineVoice && synthRef.current) {
      try {
        const utterance = new SpeechSynthesisUtterance(text.trim());
        utterance.lang = cleanLang;
        utterance.voice = genuineVoice;
        utterance.rate = 0.95;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          setIsSpeaking(true);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          if (onEndCallback) onEndCallback();
        };

        utterance.onerror = (e) => {
          console.warn('[useSpeechSynthesis] Utterance error, falling back to backend TTS:', e);
          setIsSpeaking(false);
          playAudioFallback(text, cleanLang, onEndCallback);
        };

        synthRef.current.speak(utterance);
        return;
      } catch (err) {
        console.warn('[useSpeechSynthesis] Browser utterance exception, falling back to audio:', err);
      }
    }

    // If no genuine voice exists for this language (e.g. Telugu on standard Windows machines),
    // automatically stream crystal-clear audio from the backend TTS proxy!
    playAudioFallback(text, cleanLang, onEndCallback);
  }, [findGenuineVoice, playAudioFallback]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch (_) {}
    }
    if (synthRef.current) {
      try {
        synthRef.current.cancel();
      } catch (_) {}
    }
    setIsSpeaking(false);
  }, []);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
    voices
  };
}
