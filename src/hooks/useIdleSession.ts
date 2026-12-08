import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { forceLogout } from '@/redux/slices/authSlice';
import { resetToAuth } from '@/navigation/navigationRef';
import { tokenStorage } from '@/utils/storage';

const MINUTES: Record<string, number> = {
  '15': 15,
  '30': 30,
  '60': 60,
};

export const useIdleSession = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const sessionTimeout = useAppSelector(state => state.settings.preferences.sessionTimeout);
  const lockOnBackground = useAppSelector(state => state.settings.preferences.lockOnBackground);
  const backgroundAt = useRef<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !lockOnBackground) {
      backgroundAt.current = null;
      return;
    }

    const expire = () => {
      tokenStorage.clearTokens().finally(() => {
        dispatch(forceLogout());
        resetToAuth();
      });
    };

    const onChange = (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        backgroundAt.current = Date.now();
        return;
      }
      if (next === 'active' && backgroundAt.current) {
        const elapsedMin = (Date.now() - backgroundAt.current) / 60000;
        backgroundAt.current = null;
        const limit = MINUTES[sessionTimeout] ?? 30;
        if (elapsedMin >= limit) {
          expire();
        }
      }
    };

    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [dispatch, isAuthenticated, lockOnBackground, sessionTimeout]);
};
