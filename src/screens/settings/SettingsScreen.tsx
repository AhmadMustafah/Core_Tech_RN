import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useAppSelector } from '@/redux/hooks';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import type { ProfileStackParamList } from '@/types/navigation';
import { spacing, typography } from '@/theme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Settings'>;

const PRESS_SPRING = { damping: 18, stiffness: 380, mass: 0.35 };

type SettingsLinkProps = {
  icon: string;
  title: string;
  description: string;
  value?: string;
  onPress: () => void;
  divided?: boolean;
};

const SettingsLink: React.FC<SettingsLinkProps> = ({
  icon,
  title,
  description,
  value,
  onPress,
  divided,
}) => {
  const { colors } = useAppTheme();
  const { directionalIconStyle, directionStyle } = useLocalization();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View>
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={onPress}
          onPressIn={() => {
            scale.value = withSpring(0.985, PRESS_SPRING);
          }}
          onPressOut={() => {
            scale.value = withSpring(1, PRESS_SPRING);
          }}
          android_ripple={{ color: colors.primaryMuted }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.link, pressed && { backgroundColor: colors.primaryMuted }]}>
          <View style={[styles.iconWell, { backgroundColor: colors.primaryMuted }]}>
            <Icon source={icon} size={18} color={colors.primary} />
          </View>
          <View style={styles.linkCopy}>
            <Text numberOfLines={1} style={[styles.linkTitle, { color: colors.text }, directionStyle]}>
              {title}
            </Text>
            <Text
              numberOfLines={2}
              style={[styles.linkDescription, { color: colors.textSecondary }, directionStyle]}>
              {description}
            </Text>
          </View>
          <View style={styles.linkTrail}>
            {value ? (
              <Text numberOfLines={1} style={[styles.linkValue, { color: colors.primary }]}>
                {value}
              </Text>
            ) : null}
            <View style={directionalIconStyle}>
              <Icon source="chevron-right" size={18} color={colors.textMuted} />
            </View>
          </View>
        </Pressable>
      </Animated.View>
      {divided ? (
        <View style={[styles.rule, { backgroundColor: colors.borderLight }]} />
      ) : null}
    </View>
  );
};

const SettingsGroup: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  const { colors } = useAppTheme();
  const { isRTL, directionStyle } = useLocalization();

  return (
    <View style={styles.group}>
      <Text
        style={[
          styles.groupLabel,
          directionStyle,
          { color: colors.textMuted, letterSpacing: isRTL ? 0 : 1.15 },
        ]}>
        {title}
      </Text>
      <View>{children}</View>
    </View>
  );
};

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useAppTheme();
  const { t, directionStyle } = useLocalization();
  const themeMode = useAppSelector(state => state.theme.mode);
  const language = useAppSelector(state => state.settings.language);
  const company = useAppSelector(state => state.auth.user?.company);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <Text style={[styles.subtitle, { color: colors.textSecondary }, directionStyle]}>
        {t('settings.centerSubtitle')}
      </Text>

      <SettingsGroup title={t('settings.section.workspace')}>
        <SettingsLink
          icon="office-building-outline"
          title={t('settings.companyInformation')}
          description={t('settings.companyInformationDesc')}
          value={company || undefined}
          onPress={() => navigation.navigate('AccountSettings')}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.appearance')}>
        <SettingsLink
          icon="theme-light-dark"
          title={t('settings.theme')}
          description={t('settings.themeDesc')}
          value={themeMode === 'dark' ? t('settings.dark') : t('settings.bright')}
          onPress={() => navigation.navigate('ThemeSettings')}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.preferences')}>
        <SettingsLink
          icon="translate"
          title={t('settings.language')}
          description={t('settings.languageDesc')}
          value={language === 'ur' ? t('settings.urdu') : t('settings.english')}
          onPress={() => navigation.navigate('LanguageSettings')}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.notifications')}>
        <SettingsLink
          icon="bell-outline"
          title={t('settings.notificationPreferences')}
          description={t('settings.notificationsHubDesc')}
          onPress={() => navigation.navigate('NotificationSettings')}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.support')}>
        <SettingsLink
          icon="lifebuoy"
          title={t('settings.helpSupport')}
          description={t('settings.aboutSupportDesc')}
          divided
          onPress={() => navigation.navigate('AboutSupport')}
        />
        <SettingsLink
          icon="information-outline"
          title={t('settings.aboutCoreTech')}
          description={t('common.appTagline')}
          onPress={() => navigation.navigate('AboutApp')}
        />
      </SettingsGroup>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  subtitle: {
    ...(typography.bodySmall as object),
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  group: {
    marginBottom: spacing.md + 2,
  },
  groupLabel: {
    ...(typography.label as object),
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    minHeight: 60,
  },
  iconWell: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkCopy: {
    flex: 1,
    minWidth: 0,
  },
  linkTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  linkDescription: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },
  linkTrail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    maxWidth: '34%',
    flexShrink: 1,
  },
  linkValue: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    flexShrink: 1,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    marginStart: spacing.lg + 32 + spacing.md,
    marginEnd: spacing.lg,
  },
});
