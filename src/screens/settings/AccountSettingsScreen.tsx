import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setUser } from '@/redux/slices/authSlice';
import { userService } from '@/services/userService';
import { getErrorMessage } from '@/services/api';
import type { User } from '@/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import type { ProfileStackParamList } from '@/types/navigation';
import { borderRadius, spacing } from '@/theme';
import { CustomButton, CustomInput } from '@/components/common';
import { SettingsHint, SettingsNavRow, SettingsSection } from './settingsUi';

type Props = NativeStackScreenProps<ProfileStackParamList, 'AccountSettings'>;

export const AccountSettingsScreen: React.FC<Props> = () => {
  const { colors } = useAppTheme();
  const { t } = useLocalization();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const [team, setTeam] = useState<User[]>([]);
  const [businessName, setBusinessName] = useState(user?.company || '');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyMessage, setCompanyMessage] = useState<string | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [savingCompany, setSavingCompany] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [memberError, setMemberError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const role = String(user?.role || '').toLowerCase();
  const canListUsers = role === 'admin' || role === 'manager';
  const canCreateUsers = role === 'admin';
  const canEditCompany = role === 'admin';

  const loadTeam = () => {
    if (!canListUsers) return;
    userService.getAll().then(setTeam).catch(() => setTeam([]));
  };

  useEffect(() => {
    loadTeam();
    userService
      .getBusiness()
      .then(biz => {
        if (!biz) return;
        if (biz.name) setBusinessName(biz.name);
        setCompanyEmail(biz.email ?? '');
        setCompanyPhone(biz.phone ?? '');
      })
      .catch(() => undefined);
  }, [canListUsers]);

  const saveCompany = async () => {
    const name = businessName.trim();
    if (!name || savingCompany || !canEditCompany) return;
    setCompanyError(null);
    setCompanyMessage(null);
    setSavingCompany(true);
    try {
      await userService.updateBusiness({
        name,
        email: companyEmail.trim() || undefined,
        phone: companyPhone.trim() || undefined,
      });
      if (user) {
        dispatch(setUser({ ...user, company: name }));
      }
      setCompanyMessage(t('settings.companySaved'));
    } catch (err) {
      setCompanyError(getErrorMessage(err));
    } finally {
      setSavingCompany(false);
    }
  };

  const addMember = async () => {
    if (saving) return;
    setMemberError(null);
    setSaving(true);
    try {
      await userService.create({
        name: memberName.trim(),
        email: memberEmail.trim(),
        password: memberPassword,
        role: 'staff',
      });
      setMemberName('');
      setMemberEmail('');
      setMemberPassword('');
      loadTeam();
    } catch (err) {
      setMemberError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <SettingsHint>{t('settings.companyInformationDesc')}</SettingsHint>
      <View style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {companyError ? (
          <Text style={{ color: colors.error, marginBottom: spacing.sm }}>{companyError}</Text>
        ) : null}
        {companyMessage ? (
          <Text style={{ color: colors.success, marginBottom: spacing.sm }}>{companyMessage}</Text>
        ) : null}
        <CustomInput
          label={t('auth.company')}
          value={businessName}
          onChangeText={value => {
            setBusinessName(value);
            setCompanyMessage(null);
            setCompanyError(null);
          }}
          editable={canEditCompany}
        />
        <CustomInput
          label={t('auth.email')}
          value={companyEmail}
          onChangeText={value => {
            setCompanyEmail(value);
            setCompanyMessage(null);
            setCompanyError(null);
          }}
          keyboardType="email-address"
          editable={canEditCompany}
        />
        <CustomInput
          label={t('auth.phone')}
          value={companyPhone}
          onChangeText={value => {
            setCompanyPhone(value);
            setCompanyMessage(null);
            setCompanyError(null);
          }}
          keyboardType="phone-pad"
          editable={canEditCompany}
        />
        {canEditCompany ? (
          <CustomButton
            title={t('common.update')}
            onPress={saveCompany}
            loading={savingCompany}
            disabled={!businessName.trim()}
            fullWidth
          />
        ) : null}
      </View>

      {canCreateUsers ? (
        <SettingsSection title={t('users.addMember')}>
          <View style={styles.invite}>
            {memberError ? (
              <Text style={{ color: colors.error, marginBottom: spacing.sm }}>{memberError}</Text>
            ) : null}
            <CustomInput label={t('auth.fullName')} value={memberName} onChangeText={setMemberName} />
            <CustomInput
              label={t('auth.email')}
              value={memberEmail}
              onChangeText={setMemberEmail}
              keyboardType="email-address"
            />
            <CustomInput
              label={t('users.password')}
              value={memberPassword}
              onChangeText={setMemberPassword}
              secureTextEntry
            />
            <CustomButton
              title={t('users.addMember')}
              onPress={addMember}
              loading={saving}
              disabled={!memberName.trim() || !memberEmail.trim() || memberPassword.length < 6}
              fullWidth
            />
          </View>
        </SettingsSection>
      ) : null}

      {canListUsers && team.length > 0 ? (
        <SettingsSection title={t('settings.team')}>
          {team.map((member, index) => (
            <SettingsNavRow
              key={member.id}
              icon="account-outline"
              title={member.name}
              description={`${member.email} · ${member.role || ''}`}
              last={index === team.length - 1}
            />
          ))}
        </SettingsSection>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
  form: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm + 4,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  invite: {
    padding: spacing.md,
  },
});
