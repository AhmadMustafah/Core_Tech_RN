import React, { useCallback } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setThemeMode } from '@/redux/slices/themeSlice';
import { storage } from '@/utils/storage';
import { settingsService } from '@/services/settingsService';
import { STORAGE_KEYS } from '@/constants';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import type { ThemeMode } from '@/types';
import { spacing } from '@/theme';
import { SettingsChoiceRow, SettingsHint, SettingsSection } from './settingsUi';

export const ThemeSettingsScreen: React.FC = () => {
  const { colors } = useAppTheme();
  const { t } = useLocalization();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.theme.mode);

  const handleThemeChange = useCallback(
    async (mode: ThemeMode) => {
      if (mode === themeMode) {
        return;
      }
      dispatch(setThemeMode(mode));
      await storage.setItem(STORAGE_KEYS.THEME_MODE, mode);
      settingsService.update({ themeMode: mode }).catch(() => undefined);
    },
    [dispatch, themeMode],
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <SettingsHint>{t('settings.themeHint')}</SettingsHint>
      <SettingsSection>
        <SettingsChoiceRow
          icon="white-balance-sunny"
          title={t('settings.bright')}
          description={t('settings.brightDesc')}
          selected={themeMode === 'light'}
          onPress={() => handleThemeChange('light')}
        />
        <SettingsChoiceRow
          icon="moon-waning-crescent"
          title={t('settings.dark')}
          description={t('settings.darkDesc')}
          selected={themeMode === 'dark'}
          last
          onPress={() => handleThemeChange('dark')}
        />
      </SettingsSection>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
});
