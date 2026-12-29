import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Check, ShieldCheck, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../theme/theme';

interface PlanPaymentModalProps {
  visible: boolean;
  planType: 'business' | 'portfolio';
  amountInr?: number;
  categoryLabel?: string;
  onClose: () => void;
  onConfirmPay: () => Promise<void>;
  onSuccessDone: () => void;
}

export const PlanPaymentModal: React.FC<PlanPaymentModalProps> = ({
  visible,
  planType,
  amountInr,
  categoryLabel,
  onClose,
  onConfirmPay,
  onSuccessDone,
}) => {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<'plan' | 'success'>('plan');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const handleCancel = () => {
    setStep('plan');
    setPaying(false);
    setError('');
    onClose();
  };

  const handleSuccessClose = () => {
    setStep('plan');
    setPaying(false);
    setError('');
    onSuccessDone();
  };

  const isBusiness = planType === 'business';
  const resolvedAmount =
    typeof amountInr === 'number' && amountInr > 0 ? amountInr : 50;
  const amount = `₹${resolvedAmount}`;
  const planTitle =
    categoryLabel ||
    (isBusiness
      ? 'InfoVault Business & Service Plan'
      : 'InfoVault Career Portfolio Plan');
  const planSubtitle = isBusiness
    ? 'Publish your shop, service, or transport business across InfoVault with direct customer leads.'
    : 'Publish your professional portfolio in Career Hub with resume download and direct recruiter contact.';

  const benefits = isBusiness
    ? [
        'Verified Business Profile in Search & Categories',
        'Direct WhatsApp, Call & Get Direction Buttons',
        'Up to 5 Business Photos & Social Media Links',
        'Customer Reviews & 5-Star Ratings',
      ]
    : [
        'Verified Career Hub Professional Profile',
        'Resume / Biodata Upload & PDF Download',
        'Skills, Education & Work Experience Showcase',
        'Social Media Links & Verified Reviews',
      ];

  const handlePayPress = async () => {
    setError('');
    setPaying(true);
    try {
      await onConfirmPay();
      setStep('success');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete payment and publish profile.'
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={step === 'success'}
      onRequestClose={() => {
        if (step === 'success') {
          handleSuccessClose();
        } else if (!paying) {
          handleCancel();
        }
      }}
    >
      {step === 'success' ? (
        <View style={styles.successOverlay}>
          <View style={styles.successSheet}>
            <TouchableOpacity
              style={styles.closeIconBtn}
              onPress={handleSuccessClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={20} color="#111827" />
            </TouchableOpacity>

            <View style={styles.confettiWrap}>
              <View style={[styles.dot, { top: 6, left: 16, backgroundColor: '#F59E0B' }]} />
              <View style={[styles.dot, { top: 0, right: 20, backgroundColor: '#6366F1' }]} />
              <View style={[styles.dot, { bottom: 12, left: 8, backgroundColor: '#3B82F6' }]} />
              <View style={[styles.dot, { bottom: 6, right: 12, backgroundColor: '#EF4444' }]} />
              <View style={styles.successCircleOuter}>
                <View style={styles.successCircleInner}>
                  <Check size={34} color="#FFFFFF" strokeWidth={3} />
                </View>
              </View>
            </View>

            <Text style={styles.successTitle}>Successful</Text>
            <Text style={styles.successSub}>
              Your {amount} payment has been completed and your{' '}
              {isBusiness ? 'Business' : 'Portfolio'} profile is now live!
            </Text>

            <TouchableOpacity
              style={styles.successBtn}
              onPress={handleSuccessClose}
              activeOpacity={0.85}
            >
              <Text style={styles.successBtnText}>Back to Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={[styles.planScreen, { paddingTop: Math.max(insets.top, 12) }]}>
          <View style={styles.planHeader}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={handleCancel}
              disabled={paying}
            >
              <ArrowLeft size={20} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.planHeaderTitle}>Choose your plan</Text>
            <View style={{ width: 38 }} />
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.planBody,
              { paddingBottom: Math.max(insets.bottom + 24, 32) },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.planCard}>
              <View style={styles.priceRow}>
                <View style={styles.priceLine}>
                  <Text style={styles.priceText}>{amount}</Text>
                  <Text style={styles.pricePeriod}> / listing</Text>
                </View>
                <View style={styles.badgeBox}>
                  <ShieldCheck size={20} color="#FFFFFF" />
                </View>
              </View>

              <Text style={styles.planName}>{planTitle}</Text>
              <Text style={styles.planDesc}>{planSubtitle}</Text>

              <Text style={styles.whatYouGet}>What you get</Text>
              <View style={styles.benefitsBox}>
                {benefits.map((item) => (
                  <View key={item} style={styles.benefitRow}>
                    <View style={styles.benefitCheck}>
                      <Check size={12} color={COLORS.primary} strokeWidth={2.8} />
                    </View>
                    <Text style={styles.benefitText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.subscribeBtn}
              onPress={handlePayPress}
              disabled={paying}
              activeOpacity={0.85}
            >
              {paying ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.subscribeBtnText}>
                  Pay {amount} & Publish
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleCancel}
              disabled={paying}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  planScreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  planBody: {
    padding: 18,
    gap: 14,
  },
  planCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    backgroundColor: '#FFFFFF',
    padding: 20,
    ...SHADOWS.card,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    fontSize: 34,
    fontWeight: '900',
    color: '#111827',
  },
  pricePeriod: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  badgeBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#EA580C',
    marginBottom: 6,
  },
  planDesc: {
    fontSize: 13.5,
    color: '#6B7280',
    lineHeight: 19,
    marginBottom: 16,
  },
  whatYouGet: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  benefitsBox: {
    backgroundColor: '#FFF7ED',
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#FDBA74',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
  },
  subscribeBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  subscribeBtnText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#111827',
  },
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successSheet: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 26,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  closeIconBtn: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  confettiWrap: {
    width: 124,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 4,
    marginBottom: 14,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  successCircleOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCircleInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 8,
  },
  successSub: {
    fontSize: 13.5,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  successBtn: {
    width: '100%',
    backgroundColor: '#111827',
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
