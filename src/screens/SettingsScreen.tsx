import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';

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

// 過濾的贅詞清單（展示用）
const FILLER_EXAMPLES = [
  '嗯、啊、喔、哦、呃',
  '那個、就是、然後',
  '就是說、我的意思是說',
  '重複詞（對對對 → 對）',
];

function SettingRow({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description && (
          <Text style={styles.settingDesc}>{description}</Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.border, true: COLORS.primary }}
        thumbColor={value ? COLORS.primaryLight : COLORS.textMuted}
        ios_backgroundColor={COLORS.border}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings, history, clearAllHistory } = useAppContext();

  const handleClearHistory = () => {
    if (history.length === 0) {
      Alert.alert('提示', '目前沒有歷史記錄');
      return;
    }
    Alert.alert(
      '清除歷史記錄',
      `確定要清除全部 ${history.length} 筆記錄嗎？此操作無法復原。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: clearAllHistory,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>設定</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 語音辨識設定 */}
        <Text style={styles.sectionTitle}>語音辨識</Text>
        <View style={styles.card}>
          <SettingRow
            label="贅詞過濾"
            description="自動過濾語氣詞、填充詞與重複詞"
            value={settings.fillerFilterEnabled}
            onValueChange={(v) => updateSettings({ fillerFilterEnabled: v })}
          />
        </View>

        {/* 過濾清單說明 */}
        {settings.fillerFilterEnabled && (
          <View style={styles.fillerListCard}>
            <Text style={styles.fillerListTitle}>過濾範圍</Text>
            {FILLER_EXAMPLES.map((example, i) => (
              <View key={i} style={styles.fillerItem}>
                <Text style={styles.fillerDot}>•</Text>
                <Text style={styles.fillerText}>{example}</Text>
              </View>
            ))}
          </View>
        )}

        {/* STT 說明 */}
        <Text style={styles.sectionTitle}>語音辨識引擎</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>iOS</Text>
            <Text style={styles.infoValue}>Apple Speech Framework</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Android</Text>
            <Text style={styles.infoValue}>Google Speech Recognition</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>語言</Text>
            <Text style={styles.infoValue}>中文（台灣）zh-TW</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>單次上限</Text>
            <Text style={styles.infoValue}>約 60 秒</Text>
          </View>
        </View>

        {/* 注意事項 */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>⚠ 注意事項</Text>
          <Text style={styles.noticeText}>• 語音辨識需要網路連線（iOS 離線支援有限）</Text>
          <Text style={styles.noticeText}>• 每次辨識上限約 60 秒，接近時會顯示警告</Text>
          <Text style={styles.noticeText}>• App Store 審核時需說明語音錄音用途</Text>
        </View>

        {/* 資料管理 */}
        <Text style={styles.sectionTitle}>資料管理</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>歷史記錄</Text>
            <Text style={styles.infoValue}>{history.length} 筆</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.dangerRow}
            onPress={handleClearHistory}
            activeOpacity={0.7}
          >
            <Text style={styles.dangerText}>🗑 清除所有歷史記錄</Text>
          </TouchableOpacity>
        </View>

        {/* 版本資訊 */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>語音輸入 v1.0.0</Text>
          <Text style={styles.versionSubtext}>MVP · React Native + Expo</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  settingDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  fillerListCard: {
    backgroundColor: COLORS.surface + 'aa',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fillerListTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  fillerItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  fillerDot: {
    color: COLORS.primaryLight,
    marginRight: 8,
    fontSize: 14,
  },
  fillerText: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoLabel: {
    fontSize: 15,
    color: COLORS.text,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 14,
  },
  noticeCard: {
    backgroundColor: COLORS.accent + '11',
    borderRadius: 10,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.accent + '33',
  },
  noticeTitle: {
    color: COLORS.accent,
    fontWeight: '700',
    marginBottom: 8,
    fontSize: 14,
  },
  noticeText: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 22,
  },
  dangerRow: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  dangerText: {
    color: COLORS.error,
    fontSize: 15,
    fontWeight: '500',
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: 32,
    paddingBottom: 16,
  },
  versionText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  versionSubtext: {
    color: COLORS.border,
    fontSize: 11,
    marginTop: 4,
  },
});
