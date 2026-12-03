import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export type SpeechLanguage = 'en-TZ' | 'sw-TZ';

type SpeechResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
};

type SpeechErrorEvent = {
  error: string;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

type SpeechTextInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onTranscript?: (transcript: string) => void;
  enabled?: boolean;
  language: SpeechLanguage;
  inputClassName: string;
  type?: 'text' | 'number';
  min?: number;
  placeholder?: string;
  ariaLabel: string;
  list?: string;
  onError: (message: string) => void;
};

function getSpeechErrorMessage(error: string) {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access was denied. Allow microphone access in your browser and try again.';
    case 'no-speech':
      return 'No speech was detected. Try speaking again.';
    case 'audio-capture':
      return 'No microphone was found. Connect a microphone and try again.';
    case 'network':
      return 'The speech recognition service is unavailable. Check your connection and try again.';
    default:
      return 'Speech recognition failed. Try again.';
  }
}

export default function SpeechTextInput({
  id,
  value,
  onChange,
  onTranscript,
  enabled = true,
  language,
  inputClassName,
  type = 'text',
  min,
  placeholder,
  ariaLabel,
  list,
  onError,
}: SpeechTextInputProps) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => () => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    }
  }, []);

  const toggleListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const SpeechRecognition = (window as SpeechWindow).SpeechRecognition
      ?? (window as SpeechWindow).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError('Speech recognition is not supported in this browser. Try a recent version of Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, index) => {
        const result = event.results[index];
        return index >= event.resultIndex && result.isFinal ? result[0].transcript.trim() : '';
      }).filter(Boolean).join(' ');

      if (transcript) {
        if (onTranscript) {
          onTranscript(transcript);
        } else {
          const currentValue = valueRef.current;
          const separator = currentValue && !/\s$/.test(currentValue) ? ' ' : '';
          onChange(`${currentValue}${separator}${transcript}`);
        }
      }
    };
    recognition.onerror = (event) => onError(getSpeechErrorMessage(event.error));
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setListening(false);
      onError('Could not start speech recognition. Check microphone access and try again.');
    }
  };

  return (
    <div className="flex min-w-0 items-center gap-1">
      <input
        id={id}
        type={type}
        min={min}
        className={`${inputClassName} min-w-0 flex-1`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        list={list}
      />
      {enabled && (
        <button
          type="button"
          className={`shrink-0 rounded-lg border p-2 transition-colors ${listening ? 'border-red-200 bg-red-50 text-red-700' : 'border-slate-200 bg-white text-slate-500 hover:bg-blue-50 hover:text-blue-700'}`}
          onClick={toggleListening}
          aria-label={`${listening ? 'Stop' : 'Start'} dictation for ${ariaLabel}`}
          aria-pressed={listening}
          title={`${listening ? 'Stop' : 'Start'} dictation`}
        >
          {listening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
      )}
    </div>
  );
}
