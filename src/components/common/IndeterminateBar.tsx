import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';

type Props = {
  visible?: boolean;
  height?: number;
};

export const IndeterminateBar: React.FC<Props> = ({ visible = true, height = 3 }) => {
  const { colors } = useAppTheme();
  const { isRTL } = useLocalization();
  const { width } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: visible ? 120 : 180,
      useNativeDriver: true,
    }).start();
  }, [opacity, visible]);

  useEffect(() => {
    progress.setValue(0);
    loopRef.current = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1200,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    loopRef.current.start();
    return () => {
      loopRef.current?.stop();
    };
  }, [progress]);

  const indicatorWidth = Math.max(96, width * 0.32);
  const travel = width + indicatorWidth;
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: isRTL ? [width, -indicatorWidth] : [-indicatorWidth, width],
  });

  if (!visible && width === 0) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      accessibilityRole="progressbar"
      style={[styles.track, { height, backgroundColor: colors.primaryMuted }]}>
      <Animated.View
        style={[
          styles.indicator,
          {
            width: indicatorWidth,
            height,
            backgroundColor: colors.primary,
            opacity,
            transform: [{ translateX }],
          },
        ]}
      />
      <View style={{ width: travel, height: 0 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
    start: 0,
    top: 0,
    borderRadius: 99,
  },
});
