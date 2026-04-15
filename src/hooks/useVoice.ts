import { useState, useEffect, useCallback, useRef } from 'react';

interface VoiceOptions {
  onResult?: (text: string) => void;
  onEnd?: () => void;
  language?: string;
}

export const useVoice = (options: VoiceOptions = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  const isStartedRef = useRef(false);
  const synthesisRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = options.language || 'es-ES';

      recognition.onstart = () => {
        setIsListening(true);
        isStartedRef.current = true;
      };
      
      recognition.onend = () => {
        setIsListening(false);
        isStartedRef.current = false;
        if (options.onEnd) options.onEnd();
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        isStartedRef.current = false;
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);
        if (finalTranscript && options.onResult) {
          options.onResult(finalTranscript.trim());
        }
      };

      recognitionRef.current = recognition;
    }
  }, [options.language]);

  const startListening = useCallback(() => {
    // Safari requirement: initialize synthesis on user gesture
    if (synthesisRef.current.paused) {
      synthesisRef.current.resume();
    }
    
    if (recognitionRef.current && !isStartedRef.current) {
      try {
        isStartedRef.current = true;
        recognitionRef.current.start();
      } catch (e) {
        // If it's already started, we just catch it and update our ref
        if (e instanceof Error && e.message.includes('already started')) {
          isStartedRef.current = true;
          setIsListening(true);
        } else {
          console.error('Recognition error:', e);
          isStartedRef.current = false;
        }
      }
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isStartedRef.current) {
      try {
        recognitionRef.current.stop();
        isStartedRef.current = false;
      } catch (e) {
        console.error('Stop recognition error:', e);
      }
    }
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    // Cancel any ongoing speech
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.language || 'es-ES';
    utterance.rate = 1.0;
    utterance.pitch = 1.1; // Slightly higher pitch for a friendlier tone

    if (onEnd) {
      utterance.onend = onEnd;
    }

    synthesisRef.current.speak(utterance);
  }, [options.language]);

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    speak,
    setTranscript
  };
};
