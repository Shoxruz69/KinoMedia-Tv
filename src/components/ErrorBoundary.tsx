import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { colors, spacing, typography } from '../theme/tokens';
import { KinoMediaLogo } from './KinoMediaLogo';
import { AppGradientBackground } from '../ui/AppGradientBackground';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <AppGradientBackground style={styles.container}>
          <KinoMediaLogo size={72} layout="stacked" variant="light" />
          <Text style={styles.title}>Kutilmagan xatolik yuz berdi</Text>
          <Text style={styles.subtitle}>
            Ilova ishida nosozlik aniqlandi. Iltimos, qayta yuklash tugmasini bosing.
          </Text>
          <Button
            title="Ilovani qayta yuklash"
            onPress={this.handleReload}
            variant="primary"
            style={styles.button}
          />
        </AppGradientBackground>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
    maxWidth: 320,
  },
  button: {
    minWidth: 200,
  },
});

