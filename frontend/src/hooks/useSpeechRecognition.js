import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useSpeechRecognition
 * Production-ready Web Speech API hook with truthful error handling.
 * Never fakes speech recognition when it didn't happen.
 */
export function useSpeechRecognition({ defaultLang = 'te-IN' } = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null); // 'not-allowed', 'no-speech', 'unsupported', etc.

  const recognitionRef = useRef(null);
  const isManuallyStoppedRef = useRef(false);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false; // turn-by-turn for precise utterance capture
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;
      } catch (err) {
        console.warn('SpeechRecognition initialization warning:', err);
        setIsSupported(false);
      }
    } else {
      setIsSupported(false);
      setErrorCode('unsupported');
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, []);

  const startListening = useCallback((langCode = defaultLang) => {
    setError(null);
    setErrorCode(null);
    setInterimTranscript('');
    isManuallyStoppedRef.current = false;

    if (!recognitionRef.current) {
      setError('Speech recognition is not supported in this browser.');
      setErrorCode('unsupported');
      return;
    }

    try {
      recognitionRef.current.lang = langCode;
      
      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setError(null);
        setErrorCode(null);
      };

      recognitionRef.current.onresult = (event) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            finalStr += item[0].transcript;
          } else {
            interimStr += item[0].transcript;
          }
        }

        if (finalStr) {
          setTranscript((prev) => {
            const combined = prev ? `${prev} ${finalStr}` : finalStr;
            return combined.trim();
          });
        }
        setInterimTranscript(interimStr);
      };

      recognitionRef.current.onerror = (event) => {
        console.warn('Speech recognition error event:', event.error);
        setIsListening(false);
        setErrorCode(event.error);

        switch (event.error) {
          case 'not-allowed':
          case 'service-not-allowed':
            setError('Microphone access was denied. Please allow microphone permissions.');
            break;
          case 'no-speech':
            setError('No voice detected. Please speak closer to the microphone.');
            break;
          case 'audio-capture':
            setError('No microphone found on your device.');
            break;
          case 'network':
            setError('Speech recognition network error. Please check your internet connection.');
            break;
          default:
            setError(`Speech recognition encountered an issue: ${event.error}`);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current.start();
    } catch (err) {
      console.warn('Start listening exception:', err);
      // Sometimes start() throws if already started
      if (err.name !== 'InvalidStateError') {
        setError(err.message || 'Failed to start microphone.');
        setIsListening(false);
      }
    }
  }, [defaultLang]);

  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setErrorCode(null);
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    setTranscript,
    interimTranscript,
    error,
    errorCode,
    startListening,
    stopListening,
    resetTranscript
  };
}
