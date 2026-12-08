import React, { useEffect, useMemo } from 'react';
import { StatusBar, View, StyleSheet } from 'react-native';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from '@/redux/store';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigationRef, resetToAuth } from '@/navigation/navigationRef';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { loadThemePreferences } from '@/redux/slices/themeSlice';
import { loadSettingsPreferences, syncRemoteSettings } from '@/redux/slices/settingsSlice';
import { forceLogout } from '@/redux/slices/authSlice';
import { beginRequest, endRequest } from '@/redux/slices/loadingSlice';
import { bindLoadingBridge } from '@/services/loadingBridge';
import { onSessionInvalid } from '@/services/sessionEvents';
import { tokenStorage } from '@/utils/storage';
import { applyLayoutDirection, isRtlLanguage } from '@/localization';
import { getThemeColors, borderRadius } from '@/theme';
import { AppProgressBar, ErrorBoundary } from '@/components/common';
import { useIdleSession } from '@/hooks/useIdleSession';
import { useLocalization } from '@/hooks/useLocalization';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.theme.mode);
  const themeHydrated = useAppSelector(state => state.theme.hydrated);
  const language = useAppSelector(state => state.settings.language);
  const settingsHydrated = useAppSelector(state => state.settings.hydrated);
  const isRTL = isRtlLanguage(language);
  const isDark = themeMode === 'dark';
  const colors = useMemo(() => getThemeColors(isDark), [isDark]);
  const { t } = useLocalization();
  useIdleSession();

  useEffect(() => {
    bindLoadingBridge(
      () => store.dispatch(beginRequest()),
      () => store.dispatch(endRequest()),
    );
  }, []);

  useEffect(() => {
    return onSessionInvalid(() => {
      tokenStorage.clearTokens().finally(() => {
        dispatch(forceLogout());
        resetToAuth();
      });
    });
  }, [dispatch]);

  useEffect(() => {
    dispatch(loadThemePreferences());
    dispatch(loadSettingsPreferences());
  }, [dispatch]);

  useEffect(() => {
    if (themeHydrated && settingsHydrated) {
      dispatch(syncRemoteSettings());
    }
  }, [dispatch, themeHydrated, settingsHydrated]);

  useEffect(() => {
    if (settingsHydrated) {
      applyLayoutDirection(language);
    }
  }, [language, settingsHydrated]);

  const paperTheme = useMemo(
    () => ({
      ...(isDark ? MD3DarkTheme : MD3LightTheme),
      roundness: borderRadius.md,
      colors: {
        ...(isDark ? MD3DarkTheme.colors : MD3LightTheme.colors),
        primary: colors.primary,
        onPrimary: colors.onPrimary,
        secondary: colors.secondary,
        background: colors.background,
        surface: colors.surface,
        surfaceVariant: colors.surfaceVariant,
        error: colors.error,
        onSurface: colors.text,
        onSurfaceVariant: colors.textSecondary,
        outline: colors.border,
        outlineVariant: colors.borderLight,
        backdrop: colors.overlay,
      },
    }),
    [isDark, colors],
  );

  const navTheme = useMemo(
    () => ({
      ...(isDark ? DarkTheme : DefaultTheme),
      colors: {
        ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
      },
    }),
    [isDark, colors],
  );

  if (!themeHydrated || !settingsHydrated) {
    return <View style={[styles.root, { backgroundColor: colors.drawerHeader }]} />;
  }

  return (
    <View style={[styles.root, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      <PaperProvider theme={paperTheme}>
        <ErrorBoundary
          fallbackTitle={t('common.crashTitle')}
          fallbackMessage={t('common.crashMessage')}
          retryLabel={t('common.tryAgain')}>
          <NavigationContainer
            ref={navigationRef}
            theme={navTheme}
            direction={isRTL ? 'rtl' : 'ltr'}>
            <StatusBar
              barStyle={isDark ? 'light-content' : 'dark-content'}
              backgroundColor={colors.surface}
            />
            <RootNavigator />
            <AppProgressBar />
          </NavigationContainer>
        </ErrorBoundary>
      </PaperProvider>
    </View>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
