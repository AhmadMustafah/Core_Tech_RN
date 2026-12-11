import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, Switch, Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import { borderRadius, spacing, typography } from '@/theme';

const PRESS_SPRING = { damping: 18, stiffness: 380, mass: 0.35 };

const useRowPress = (disabled?: boolean) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    if (disabled) {
      return;
    }
    scale.value = withSpring(0.985, PRESS_SPRING);
  };

  const onPressOut = () => {
    scale.value = withSpring(1, PRESS_SPRING);
  };

  return { animatedStyle, onPressIn, onPressOut };
};

export const SettingsSection: React.FC<{
  title?: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  const { colors } = useAppTheme();

  return (
    <View style={styles.sectionWrap}>
      {title ? (
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>{title}</Text>
      ) : null}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {children}
      </View>
    </View>
  );
};

export const SettingsHint: React.FC<{ children: string }> = ({ children }) => {
  const { colors } = useAppTheme();
  const { directionStyle } = useLocalization();
  return (
    <Text style={[styles.hint, { color: colors.textSecondary }, directionStyle]}>{children}</Text>
  );
};

type RowBaseProps = {
  icon: string;
  title: string;
  description?: string;
  last?: boolean;
};

export const SettingsNavRow: React.FC<
  RowBaseProps & {
    onPress?: () => void;
    value?: string;
  }
> = ({ icon, title, description, value, last, onPress }) => {
  const { colors } = useAppTheme();
  const { directionalIconStyle } = useLocalization();
  const interactive = Boolean(onPress);
  const { animatedStyle, onPressIn, onPressOut } = useRowPress(!interactive);

  const content = (
    <>
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceVariant }]}>
        <Icon source={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <Text
          variant="bodyLarge"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ color: colors.text, fontWeight: '600' }}>
          {title}
        </Text>
        {description ? (
          <Text
            variant="bodySmall"
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{ color: colors.textSecondary, marginTop: 2 }}>
            {description}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="labelLarge" numberOfLines={1} style={[styles.value, { color: colors.primary }]}>
          {value}
        </Text>
      ) : null}
      {interactive ? (
        <View style={directionalIconStyle}>
          <Icon source="chevron-right" size={20} color={colors.textMuted} />
        </View>
      ) : null}
    </>
  );

  return (
    <>
      {interactive ? (
        <Animated.View style={animatedStyle}>
          <Pressable
            onPress={onPress}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            android_ripple={{ color: colors.primaryMuted }}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.primaryMuted }]}
            accessibilityRole="button">
            {content}
          </Pressable>
        </Animated.View>
      ) : (
        <View style={styles.row}>{content}</View>
      )}
      {last ? null : <Divider />}
    </>
  );
};

export const SettingsToggleRow: React.FC<
  RowBaseProps & {
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
  }
> = ({ icon, title, description, value, onValueChange, disabled, last }) => {
  const { colors } = useAppTheme();
  const { animatedStyle, onPressIn, onPressOut } = useRowPress(disabled);

  return (
    <>
      <Animated.View style={animatedStyle}>
        <Pressable
          disabled={disabled}
          onPress={() => onValueChange(!value)}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          style={({ pressed }) => [
            styles.row,
            disabled && styles.disabled,
            pressed && !disabled && { backgroundColor: colors.primaryMuted },
          ]}
          accessibilityRole="switch"
          accessibilityState={{ checked: value, disabled }}>
          <View style={[styles.iconWrap, { backgroundColor: colors.surfaceVariant }]}>
            <Icon source={icon} size={18} color={disabled ? colors.textMuted : colors.primary} />
          </View>
          <View style={styles.rowText}>
            <Text
              variant="bodyLarge"
              style={{ color: disabled ? colors.textMuted : colors.text, fontWeight: '600' }}>
              {title}
            </Text>
            {description ? (
              <Text variant="bodySmall" style={{ color: colors.textSecondary, marginTop: 2 }}>
                {description}
              </Text>
            ) : null}
          </View>
          <Switch value={value} onValueChange={onValueChange} disabled={disabled} />
        </Pressable>
      </Animated.View>
      {last ? null : <Divider />}
    </>
  );
};

export const SettingsChoiceRow: React.FC<
  RowBaseProps & {
    selected: boolean;
    onPress: () => void;
  }
> = ({ icon, title, description, selected, last, onPress }) => {
  const { colors } = useAppTheme();
  const { animatedStyle, onPressIn, onPressOut } = useRowPress();

  return (
    <>
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={onPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          style={({ pressed }) => [
            styles.row,
            selected && { backgroundColor: colors.primaryMuted },
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected }}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: selected ? colors.primary + '22' : colors.surfaceVariant },
            ]}>
            <Icon source={icon} size={18} color={selected ? colors.primary : colors.textSecondary} />
          </View>
          <View style={styles.rowText}>
            <Text
              variant="bodyLarge"
              style={{ color: selected ? colors.primary : colors.text, fontWeight: '600' }}>
              {title}
            </Text>
            {description ? (
              <Text variant="bodySmall" style={{ color: colors.textSecondary, marginTop: 2 }}>
                {description}
              </Text>
            ) : null}
          </View>
          <Icon
            source={selected ? 'check-circle' : 'circle-outline'}
            size={20}
            color={selected ? colors.primary : colors.border}
          />
        </Pressable>
      </Animated.View>
      {last ? null : <Divider />}
    </>
  );
};

const styles = StyleSheet.create({
  sectionWrap: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm + 4,
  },
  sectionLabel: {
    ...(typography.label as object),
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  sectionCard: {
    borderRadius: borderRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  hint: {
    ...(typography.bodySmall as object),
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    minHeight: 52,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginEnd: spacing.md,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  value: {
    marginEnd: spacing.xs,
    fontWeight: '600',
    maxWidth: '36%',
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.62,
  },
});
