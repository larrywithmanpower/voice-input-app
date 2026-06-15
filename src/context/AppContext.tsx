import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HistoryItem {
  id: string;
  originalText: string;
  filteredText: string;
  timestamp: number;
  duration: number; // 錄音秒數
}

interface AppSettings {
  fillerFilterEnabled: boolean;
}

interface AppContextType {
  history: HistoryItem[];
  settings: AppSettings;
  addHistory: (item: Omit<HistoryItem, 'id'>) => Promise<void>;
  deleteHistory: (id: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

const HISTORY_STORAGE_KEY = '@voice_input_history';
const SETTINGS_STORAGE_KEY = '@voice_input_settings';

const DEFAULT_SETTINGS: AppSettings = {
  fillerFilterEnabled: true,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  // 載入儲存的資料
  useEffect(() => {
    loadHistory();
    loadSettings();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.warn('載入歷史記錄失敗:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      }
    } catch (error) {
      console.warn('載入設定失敗:', error);
    }
  };

  const addHistory = useCallback(async (item: Omit<HistoryItem, 'id'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Date.now().toString(),
    };
    const newHistory = [newItem, ...history].slice(0, 100); // 最多保留 100 筆
    setHistory(newHistory);
    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.warn('儲存歷史記錄失敗:', error);
    }
  }, [history]);

  const deleteHistory = useCallback(async (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.warn('刪除歷史記錄失敗:', error);
    }
  }, [history]);

  const clearAllHistory = useCallback(async () => {
    setHistory([]);
    try {
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error) {
      console.warn('清除歷史記錄失敗:', error);
    }
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.warn('儲存設定失敗:', error);
    }
  }, [settings]);

  return (
    <AppContext.Provider value={{
      history,
      settings,
      addHistory,
      deleteHistory,
      clearAllHistory,
      updateSettings,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
