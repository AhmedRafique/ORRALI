import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { recordErrorTelemetry } from './telemetry';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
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

            {this.state.error && (
              <View style={s.diagnosticBox}>
                <Text style={s.diagnosticLabel}>DIAGNOSTIC</Text>
                <Text style={s.diagnosticText} numberOfLines={3}>
                  {this.state.error.message}
                </Text>
              </View>
            )}

            <Pressable style={s.restartBtn} onPress={this.handleRestart}>
              <Text style={s.restartBtnText}>Resume ORRALI ›</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8F6F1',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#E6E0EB',
    alignItems: 'center',
  },
  characterAvatar: {
    fontSize: 48,
    marginBottom: 12,
  },
  badge: {
    backgroundColor: '#EAF5EC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  badgeText: {
    color: '#2A6337',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: '#1B1536',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    color: '#827B8D',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 18,
  },
  diagnosticBox: {
    width: '100%',
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 18,
  },
  diagnosticLabel: {
    color: '#886230',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  diagnosticText: {
    color: '#5A3D14',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  restartBtn: {
    width: '100%',
    backgroundColor: '#1B1536',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  restartBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
