import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from '../i18n/LanguageContext';

export function useVoiceInput(onResultCallback) {
  const { currentLang, t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef(null);

  // Check Web Speech API support
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      window.mozSpeechRecognition ||
      window.msSpeechRecognition;

    if (SpeechRecognition) {
      setIsSupported(true);
    } else {
      setIsSupported(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.warn('SpeechRecognition stop error:', e);
      }
      setIsListening(false);
    }
  }, []);

  const startListening = useCallback(() => {
    setErrorMessage('');
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      window.mozSpeechRecognition ||
      window.msSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage(t('citizen.voiceUnsupported'));
      return;
    }

    try {
      // Abort any existing instance
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = true;
      recognition.interimResults = true;
      
      // Use the mapped Indian locale for the current language
      recognition.lang = currentLang?.speechLocale || 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMessage('');
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          }
        }

        if (finalTranscript && onResultCallback) {
          onResultCallback(finalTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage(t('citizen.voiceError'));
        } else if (event.error === 'no-speech') {
          // Keep listening or allow user to try again
        } else {
          setErrorMessage(`Voice recognition notice: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error('Failed to start SpeechRecognition:', err);
      setErrorMessage(t('citizen.voiceError'));
      setIsListening(false);
    }
  }, [currentLang, t, onResultCallback]);

  // Clean up on unmount or language change
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, [currentLang]);

  return {
    isListening,
    isSupported,
    errorMessage,
    startListening,
    stopListening,
    currentSpeechLocale: currentLang?.speechLocale || 'en-IN'
  };
}
