import { Component, type ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { Button } from '../UI/Button';
import { isChunkLoadError, isOffline, reloadForNewVersion } from '../../utils/reloadForNewVersion';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  /** When this changes (for example the page address), the error is cleared. */
  resetKey?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    // A page file from an older version: reload once to get the new one
    if (isChunkLoadError(error)) reloadForNewVersion();
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleReset = () => {
    // lazy() remembers a failed page download, so only a reload can recover from it
    if (isChunkLoadError(this.state.error)) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      const outdated = isChunkLoadError(this.state.error);
      const offline = outdated && isOffline();
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '40vh',
            gap: 2,
            p: 4,
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" fontWeight={700} color={outdated ? 'text.primary' : 'error'}>
            {offline ? "You're offline" : outdated ? 'A new version of Workfloow is available' : 'Something went wrong'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
            {offline
              ? 'This page needs a connection to open. Reconnect, then reload.'
              : outdated
                ? 'Reload the page to carry on.'
                : (this.state.error?.message ?? 'An unexpected error occurred.')}
          </Typography>
          <Button variant="outlined" onClick={this.handleReset}>
            {outdated ? 'Reload page' : 'Try again'}
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
