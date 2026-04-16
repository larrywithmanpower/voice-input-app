import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import RecordScreen from './src/screens/RecordScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const COLORS = {
  bg: '#0f0e17',
  surface: '#1a1a2e',
  primary: '#7b5ea7',
  primaryLight: '#a78bda',
  text: '#fffffe',
  textMuted: '#a7a9be',
  border: '#2d2d44',
};

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.6 }}>
      {emoji}
    </Text>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarStyle: {
                backgroundColor: COLORS.surface,
                borderTopColor: COLORS.border,
                borderTopWidth: 1,
                height: Platform.OS === 'ios' ? 84 : 64,
                paddingBottom: Platform.OS === 'ios' ? 28 : 8,
                paddingTop: 8,
              },
              tabBarActiveTintColor: COLORS.primaryLight,
              tabBarInactiveTintColor: COLORS.textMuted,
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '500',
                marginTop: 2,
              },
            }}
          >
            <Tab.Screen
              name="Record"
              component={RecordScreen}
              options={{
                tabBarLabel: '錄音',
                tabBarIcon: ({ focused }) => (
                  <TabIcon emoji="🎙" focused={focused} />
                ),
              }}
            />
            <Tab.Screen
              name="History"
              component={HistoryScreen}
              options={{
                tabBarLabel: '歷史',
                tabBarIcon: ({ focused }) => (
                  <TabIcon emoji="📋" focused={focused} />
                ),
              }}
            />
            <Tab.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                tabBarLabel: '設定',
                tabBarIcon: ({ focused }) => (
                  <TabIcon emoji="⚙️" focused={focused} />
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
