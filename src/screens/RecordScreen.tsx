import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Vibration,
  Alert,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { filterFillerWords } from '../utils/textProcessor';
import { useAppContext } from '../context/AppContext';

// 顏色常數
const COLORS = {
  bg: '#0f0e17',
  surface: '#1a1a2e',
  primary: '#7b5ea7',
  primaryLight: '#a78bda',
  accent: '#ff8906',
  text: '#fffffe',
  textMuted: '#a7a9be',
  error: '#ef4565',
  success: '#4caf50',
  border: '#2d2d44',
};

function WaveBar({ index, isActive }: { index: number; isActive: boolean }) {
  const animation = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (isActive) {
      const delay = index * 80;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(animation, {
            toValue: 1,
            duration: 300 + Math.random() * 200,
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: 0.2,
            duration: 300 + Math.random() * 200,
            useNativeDriver: true,
          }),
        ])
      );
      const timeout = setTimeout(() => loop.start(), delay);
      return () => {
        clearTimeout(timeout);
        loop.stop();
      };
    } else {
      Animated.timing(animation, {
        toValue: 0.3,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isActive, index]);

  return (
    <Animated.View
      style={[
        styles.waveBar,
        {
          transform: [{ scaleY: animation }],
          backgroundColor: isActive ? COLORS.primaryLight : COLORS.border,
        },
      ]}
    />
  );
}

export default function RecordScreen() {
  const {
    state,
    transcript,
    interimTranscript,
    error,
    duration,
    isNearLimit,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const { settings, addHistory } = useAppContext();
  const [displayText, setDisplayText] = useState('');
  const [filteredText, setFilteredText] = useState('');
  const [copyToast, setCopyToast] = useState(false);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isListening = state === 'listening';

  // 當辨識完成時處理文字，並自動複製到剪貼簿
  useEffect(() => {
    if (transcript) {
      const processed = settings.fillerFilterEnabled
        ? filterFillerWords(transcript)
        : transcript;
      setDisplayText(transcript);
      setFilteredText(processed);

      // 自動複製到剪貼簿
      const textToCopy = settings.fillerFilterEnabled ? processed : transcript;
      Clipboard.setString(textToCopy);

      // 儲存到歷史記錄
      addHistory({
        originalText: transcript,
        filteredText: processed,
        timestamp: Date.now(),
        duration,
      });

      // 顯示 Toast 提示
      setCopyToast(true);
      if (toastTimeout.current) clearTimeout(toastTimeout.current);
      toastTimeout.current = setTimeout(() => setCopyToast(false), 2500);
      Vibration.vibrate([0, 50, 50, 50]);
    }
  }, [transcript, settings.fillerFilterEnabled]);

  // 格式化時間
  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleMicPress = async () => {
    if (isListening) {
      stopListening();
      Vibration.vibrate(50);
    } else {
      resetTranscript();
      setDisplayText('');
      setFilteredText('');
      await startListening();
      Vibration.vibrate(50);
    }
  };

  const handleCopy = async () => {
    const textToCopy = settings.fillerFilterEnabled ? filteredText : displayText;
    if (!textToCopy) return;

    Clipboard.setString(textToCopy);

    // 儲存到歷史記錄
    await addHistory({
      originalText: displayText,
      filteredText: filteredText,
      timestamp: Date.now(),
      duration,
    });

    // 顯示 Toast
    setCopyToast(true);
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setCopyToast(false), 2500);
    Vibration.vibrate([0, 50, 50, 50]);
  };

  const currentDisplayText = settings.fillerFilterEnabled && filteredText
    ? filteredText
    : displayText;

  const showingText = isListening ? interimTranscript : currentDisplayText;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 標題 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>語音輸入</Text>
        {isListening && (
          <View style={styles.recordingBadge}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingBadgeText}>錄音中</Text>
          </View>
        )}
      </View>

      {/* 計時器 */}
      <View style={styles.timerContainer}>
        <Text style={[styles.timer, isListening && styles.timerActive]}>
          {formatDuration(duration)}
        </Text>
        {isNearLimit && (
          <Text style={styles.limitWarning}>⚠ 接近 60 秒上限</Text>
        )}
      </View>

      {/* 波形動畫 */}
      <View style={styles.waveContainer}>
        {Array.from({ length: 20 }).map((_, i) => (
          <WaveBar key={i} index={i} isActive={isListening} />
        ))}
      </View>

      {/* 錄音按鈕 */}
      <View style={styles.micContainer}>
        <TouchableOpacity
          style={[
            styles.micButton,
            isListening && styles.micButtonActive,
          ]}
          onPress={handleMicPress}
          activeOpacity={0.8}
        >
          <Text style={styles.micIcon}>{isListening ? '⏹' : '🎙'}</Text>
        </TouchableOpacity>
        <Text style={styles.micHint}>
          {isListening ? '點擊停止錄音' : '點擊開始錄音'}
        </Text>
      </View>

      {/* 錯誤訊息 */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠ {error}</Text>
        </View>
      )}

      {/* 文字結果 */}
      <View style={styles.resultContainer}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultLabel}>辨識結果</Text>
          {settings.fillerFilterEnabled && filteredText && filteredText !== displayText && (
            <Text style={styles.filteredBadge}>已過濾贅詞</Text>
          )}
        </View>
        <ScrollView
          style={styles.resultScroll}
          contentContainerStyle={styles.resultScrollContent}
        >
          {showingText ? (
            <Text style={[styles.resultText, isListening && styles.resultTextInterim]}>
              {showingText}
            </Text>
          ) : (
            <Text style={styles.resultPlaceholder}>
              {isListening ? '聆聽中...' : '請點擊上方麥克風開始錄音'}
            </Text>
          )}
        </ScrollView>

        {/* 複製按鈕 */}
        {currentDisplayText && !isListening && (
          <TouchableOpacity
            style={styles.copyButton}
            onPress={handleCopy}
            activeOpacity={0.8}
          >
            <Text style={styles.copyButtonText}>📋 複製到剪貼簿</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Toast 通知 */}
      {copyToast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓ 已複製並儲存到歷史記錄</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  recordingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error + '33',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    marginRight: 6,
  },
  recordingBadgeText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  timer: {
    fontSize: 32,
    fontWeight: '300',
    color: COLORS.textMuted,
    fontVariant: ['tabular-nums'],
  },
  timerActive: {
    color: COLORS.primaryLight,
  },
  limitWarning: {
    color: COLORS.accent,
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    paddingHorizontal: 20,
    gap: 4,
  },
  waveBar: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  micContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  micButton: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  micButtonActive: {
    backgroundColor: COLORS.error,
    shadowColor: COLORS.error,
  },
  micIcon: {
    fontSize: 36,
  },
  micHint: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 10,
  },
  errorContainer: {
    marginHorizontal: 20,
    padding: 12,
    backgroundColor: COLORS.error + '22',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
  },
  resultContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  filteredBadge: {
    fontSize: 11,
    color: COLORS.success,
    backgroundColor: COLORS.success + '22',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  resultScroll: {
    flex: 1,
  },
  resultScrollContent: {
    flexGrow: 1,
  },
  resultText: {
    fontSize: 17,
    color: COLORS.text,
    lineHeight: 26,
  },
  resultTextInterim: {
    color: COLORS.textMuted,
  },
  resultPlaceholder: {
    fontSize: 15,
    color: COLORS.border,
    textAlign: 'center',
    marginTop: 20,
  },
  copyButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  copyButtonText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    backgroundColor: COLORS.success,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  toastText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
