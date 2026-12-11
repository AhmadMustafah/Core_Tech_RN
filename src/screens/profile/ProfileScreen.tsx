import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { LogoutConfirmModal } from '@/components/common';
import { resetToLogin } from '@/navigation/navHelpers';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import { getInitials } from '@/utils/formatters';
import type { MainShellParamList, MainTabParamList, ProfileStackParamList } from '@/types/navigation';
import { borderRadius, spacing } from '@/theme';
import { SettingsNavRow, SettingsSection } from '@/screens/settings/settingsUi';
import { logout as logoutAction } from '@/redux/slices/authSlice';

type Props = CompositeScreenProps<
  NativeStackScreenProps<ProfileStackParamList, 'ProfileHome'>,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, 'Profile'>,
    NativeStackScreenProps<MainShellParamList>
  >
>;

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout, isLoggingOut } = useAuth();
  const { colors } = useAppTheme();
  const { t, directionStyle } = useLocalization();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const goToLogin = useCallback(() => {
    resetToLogin(navigation);
  }, [navigation]);

  const closeLogout = () => {
    if (isLoggingOut) {
      return;
    }
    setLogoutVisible(false);
    setLogoutError(null);
  };

  const performLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setLogoutError(null);
    const result = await logout();
    if ('condition' in result.meta && result.meta.condition) {
      return;
    }
    if (logoutAction.rejected.match(result) && result.payload) {
      setLogoutError(String(result.payload));
    }
    setLogoutVisible(false);
    goToLogin();
  }, [goToLogin, isLoggingOut, logout]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryMuted, borderColor: colors.primary }]}>
          <Text style={[styles.initials, { color: colors.primary }]}>
            {getInitials(user?.name || t('common.user'))}
          </Text>
        </View>
        <View style={styles.headerCopy}>
          <Text numberOfLines={1} style={[styles.name, { color: colors.text }, directionStyle]}>
            {user?.name || t('common.user')}
          </Text>
          {user?.role ? (
            <Text numberOfLines={1} style={[styles.role, { color: colors.textSecondary }, directionStyle]}>
              {user.role}
            </Text>
          ) : null}
          {user?.company ? (
            <View style={styles.companyRow}>
              <Icon source="domain" size={13} color={colors.textMuted} />
              <Text numberOfLines={1} style={[styles.company, { color: colors.textMuted }, directionStyle]}>
                {user.company}
              </Text>
            </View>
          ) : null}
        </View>
        <Pressable
          onPress={() => navigation.navigate('EditProfile')}
          accessibilityRole="button"
          accessibilityLabel={t('profile.editProfile')}
          hitSlop={4}
          style={({ pressed }) => [
            styles.editButton,
            pressed && { backgroundColor: colors.primaryMuted },
          ]}>
          <Icon source="account-edit-outline" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {(user?.email || user?.phone) ? (
        <SettingsSection title={t('profile.account')}>
          {user?.email ? (
            <SettingsNavRow
              icon="email-outline"
              title={t('profile.email')}
              description={user.email}
              last={!user?.phone}
            />
          ) : null}
          {user?.phone ? (
            <SettingsNavRow
              icon="phone-outline"
              title={t('profile.phone')}
              description={user.phone}
              last
            />
          ) : null}
        </SettingsSection>
      ) : null}

      <SettingsSection title={t('profile.accountActions')}>
        <SettingsNavRow
          icon="account-group-outline"
          title={t('profile.customers')}
          onPress={() => navigation.navigate('CustomerList')}
        />
        <SettingsNavRow
          icon="truck-outline"
          title={t('profile.suppliers')}
          onPress={() => navigation.navigate('SupplierList')}
        />
        <SettingsNavRow
          icon="bell-outline"
          title={t('profile.notifications')}
          onPress={() => navigation.navigate('Notifications')}
        />
        <SettingsNavRow
          icon="cog-outline"
          title={t('profile.settings')}
          last
          onPress={() => navigation.navigate('Settings')}
        />
      </SettingsSection>

      <SettingsSection title={t('form.securitySection')}>
        <SettingsNavRow
          icon="lock-reset"
          title={t('profile.changePassword')}
          last
          onPress={() => navigation.navigate('ChangePassword')}
        />
      </SettingsSection>

      <Pressable
        onPress={() => {
          if (!isLoggingOut) {
            setLogoutError(null);
            setLogoutVisible(true);
          }
        }}
        disabled={isLoggingOut}
        style={[styles.logoutRow, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
        <View style={[styles.logoutIcon, { backgroundColor: colors.error + '16' }]}>
          <Icon source="logout" size={20} color={colors.error} />
        </View>
        <Text style={{ color: colors.error, fontWeight: '600', flex: 1 }}>{t('profile.logout')}</Text>
      </Pressable>

      <LogoutConfirmModal
        visible={logoutVisible}
        loading={isLoggingOut}
        error={logoutError}
        onCancel={closeLogout}
        onConfirm={() => {
          void performLogout();
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  role: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  company: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    gap: spacing.md,
  },
  logoutIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
