import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

export type RecognitionState = 'idle' | 'listening' | 'processing' | 'error';

interface UseSpeechRecognitionResult {
  state: RecognitionState;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  duration: number;
  isNearLimit: boolean;
  startListening: () => Promise<void>;
  stopListening: () => void;
  resetTranscript: () => void;
}

const WARNING_SECONDS = 55; // 接近 60 秒上限時警告

export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const [state, setState] = useState<RecognitionState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [isNearLimit, setIsNearLimit] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // 清理計時器
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // STT 開始事件
  useSpeechRecognitionEvent('start', () => {
    setState('listening');
    setError(null);
    startTimeRef.current = Date.now();
    setDuration(0);
    setIsNearLimit(false);

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setDuration(elapsed);
      if (elapsed >= WARNING_SECONDS) {
        setIsNearLimit(true);
      }
    }, 1000);
  });

  // STT 結束事件
  useSpeechRecognitionEvent('end', () => {
    clearTimer();
    setState('idle');
    setInterimTranscript('');
  });

  // STT 辨識結果
  useSpeechRecognitionEvent('result', (event) => {
    if (event.isFinal) {
      setTranscript(event.results[0]?.transcript ?? '');
      setInterimTranscript('');
    } else {
      setInterimTranscript(event.results[0]?.transcript ?? '');
    }
  });

  // STT 錯誤事件
  useSpeechRecognitionEvent('error', (event) => {
    clearTimer();
    setState('error');

    // 根據錯誤代碼提供友善訊息
    switch (event.error) {
      case 'network':
        setError('無網路連線，請檢查網路後再試');
        break;
      case 'no-speech':
        setError('未偵測到語音，請重試');
        break;
      case 'not-allowed':
        setError('未允許麥克風或語音辨識權限');
        break;
      case 'audio-capture':
        setError('無法存取麥克風');
        break;
      case 'service-not-allowed':
        setError('語音辨識服務不可用');
        break;
      default:
        setError(`辨識失敗：${event.error}`);
    }
  });

  // 開始錄音辨識
  const startListening = useCallback(async () => {
    try {
      setError(null);
      setTranscript('');
      setInterimTranscript('');

      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) {
        setError('請允許麥克風與語音辨識權限');
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: 'zh-TW',
        interimResults: true,
        continuous: false,
        requiresOnDeviceRecognition: false,
      });
    } catch (err) {
      setError('啟動語音辨識失敗');
      setState('error');
    }
  }, []);

  // 停止錄音辨識
  const stopListening = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
    clearTimer();
  }, [clearTimer]);

  // 重設文字
  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setDuration(0);
    setIsNearLimit(false);
    setState('idle');
  }, []);

  // 元件卸載時清理
  useEffect(() => {
    return () => {
      clearTimer();
      ExpoSpeechRecognitionModule.abort();
    };
  }, [clearTimer]);

  return {
    state,
    transcript,
    interimTranscript,
    error,
    duration,
    isNearLimit,
    startListening,
    stopListening,
    resetTranscript,
  };
}
