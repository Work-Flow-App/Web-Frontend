import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from 'react';
import { notificationService } from '../services/api/notification';
import type { NotificationSocket, NotificationSocketOptions } from '../services/notificationSocket';
import { apiClient } from '../services/api/client';
import {
  notificationReducer,
  initialNotificationState,
  sumUnreadCount,
  getPushToastVariant,
  type NotificationState,
} from './notificationReducer';
import type { NotificationResponse } from '../../workflow-api';
import { NotificationResponseTypeEnum } from '../../workflow-api';
import { useAuth } from './AuthContext';
import { useSnackbar } from './SnackbarContext';

/** New ones are pushed; this only puts a count right that went wrong. Not while the tab is hidden. */
const RECONCILE_INTERVAL_MS = 5 * 60_000;
/** Coming back to the tab sooner than this doesn't ask again */
const COUNT_FRESH_MS = 60_000;
const INITIAL_FETCH_SIZE = 20;

export interface NotificationContextValue {
  unreadCount: number;
  recent: NotificationResponse[];
  refresh: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

const reconcileUnreadCount = async (
  dispatch: Dispatch<{ type: 'RECONCILE_UNREAD_COUNT'; unreadCount: number }>
): Promise<void> => {
  try {
    const { data } = await notificationService.getUnreadCount();
    dispatch({ type: 'RECONCILE_UNREAD_COUNT', unreadCount: sumUnreadCount(data ?? {}) });
  } catch {
    // best-effort — badge simply keeps its last known value
  }
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { accessToken } = useAuth();
  const { showInfo, showWarning } = useSnackbar();
  // Held in a ref so a new snackbar identity never tears down the socket effect.
  const toastRef = useRef({ showInfo, showWarning });
  toastRef.current = { showInfo, showWarning };
  const [state, dispatch] = useReducer(notificationReducer, initialNotificationState);
  const stateRef = useRef<NotificationState>(state);
  const socketRef = useRef<NotificationSocket | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const forceLogout = useCallback(() => {
    void socketRef.current?.stop();
    apiClient.clearAuthToken();
    apiClient.clearRefreshToken();
    window.location.href = '/login';
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    if (!accessToken) return;
    try {
      // Fetch recent activity regardless of read state (not just unread) so the bell
      // dropdown reads like a normal recent-activity feed — unread items are still
      // highlighted via NotificationItem, matching the unread badge/count below.
      const [countRes, listRes] = await Promise.all([
        notificationService.getUnreadCount(),
        notificationService.list({ size: INITIAL_FETCH_SIZE }),
      ]);
      dispatch({
        type: 'SET_INITIAL',
        unreadCount: sumUnreadCount(countRes.data ?? {}),
        recent: listRes.data.data ?? [],
      });
    } catch {
      // silently fail — badge/dropdown just keep their last known values
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    refresh();

    let socket: NotificationSocket | undefined;
    let closed = false;
    const listeners: NotificationSocketOptions = {
      onMessage: (notification) => {
        if (notification.type === NotificationResponseTypeEnum.ForceLogout) {
          forceLogout();
          return;
        }
        dispatch({ type: 'PUSHED', notification });
        const toastVariant = getPushToastVariant(notification);
        if (toastVariant && notification.title) {
          const { showInfo, showWarning } = toastRef.current;
          (toastVariant === 'warning' ? showWarning : showInfo)(notification.title);
        }
      },
      onError: (error) => {
        console.error('Notification socket error:', error);
      },
      // Anything pushed while the socket was down never arrived; reload the count and list.
      onReconnect: () => {
        void refresh();
      },
    };
    // Loaded after the page itself: nobody waits for it
    import('../services/notificationSocket')
      .then(({ createNotificationSocket }) => {
        if (closed) return;
        socket = createNotificationSocket(listeners);
        socketRef.current = socket;
        socket.start();
      })
      .catch(listeners.onError);

    let countedAt = Date.now();
    const recount = (fresh: number) => {
      if (document.hidden || Date.now() - countedAt < fresh) return;
      countedAt = Date.now();
      void reconcileUnreadCount(dispatch);
    };
    const reconcileTimer = setInterval(() => recount(0), RECONCILE_INTERVAL_MS);
    const handleFocus = () => recount(COUNT_FRESH_MS);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(reconcileTimer);
      window.removeEventListener('focus', handleFocus);
      closed = true;
      void socket?.stop();
      socketRef.current = null;
      dispatch({ type: 'SET_INITIAL', unreadCount: 0, recent: [] });
    };
  }, [accessToken, refresh, forceLogout]);

  const markAsRead = useCallback(async (id: number): Promise<void> => {
    const previous = stateRef.current;
    dispatch({ type: 'MARK_READ', id });
    try {
      await notificationService.markAsRead(id);
    } catch {
      dispatch({ type: 'RESTORE', state: previous });
    }
  }, []);

  const markAllAsRead = useCallback(async (): Promise<void> => {
    const previous = stateRef.current;
    dispatch({ type: 'MARK_ALL_READ' });
    try {
      await notificationService.markAllAsRead();
    } catch {
      dispatch({ type: 'RESTORE', state: previous });
    }
  }, []);

  const value: NotificationContextValue = {
    unreadCount: state.unreadCount,
    recent: state.recent,
    refresh,
    markAsRead,
    markAllAsRead,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
