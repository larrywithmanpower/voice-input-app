import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import { useAppContext, HistoryItem } from '../context/AppContext';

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

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - ts;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '剛剛';
  if (diffMins < 60) return `${diffMins} 分鐘前`;
  if (diffHours < 24) return `${diffHours} 小時前`;
  if (diffDays < 7) return `${diffDays} 天前`;

  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function formatDuration(secs: number): string {
  if (secs < 60) return `${secs}s`;
  return `${Math.floor(secs / 60)}m${secs % 60}s`;
}

interface HistoryCardProps {
  item: HistoryItem;
  onDelete: (id: string) => void;
  onCopy: (text: string) => void;
}

function HistoryCard({ item, onDelete, onCopy }: HistoryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const hasFiltered = item.filteredText && item.filteredText !== item.originalText;
  const displayText = item.filteredText || item.originalText;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.9}
    >
      {/* 卡片頂部：時間 + 時長 */}
      <View style={styles.cardMeta}>
        <Text style={styles.cardTime}>{formatTimestamp(item.timestamp)}</Text>
        <View style={styles.cardMetaRight}>
          {item.duration > 0 && (
            <Text style={styles.cardDuration}>⏱ {formatDuration(item.duration)}</Text>
          )}
          {hasFiltered && (
            <Text style={styles.filteredBadge}>已過濾</Text>
          )}
        </View>
      </View>

      {/* 內文：預覽或全文 */}
      <Text
        style={styles.cardText}
        numberOfLines={expanded ? undefined : 3}
      >
        {displayText}
      </Text>

      {/* 展開時顯示原始文字 */}
      {expanded && hasFiltered && (
        <View style={styles.originalContainer}>
          <Text style={styles.originalLabel}>原始文字</Text>
          <Text style={styles.originalText}>{item.originalText}</Text>
        </View>
      )}

      {/* 操作按鈕 */}
      {expanded && (
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.copyBtn]}
            onPress={() => onCopy(displayText)}
          >
            <Text style={styles.actionBtnText}>📋 複製</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => onDelete(item.id)}
          >
            <Text style={[styles.actionBtnText, { color: COLORS.error }]}>🗑 刪除</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function HistoryScreen() {
  const { history, deleteHistory, clearAllHistory } = useAppContext();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    Alert.alert('刪除記錄', '確定要刪除這筆記錄嗎？', [
      { text: '取消', style: 'cancel' },
      {
        text: '刪除',
        style: 'destructive',
        onPress: () => deleteHistory(id),
      },
    ]);
  };

  const handleCopy = (text: string) => {
    Clipboard.setString(text);
  };

  const handleClearAll = () => {
    if (history.length === 0) return;
    Alert.alert('清除全部', `確定要刪除全部 ${history.length} 筆記錄嗎？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '清除全部',
        style: 'destructive',
        onPress: clearAllHistory,
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>歷史記錄</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>清除全部</Text>
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🎙</Text>
          <Text style={styles.emptyText}>尚無歷史記錄</Text>
          <Text style={styles.emptySubtext}>錄音並複製後，記錄會顯示在這裡</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HistoryCard
              item={item}
              onDelete={handleDelete}
              onCopy={handleCopy}
            />
          )}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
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
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.error + '66',
  },
  clearBtnText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 12,
    color: COLORS.textMuted,
    flex: 1,
  },
  cardMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardDuration: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  filteredBadge: {
    fontSize: 10,
    color: COLORS.success,
    backgroundColor: COLORS.success + '22',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  cardText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
  },
  originalContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 8,
  },
  originalLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  originalText: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  copyBtn: {
    backgroundColor: COLORS.primary + '33',
    borderWidth: 1,
    borderColor: COLORS.primary + '66',
  },
  deleteBtn: {
    backgroundColor: COLORS.error + '22',
    borderWidth: 1,
    borderColor: COLORS.error + '44',
  },
  actionBtnText: {
    fontSize: 14,
    color: COLORS.primaryLight,
    fontWeight: '600',
  },
});
