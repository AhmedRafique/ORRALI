import React, { Component, ErrorInfo, ReactNode, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { recordErrorTelemetry } from './telemetry';
import { useTheme } from './theme/ThemeContext';
import { ThemePalette } from './theme';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

function ErrorFallbackView({
  error,
  onRestart,
}: {
  error: Error | null;
  onRestart: () => void;
}) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);

  return (
    <View style={s.root}>
      <View style={s.card}>
        <Text style={s.characterAvatar}>🛡️✨</Text>
        <View style={s.badge}>
          <Text style={s.badgeText}>DATA SAFE · OFFLINE RECOVERY</Text>
        </View>
        <Text style={s.title}>Un petit faux pas.</Text>
        <Text style={s.subtitle}>
          An unexpected hiccup occurred, but your offline SQLite progress and streak are 100% guarded.
        </Text>

        {error && (
          <View style={s.diagnosticBox}>
            <Text style={s.diagnosticLabel}>DIAGNOSTIC</Text>
            <Text style={s.diagnosticText} numberOfLines={3}>
              {error.message}
            </Text>
          </View>
        )}

        <Pressable style={s.restartBtn} onPress={onRestart}>
          <Text style={s.restartBtnText}>Resume ORRALI ›</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    recordErrorTelemetry({
      message: error.message,
      stack: error.stack,
      component: errorInfo.componentStack ? errorInfo.componentStack.slice(0, 300) : undefined,
    });
  }

  handleRestart = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <ErrorFallbackView error={this.state.error} onRestart={this.handleRestart} />;
    }

    return this.props.children;
  }
}

const createStyles = (palette: ThemePalette) => {
  const isDark = palette.isDark;
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: palette.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      backgroundColor: palette.card,
      borderRadius: 24,
      padding: 24,
      borderWidth: 1.5,
      borderColor: palette.border,
      alignItems: 'center',
    },
    characterAvatar: {
      fontSize: 48,
      marginBottom: 12,
    },
    badge: {
      backgroundColor: isDark ? '#152C21' : '#EAF5EC',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginBottom: 10,
    },
    badgeText: {
      color: isDark ? '#74A083' : '#2A6337',
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1,
    },
    title: {
      color: palette.textPrimary,
      fontSize: 24,
      fontWeight: '800',
      marginBottom: 6,
      textAlign: 'center',
    },
    subtitle: {
      color: palette.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
      marginBottom: 18,
    },
    diagnosticBox: {
      width: '100%',
      backgroundColor: isDark ? '#2B1E0C' : '#FAF5ED',
      borderWidth: 1,
      borderColor: isDark ? '#543C1B' : '#E8D5B7',
      borderRadius: 10,
      padding: 10,
      marginBottom: 18,
    },
    diagnosticLabel: {
      color: isDark ? '#ECC78B' : '#886230',
      fontSize: 8,
      fontWeight: '800',
      letterSpacing: 1,
      marginBottom: 2,
    },
    diagnosticText: {
      color: isDark ? palette.textPrimary : '#5A3D14',
      fontSize: 11,
      fontFamily: 'monospace',
    },
    restartBtn: {
      width: '100%',
      backgroundColor: palette.primary,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
    },
    restartBtnText: {
      color: palette.primaryForeground,
      fontSize: 14,
      fontWeight: '800',
    },
  });
};
