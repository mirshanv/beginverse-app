import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FormProvider } from '../src/context/FormContext';
import { colors } from '../src/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <FormProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '700' },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" options={{ title: 'VideoFlow' }} />
          <Stack.Screen name="preview" options={{ title: 'PDF Preview' }} />
          <Stack.Screen name="branding" options={{ title: 'Branding Settings' }} />
        </Stack>
      </FormProvider>
    </SafeAreaProvider>
  );
}
