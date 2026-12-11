import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VoiceInputButton({ onTranscript, disabled = false }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!SpeechRecognition) {
      toast.error('Voice-to-text is not supported in this browser. Type your answer below.');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let chunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          chunk += `${event.results[i][0].transcript} `;
        }
      }
      if (chunk.trim()) {
        onTranscript?.(chunk.trim());
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={toggleListening}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
        listening
          ? 'border-rose-300 bg-rose-50 text-rose-700'
          : 'border-theme-border bg-white text-theme-text hover:border-brand-secondary/50 hover:bg-theme-softPurple'
      }`}
      title="Dictate your answer using microphone"
    >
      {listening ? (
        <>
          <MicOff className="h-3.5 w-3.5 animate-pulse" />
          Stop Mic
        </>
      ) : (
        <>
          <Mic className="h-3.5 w-3.5 text-brand-purple" />
          Voice Input
        </>
      )}
    </button>
  );
}
