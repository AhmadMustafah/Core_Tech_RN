import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CommonActions, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { MainShellNavigator } from './MainShellNavigator';
import { popToTabs } from './navHelpers';
import { DrawerContext, type ActiveRoute } from './drawerContext';
import type { MainTabParamList } from '@/types/navigation';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useAppSelector } from '@/redux/hooks';
import { getInitials } from '@/utils/formatters';
import { borderRadius, getDrawerShadow, layout, spacing, typography } from '@/theme';
import { useLocalization } from '@/hooks/useLocalization';
import { getDirectionalIconStyle } from '@/localization';
import type { TranslationKey } from '@/localization';

const CLOSED_TRAVEL = layout.drawerWidth + 32;
const OPEN_TIMING = { duration: 280, easing: Easing.out(Easing.cubic) };
const CLOSE_TIMING = { duration: 220, easing: Easing.in(Easing.cubic) };
const PRESS_SPRING = { damping: 18, stiffness: 340, mass: 0.4 };
const SELECT_SPRING = { damping: 15, stiffness: 220, mass: 0.55 };

type DrawerMenuItem = {
  id: string;
  labelKey: TranslationKey;
  icon: string;
  tab: keyof MainTabParamList;
  screen: string;
};

const PROFILE_ITEM: DrawerMenuItem = {
  id: 'profile',
  labelKey: 'drawer.profile',
  icon: 'account-circle-outline',
  tab: 'Profile',
  screen: 'ProfileHome',
};

const DRAWER_MENU_ITEMS: DrawerMenuItem[] = [
  {
    id: 'products',
    labelKey: 'drawer.products',
    icon: 'package-variant-closed',
    tab: 'Inventory',
    screen: 'ProductList',
  },
  {
    id: 'history',
    labelKey: 'drawer.history',
    icon: 'history',
    tab: 'Dashboard',
    screen: 'Activity',
  },
  PROFILE_ITEM,
];

const SETTINGS_ITEM: DrawerMenuItem = {
  id: 'settings',
  labelKey: 'drawer.settings',
  icon: 'cog-outline',
  tab: 'Profile',
  screen: 'Settings',
};

const isItemActive = (item: DrawerMenuItem, activeRoute: ActiveRoute | null) => {
  if (!activeRoute) {
    return false;
  }

  return item.tab === activeRoute.tab && item.screen === activeRoute.screen;
};

const DrawerMenuRow = memo<{
  item: DrawerMenuItem;
  index: number;
  label: string;
  active: boolean;
  progress: SharedValue<number>;
  onPress: () => void;
}>(({ item, index, label, active, progress, onPress }) => {
  const { colors } = useAppTheme();
  const { isRTL } = useLocalization();
  const pressed = useSharedValue(1);
  const selected = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    selected.value = withSpring(active ? 1 : 0, SELECT_SPRING);
  }, [active, selected]);

  const entranceStyle = useAnimatedStyle(() => {
    const start = 0.18 + index * 0.1;
    const local = Math.min(Math.max((progress.value - start) / 0.46, 0), 1);
    return {
      opacity: local,
      transform: [{ translateY: (1 - local) * 10 }, { scale: pressed.value }],
    };
  });

  const accentStyle = useAnimatedStyle(() => ({
    opacity: selected.value,
    transform: [{ scaleY: 0.4 + selected.value * 0.6 }],
  }));

  return (
    <Animated.View style={entranceStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          pressed.value = withSpring(0.98, PRESS_SPRING);
        }}
        onPressOut={() => {
          pressed.value = withSpring(1, PRESS_SPRING);
        }}
        android_ripple={{ color: colors.primary + '22' }}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        style={[styles.menuItem, active && { backgroundColor: colors.primaryMuted }]}>
        <Animated.View
          pointerEvents="none"
          style={[styles.accent, { backgroundColor: colors.primary }, accentStyle]}
        />
        <View style={styles.menuItemContent}>
          <View
            style={[
              styles.menuIconWrap,
              { backgroundColor: active ? colors.primary + '22' : colors.surfaceVariant },
            ]}>
            <Icon
              name={item.icon}
              size={20}
              color={active ? colors.primary : colors.textSecondary}
            />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.menuLabel,
              { color: active ? colors.primary : colors.text },
              active && styles.menuLabelActive,
            ]}>
            {label}
          </Text>
          <Icon
            name="chevron-right"
            size={18}
            color={active ? colors.primary : colors.textMuted}
            style={getDirectionalIconStyle(isRTL)}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
});

DrawerMenuRow.displayName = 'DrawerMenuRow';

const DrawerProfileHeader = memo<{
  topInset: number;
  progress: SharedValue<number>;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}>(({ topInset, progress, onOpenProfile, onOpenSettings }) => {
  const { colors } = useAppTheme();
  const { t } = useLocalization();
  const user = useAppSelector(state => state.auth.user);
  const profileScale = useSharedValue(1);
  const gearScale = useSharedValue(1);
  const name = user?.name || t('common.user');
  const company = user?.company || t('common.appName');

  const entranceStyle = useAnimatedStyle(() => ({
    opacity: Math.min(progress.value * 1.25, 1),
    transform: [{ translateY: (1 - progress.value) * 8 }],
  }));

  const profilePressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: profileScale.value }],
  }));

  const gearPressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: gearScale.value }],
  }));

  return (
    <Animated.View style={entranceStyle}>
      <View
        style={[
          styles.profileHeader,
          { backgroundColor: colors.primaryMuted, paddingTop: topInset + spacing.sm },
        ]}>
        <View style={styles.profileRow}>
          <Pressable
            onPress={onOpenProfile}
            onPressIn={() => {
              profileScale.value = withSpring(0.98, PRESS_SPRING);
            }}
            onPressOut={() => {
              profileScale.value = withSpring(1, PRESS_SPRING);
            }}
            accessibilityRole="button"
            accessibilityLabel={name}
            style={({ pressed }) => [
              styles.profileHit,
              pressed && { backgroundColor: colors.primary + '14' },
            ]}>
            <Animated.View style={[styles.profileIdentity, profilePressStyle]}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: colors.drawerSurface, borderColor: colors.primary },
                ]}>
                <Text style={[styles.avatarLabel, { color: colors.primary }]}>
                  {getInitials(name)}
                </Text>
              </View>
              <View style={styles.headerIdentity}>
                <Text style={[styles.drawerName, { color: colors.text }]} numberOfLines={1}>
                  {name}
                </Text>
                {user?.role ? (
                  <Text style={[styles.drawerRole, { color: colors.textSecondary }]} numberOfLines={1}>
                    {user.role}
                  </Text>
                ) : null}
                <View style={styles.companyLine}>
                  <Icon name="domain" size={12} color={colors.textMuted} />
                  <Text style={[styles.drawerCompany, { color: colors.textMuted }]} numberOfLines={1}>
                    {company}
                  </Text>
                </View>
              </View>
            </Animated.View>
          </Pressable>
          <Animated.View style={gearPressStyle}>
            <Pressable
              onPress={onOpenSettings}
              onPressIn={() => {
                gearScale.value = withSpring(0.92, PRESS_SPRING);
              }}
              onPressOut={() => {
                gearScale.value = withSpring(1, PRESS_SPRING);
              }}
              accessibilityRole="button"
              accessibilityLabel={t('drawer.settings')}
              hitSlop={8}
              style={({ pressed }) => [
                styles.gearButton,
                {
                  backgroundColor: colors.drawerSurface,
                  borderColor: colors.primary,
                },
                pressed && { backgroundColor: colors.surfaceVariant },
              ]}>
              <Icon name="cog-outline" size={18} color={colors.primary} />
            </Pressable>
          </Animated.View>
        </View>
      </View>
      <View style={[styles.profileRule, { backgroundColor: colors.border }]} />
    </Animated.View>
  );
});

DrawerProfileHeader.displayName = 'DrawerProfileHeader';

const DrawerPanel = memo<{
  presented: boolean;
  progress: SharedValue<number>;
  rtl: SharedValue<number>;
  activeRoute: ActiveRoute | null;
  onClose: () => void;
  onNavigate: (item: DrawerMenuItem) => void;
}>(({ presented, progress, rtl, activeRoute, onClose, onNavigate }) => {
  const { colors } = useAppTheme();
  const { t, isRTL } = useLocalization();
  const insets = useSafeAreaInsets();
  const closedOffset = isRTL ? CLOSED_TRAVEL : -CLOSED_TRAVEL;

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const panelStyle = useAnimatedStyle(() => {
    const hidden = rtl.value === 1 ? CLOSED_TRAVEL : -CLOSED_TRAVEL;
    return {
      transform: [{ translateX: (1 - progress.value) * hidden }],
    };
  });

  return (
    <View
      pointerEvents={presented ? 'box-none' : 'none'}
      importantForAccessibility={presented ? 'yes' : 'no-hide-descendants'}
      accessibilityViewIsModal={presented}
      style={[StyleSheet.absoluteFill, styles.overlayHost, !presented && styles.overlayIdle]}
      collapsable={false}>
      <Animated.View
        pointerEvents={presented ? 'auto' : 'none'}
        style={[styles.backdrop, { backgroundColor: colors.overlay, opacity: 0 }, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel={t('drawer.closeMenu')}
          accessibilityRole="button"
        />
      </Animated.View>
      <Animated.View
        collapsable={false}
        style={[
          styles.drawerPanel,
          getDrawerShadow(isRTL),
          isRTL ? styles.drawerEnd : styles.drawerStart,
          {
            width: layout.drawerWidth,
            backgroundColor: colors.drawerSurface,
            paddingTop: 0,
            borderColor: colors.border,
            transform: [{ translateX: closedOffset }],
          },
          !presented && styles.panelIdle,
          panelStyle,
        ]}>
        <DrawerProfileHeader
          topInset={insets.top}
          progress={progress}
          onOpenProfile={() => onNavigate(PROFILE_ITEM)}
          onOpenSettings={() => onNavigate(SETTINGS_ITEM)}
        />

        <ScrollView
          contentContainerStyle={[styles.drawerScroll, { paddingBottom: spacing.lg + insets.bottom }]}
          showsVerticalScrollIndicator={false}>
          <Text style={[styles.menuHeading, { color: colors.textMuted }]}>{t('drawer.menu')}</Text>
          {DRAWER_MENU_ITEMS.map((item, index) => (
            <DrawerMenuRow
              key={item.id}
              item={item}
              index={index}
              label={t(item.labelKey)}
              active={isItemActive(item, activeRoute)}
              progress={progress}
              onPress={() => onNavigate(item)}
            />
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
});

DrawerPanel.displayName = 'DrawerPanel';

export const DrawerNavigator: React.FC = () => {
  const { isRTL } = useLocalization();
  const [presented, setPresented] = useState(false);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute | null>(null);
  const progress = useSharedValue(0);
  const rtl = useSharedValue(isRTL ? 1 : 0);
  const tabNavigationRef = useRef<NavigationProp<MainTabParamList> | null>(null);
  const pendingAfterClose = useRef<(() => void) | undefined>(undefined);
  const motionTicket = useRef(0);

  useEffect(() => {
    rtl.value = isRTL ? 1 : 0;
  }, [isRTL, rtl]);

  const finishClose = useCallback((ticket: number) => {
    if (motionTicket.current !== ticket) {
      return;
    }
    setPresented(false);
    const next = pendingAfterClose.current;
    pendingAfterClose.current = undefined;
    next?.();
  }, []);

  const setTabNavigation = useCallback((navigation: NavigationProp<MainTabParamList> | null) => {
    tabNavigationRef.current = navigation;
  }, []);

  const openDrawer = useCallback(() => {
    motionTicket.current += 1;
    pendingAfterClose.current = undefined;
    setPresented(true);
    progress.value = withTiming(1, OPEN_TIMING);
  }, [progress]);

  const closeDrawer = useCallback(
    (onClosed?: () => void) => {
      if (progress.value <= 0) {
        setPresented(false);
        onClosed?.();
        return;
      }

      const ticket = motionTicket.current + 1;
      motionTicket.current = ticket;
      pendingAfterClose.current = onClosed;
      progress.value = withTiming(0, CLOSE_TIMING, finished => {
        if (finished) {
          runOnJS(finishClose)(ticket);
        }
      });
    },
    [finishClose, progress],
  );

  useEffect(() => {
    if (!presented) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDrawer();
      return true;
    });

    return () => subscription.remove();
  }, [closeDrawer, presented]);

  const navigateTo = useCallback(
    (item: DrawerMenuItem) => {
      const tabNavigation = tabNavigationRef.current;
      if (tabNavigation) {
        popToTabs(tabNavigation);
        tabNavigation.dispatch(
          CommonActions.navigate({
            name: item.tab,
            params: { screen: item.screen },
          }),
        );
      }
      closeDrawer();
    },
    [closeDrawer],
  );

  const contextValue = useMemo(
    () => ({
      openDrawer,
      closeDrawer,
      setTabNavigation,
      activeRoute,
      setActiveRoute,
    }),
    [activeRoute, closeDrawer, openDrawer, setTabNavigation],
  );

  return (
    <DrawerContext.Provider value={contextValue}>
      <View style={styles.container}>
        <MainShellNavigator />
        <DrawerPanel
          presented={presented}
          progress={progress}
          rtl={rtl}
          activeRoute={activeRoute}
          onClose={() => closeDrawer()}
          onNavigate={navigateTo}
        />
      </View>
    </DrawerContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlayHost: {
    zIndex: 20,
    elevation: 20,
  },
  overlayIdle: {
    zIndex: -1,
    elevation: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  drawerPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
    borderEndWidth: StyleSheet.hairlineWidth,
  },
  drawerStart: {
    left: 0,
  },
  drawerEnd: {
    right: 0,
  },
  panelIdle: {
    elevation: 0,
    shadowOpacity: 0,
  },
  profileHeader: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileHit: {
    flex: 1,
    minWidth: 0,
    borderRadius: borderRadius.md,
    marginEnd: spacing.xs,
  },
  profileIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabel: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerIdentity: {
    flex: 1,
    minWidth: 0,
  },
  drawerName: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  drawerRole: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  companyLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  drawerCompany: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  gearButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: spacing.xs,
  },
  profileRule: {
    height: StyleSheet.hairlineWidth,
  },
  menuHeading: {
    ...(typography.label as object),
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  drawerScroll: {
    paddingTop: spacing.xs,
  },
  menuItem: {
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    start: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 2,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuLabel: {
    ...(typography.body as object),
    flex: 1,
    fontWeight: '500',
  },
  menuLabelActive: {
    fontWeight: '700',
  },
});
