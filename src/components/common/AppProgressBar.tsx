import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '@/redux/hooks';
import { selectIsAppLoading } from '@/redux/slices/loadingSlice';
import { IndeterminateBar } from './IndeterminateBar';

const HIDE_DELAY_MS = 160;

export const AppProgressBar: React.FC = () => {
  const insets = useSafeAreaInsets();
  const pending = useAppSelector(selectIsAppLoading);
  const [visible, setVisible] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (pending) {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
      setVisible(true);
      return;
    }
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      hideTimer.current = null;
    }, HIDE_DELAY_MS);
    return () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }
    };
  }, [pending]);

  if (!visible && !pending) {
    return null;
  }

  return (
    <View pointerEvents="none" style={[styles.host, { top: insets.top }]}>
      <IndeterminateBar visible={pending || visible} />
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    start: 0,
    end: 0,
    zIndex: 50,
    elevation: 50,
  },
});
