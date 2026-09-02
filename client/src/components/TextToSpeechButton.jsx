import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export function TextToSpeechButton({ text, label, size = 'sm', className = '' }) {
  const { currentLang, t } = useTranslation();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
    }
  }, []);

  const handleToggleSpeak = () => {
    if (!isSupported || !text) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Cancel any previous utterances
    window.speechSynthesis.cancel();

    const cleanText = typeof text === 'string' ? text.replace(/[#*_`]/g, '') : String(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const targetLocale = currentLang?.speechLocale || 'en-IN';
    utterance.lang = targetLocale;
    utterance.rate = 0.95; // Slightly measured pace for civic clarity

    // Try finding matching voice for language
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(v => v.lang === targetLocale || v.lang.startsWith(targetLocale.split('-')[0]));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!isSupported) return null;

  const btnLabel = label || (isSpeaking ? t('citizen.stopListen') : t('citizen.listen'));

  return (
    <button
      type="button"
      onClick={handleToggleSpeak}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
        isSpeaking
          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 animate-pulse'
          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:text-white'
      } ${className}`}
      title={isSpeaking ? 'Stop speaking' : `Read aloud in ${currentLang?.nativeName || 'selected language'}`}
      aria-label={btnLabel}
    >
      {isSpeaking ? (
        <VolumeX className="w-3.5 h-3.5 text-cyan-400" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
      )}
      <span>{btnLabel}</span>
    </button>
  );
}
