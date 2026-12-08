import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import { isTranslationKey } from '@/localization';
import { borderRadius, spacing } from '@/theme';
import { IndeterminateBar } from './IndeterminateBar';

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message,
  fullScreen = true,
}) => {
  const { colors } = useAppTheme();
  const { t, directionStyle } = useLocalization();
  const text = message
    ? isTranslationKey(message)
      ? t(message)
      : message
    : t('common.loading');

  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        { backgroundColor: colors.background },
      ]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
        <IndeterminateBar visible />
        <Text
          variant="bodyMedium"
          style={[styles.message, { color: colors.textSecondary }, directionStyle]}>
          {text}
        </Text>
        <View style={styles.skeletonBlock}>
          <View style={[styles.skel, { backgroundColor: colors.surfaceVariant, width: '72%' }]} />
          <View style={[styles.skel, { backgroundColor: colors.surfaceVariant, width: '54%' }]} />
          <View style={[styles.skel, { backgroundColor: colors.surfaceVariant, width: '88%' }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  fullScreen: {
    flex: 1,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: spacing.lg,
  },
  message: {
    marginTop: spacing.md,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  skeletonBlock: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  skel: {
    height: 10,
    borderRadius: 6,
  },
});
