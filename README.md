# 語音輸入 App

語音轉文字 MVP App，參考 Typeless 設計概念。錄音後自動透過裝置原生 STT 引擎轉換為文字，過濾贅詞後自動複製至剪貼簿。

## 功能

- **語音辨識**：使用裝置原生引擎（iOS: Apple Speech Framework、Android: Google STT），支援繁體中文（zh-TW）
- **贅詞過濾**：自動過濾語氣詞、填充詞（嗯、啊、那個、就是⋯）
- **自動複製**：辨識完成後自動複製至系統剪貼簿，並震動提示
- **歷史記錄**：保存最多 100 筆辨識結果，支援展開原始文字與刪除
- **設定頁**：贅詞過濾開關、STT 引擎說明
- **55 秒警告**：接近原生 STT 60 秒上限時提示

## 技術棧

| 項目 | 技術 |
|------|------|
| 框架 | React Native + Expo |
| 語音辨識 | expo-speech-recognition |
| 導航 | React Navigation（Bottom Tabs） |
| 狀態持久化 | AsyncStorage（@react-native-async-storage） |
| 剪貼簿 | @react-native-clipboard/clipboard |
| 語言 | TypeScript |

## 專案結構

```
src/
├── context/       # AppContext（全域狀態 + AsyncStorage）
├── screens/       # RecordScreen / HistoryScreen / SettingsScreen
├── hooks/         # 自定義 hooks
└── utils/         # textProcessor（贅詞過濾）
```

## 啟動方式

> 注意：`expo-speech-recognition` 為原生模組，需使用 Expo Dev Client 或 EAS Build，**無法在 Expo Go 執行**。

```bash
npm install

# iOS
npm run ios

# Android
npm run android
```
