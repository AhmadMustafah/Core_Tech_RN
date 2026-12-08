import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CustomButton } from './CustomButton';
import { spacing } from '@/theme';

type Props = {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  retryLabel?: string;
};

type State = { hasError: boolean };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Keep the UI recoverable; avoid logging sensitive render data.
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.wrap}>
        <Text variant="titleMedium" style={styles.title}>
          {this.props.fallbackTitle || 'Something went wrong'}
        </Text>
        <Text variant="bodyMedium" style={styles.message}>
          {this.props.fallbackMessage || 'The screen could not be displayed. Try again.'}
        </Text>
        <CustomButton
          title={this.props.retryLabel || 'Try Again'}
          onPress={this.handleRetry}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: {
    textAlign: 'center',
    fontWeight: '700',
  },
  message: {
    textAlign: 'center',
    opacity: 0.75,
  },
});
