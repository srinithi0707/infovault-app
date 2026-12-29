import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

export type ModalNotificationKind =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'confirm';

export interface ModalNotificationOptions {
  kind?: ModalNotificationKind;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

interface NotificationModalContextValue {
  showModal: (options: ModalNotificationOptions) => void;
  hideModal: () => void;
}

const NotificationModalContext = createContext<NotificationModalContextValue>({
  showModal: () => {},
  hideModal: () => {},
});

let globalShowModal: ((options: ModalNotificationOptions) => void) | null = null;

export function notifyModal(options: ModalNotificationOptions): void {
  globalShowModal?.(options);
}

export const NotificationModalProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [active, setActive] = useState<ModalNotificationOptions | null>(null);
  const queueRef = useRef<ModalNotificationOptions[]>([]);
  const activeRef = useRef<ModalNotificationOptions | null>(null);

  const showNext = useCallback(() => {
    const next = queueRef.current.shift() ?? null;
    activeRef.current = next;
    setActive(next);
  }, []);

  const showModal = useCallback((options: ModalNotificationOptions) => {
    const current = activeRef.current;
    if (
      current &&
      current.title === options.title &&
      current.message === options.message
    ) {
      return;
    }
    if (current) {
      const dupInQueue = queueRef.current.some(
        (q) => q.title === options.title && q.message === options.message
      );
      if (!dupInQueue) {
        queueRef.current.push(options);
      }
      return;
    }
    activeRef.current = options;
    setActive(options);
  }, []);

  const hideModal = useCallback(() => {
    showNext();
  }, [showNext]);

  useEffect(() => {
    globalShowModal = showModal;
    return () => {
      if (globalShowModal === showModal) {
        globalShowModal = null;
      }
    };
  }, [showModal]);

  const kind: ModalNotificationKind = active?.kind || 'info';
  const isConfirm =
    kind === 'confirm' || Boolean(active?.onCancel) || Boolean(active?.destructive);

  const handleConfirm = () => {
    const cb = active?.onConfirm;
    showNext();
    if (cb) {
      void cb();
    }
  };

  const handleCancel = () => {
    const cb = active?.onCancel;
    showNext();
    if (cb) {
      cb();
    }
  };

  const iconColor =
    kind === 'error' || active?.destructive
      ? COLORS.badgeRed
      : kind === 'warning'
        ? '#D97706'
        : kind === 'success'
          ? COLORS.primary
          : COLORS.primary;

  const iconBg =
    kind === 'error' || active?.destructive
      ? '#FEE2E2'
      : kind === 'warning'
        ? '#FEF3C7'
        : '#FFF7ED';

  return (
    <NotificationModalContext.Provider value={{ showModal, hideModal }}>
      {children}
      <Modal
        visible={Boolean(active)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={isConfirm ? handleCancel : handleConfirm}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
              {kind === 'success' ? (
                <CheckCircle2 size={32} color={iconColor} strokeWidth={2.2} />
              ) : kind === 'error' ? (
                <AlertCircle size={32} color={iconColor} strokeWidth={2.2} />
              ) : kind === 'warning' || active?.destructive ? (
                <AlertTriangle size={32} color={iconColor} strokeWidth={2.2} />
              ) : (
                <Info size={32} color={iconColor} strokeWidth={2.2} />
              )}
            </View>

            <Text style={styles.title}>{active?.title || ''}</Text>

            {active?.message ? (
              <Text style={styles.message}>{active.message}</Text>
            ) : null}

            <View style={styles.actions}>
              {isConfirm ? (
                <TouchableOpacity
                  onPress={handleCancel}
                  activeOpacity={0.8}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelText}>
                    {active?.cancelLabel || 'Cancel'}
                  </Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                onPress={handleConfirm}
                activeOpacity={0.85}
                style={[
                  styles.confirmBtn,
                  active?.destructive && styles.destructiveBtn,
                  !isConfirm && styles.singleBtn,
                ]}
              >
                <Text style={styles.confirmText}>
                  {active?.confirmLabel || (active?.destructive ? 'Delete' : 'OK')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </NotificationModalContext.Provider>
  );
};

export function useNotificationModal() {
  return useContext(NotificationModalContext);
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FED7AA',
    ...SHADOWS.card,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 22,
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  cancelText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  confirmBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  singleBtn: {
    flex: 1,
  },
  destructiveBtn: {
    backgroundColor: COLORS.badgeRed,
  },
  confirmText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
