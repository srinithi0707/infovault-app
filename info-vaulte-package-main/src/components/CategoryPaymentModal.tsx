import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { API_BASE_URL } from '../config/api';
import {
  AlertCircle,
  Check,
  Clock,
  CreditCard,
  Crown,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  XCircle,
} from 'lucide-react-native';
import {
  checkOrderStatusApi,
  createPaymentOrderApi,
  failPaymentOrderApi,
  fetchPaymentBreakdownApi,
  PaymentBreakdownDTO,
  PaymentTransactionDTO,
  PricingMode,
  verifyPaymentOrderApi,
} from '../api/backendApi';
import { COLORS, RADIUS } from '../theme/theme';

interface CategoryPaymentModalProps {
  visible: boolean;
  pricingKey: string;
  pricingMode?: PricingMode;
  allowRankingOption?: boolean;
  targetType:
    | 'business_profile'
    | 'portfolio_profile'
    | 'esports_team'
    | 'poster_package'
    | 'emergency_provider';
  targetId?: string;
  fallbackLabel?: string;
  fallbackPriceInr?: number;
  accessToken: string | null;
  onClose: () => void;
  onSuccess: (result: { transactionId: string; amountInr: number }) => void;
}

type PaymentStep =
  | 'confirm'
  | 'processing'
  | 'success'
  | 'failed'
  | 'cancelled'
  | 'pending';

type PaymentMethodKey = 'upi' | 'card' | 'netbanking' | 'wallet';

const PAYMENT_METHODS: { key: PaymentMethodKey; label: string; sub: string }[] = [
  { key: 'upi', label: 'UPI Apps', sub: 'GPay, PhonePe, Paytm & UPI ID' },
  { key: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
  { key: 'netbanking', label: 'Net Banking', sub: 'All major Indian banks' },
  { key: 'wallet', label: 'Wallets', sub: 'Supported Razorpay wallets' },
];

function formatPaise(paise: number): string {
  const val = paise / 100;
  return `₹${val.toFixed(val % 1 === 0 ? 0 : 2)}`;
}

export const CategoryPaymentModal: React.FC<CategoryPaymentModalProps> = (props) => {
  if (!props.visible) return null;
  return (
    <CategoryPaymentModalInner
      key={`${props.pricingKey}-${props.targetId || 'none'}`}
      {...props}
    />
  );
};

const CategoryPaymentModalInner: React.FC<CategoryPaymentModalProps> = ({
  pricingKey,
  pricingMode: initialPricingMode = 'normal',
  allowRankingOption = false,
  targetType,
  targetId,
  fallbackLabel = 'UPM APP Listing',
  fallbackPriceInr = 55,
  accessToken,
  onClose,
  onSuccess,
}) => {
  const [selectedMode, setSelectedMode] = useState<PricingMode>(initialPricingMode);
  const [breakdown, setBreakdown] = useState<PaymentBreakdownDTO | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodKey>('upi');
  const [step, setStep] = useState<PaymentStep>('confirm');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [verifiedTx, setVerifiedTx] = useState<PaymentTransactionDTO | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPaymentBreakdownApi(pricingKey, selectedMode)
      .then((res) => {
        if (active) setBreakdown(res.breakdown || null);
      })
      .catch(() => {
        if (active) setBreakdown(null);
      })
      .finally(() => {
        if (active) setLoadingPrice(false);
      });
    return () => {
      active = false;
    };
  }, [pricingKey, selectedMode]);

  const basePaise = breakdown?.baseAmountPaise ?? fallbackPriceInr * 100;
  const platformFeePaise = breakdown?.platformFeeEnabled
    ? breakdown.platformFeePaise
    : 0;
  const taxPaise = breakdown?.taxPaise ?? 0;
  const totalPaise = breakdown?.totalAmountPaise ?? basePaise + platformFeePaise + taxPaise;
  const activeLabel = breakdown?.categoryLabel ?? fallbackLabel;
  const gatewayMode = breakdown?.gatewayMode ?? 'disabled';
  const gatewayConfigured = breakdown?.gatewayConfigured ?? false;

  const handleCancel = async () => {
    if (lastOrderId && accessToken && step !== 'success') {
      await failPaymentOrderApi(
        { orderId: lastOrderId, status: 'CANCELLED', reason: 'Cancelled by user' },
        accessToken
      ).catch(() => {});
    }
    onClose();
  };

  const handlePayNow = async () => {
    if (inFlightRef.current) return;
    if (!accessToken) {
      setErrorMsg('Please sign in to proceed with payment.');
      return;
    }

    inFlightRef.current = true;
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `iv_${pricingKey}_${targetId || 'new'}_${Date.now()}`;
    }
    setStep('processing');
    setErrorMsg('');

    try {
      const orderRes = await createPaymentOrderApi(
        {
          pricingKey,
          pricingMode: selectedMode,
          targetType,
          targetId,
          idempotencyKey: idempotencyKeyRef.current,
          paymentMethod: selectedMethod,
        },
        accessToken
      );
      const order = orderRes.order;
      setLastOrderId(order.orderId);

      let paymentId = '';
      let signature: string | undefined;

      if (order.mode === 'sandbox') {
        // Local dev without Razorpay keys configured
        paymentId = `pay_${selectedMethod}_${Date.now()}`;
        signature = 'verified_test_mode';
      } else if (Platform.OS === 'web') {
        // Load Razorpay Standard Checkout JS in browser
        if (!order.razorpayKeyId) {
          throw new Error('Razorpay key is not configured on the server.');
        }
        await new Promise<void>((resolve, reject) => {
          const w = window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (evt: string, cb: (r: { error?: { description?: string } }) => void) => void } };
          if (w.Razorpay) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Unable to load Razorpay Checkout.'));
          document.body.appendChild(script);
        });

        const checkoutResult = await new Promise<{
          razorpay_payment_id: string;
          razorpay_signature: string;
        }>((resolve, reject) => {
          const w = window as unknown as {
            Razorpay: new (opts: Record<string, unknown>) => {
              open: () => void;
              on: (evt: string, cb: (r: { error?: { description?: string; reason?: string } }) => void) => void;
            };
          };
          const rzp = new w.Razorpay({
            key: order.razorpayKeyId,
            amount: order.amountPaise,
            currency: order.currency || 'INR',
            name: 'UPM App',
            description: activeLabel,
            order_id: order.orderId,
            theme: { color: '#FF6900' },
            handler: (resp: {
              razorpay_payment_id?: string;
              razorpay_signature?: string;
            }) => {
              if (!resp?.razorpay_payment_id || !resp?.razorpay_signature) {
                reject(new Error('Incomplete payment response from Razorpay.'));
                return;
              }
              resolve({
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              });
            },
            modal: {
              ondismiss: () => {
                reject(new Error('Payment cancelled by user.'));
              },
            },
          });
          rzp.on('payment.failed', (resp) => {
            const reason =
              resp?.error?.description || resp?.error?.reason || 'Razorpay payment failed.';
            reject(new Error(reason));
          });
          rzp.open();
        });
        paymentId = checkoutResult.razorpay_payment_id;
        signature = checkoutResult.razorpay_signature;
      } else {
        // Native Android/iOS: open server-hosted Razorpay Checkout bridge via expo-web-browser
        const returnUrl = 'infovault://payment-callback';
        const checkoutUrl = `${API_BASE_URL}/api/pricing/checkout/${encodeURIComponent(
          order.orderId
        )}?redirect_uri=${encodeURIComponent(returnUrl)}`;
        const authResult = await WebBrowser.openAuthSessionAsync(checkoutUrl, returnUrl);
        if (authResult.type !== 'success' || !authResult.url) {
          await failPaymentOrderApi(
            { orderId: order.orderId, status: 'CANCELLED', reason: 'Cancelled by user' },
            accessToken
          ).catch(() => {});
          throw new Error('Payment cancelled by user.');
        }
        const parsed = new URL(authResult.url);
        const st = parsed.searchParams.get('status') || '';
        if (st === 'cancelled') {
          await failPaymentOrderApi(
            { orderId: order.orderId, status: 'CANCELLED', reason: 'Cancelled by user' },
            accessToken
          ).catch(() => {});
          throw new Error('Payment cancelled by user.');
        }
        if (st === 'failed') {
          const reason = parsed.searchParams.get('reason') || 'Razorpay payment failed.';
          await failPaymentOrderApi(
            { orderId: order.orderId, status: 'FAILED', reason },
            accessToken
          ).catch(() => {});
          throw new Error(reason);
        }
        paymentId = parsed.searchParams.get('razorpay_payment_id') || '';
        signature = parsed.searchParams.get('razorpay_signature') || '';
        if (!paymentId || !signature) {
          throw new Error('Payment verification details missing from Razorpay.');
        }
      }

      const verifyRes = await verifyPaymentOrderApi(
        {
          orderId: order.orderId,
          paymentId,
          signature,
          paymentMethod: selectedMethod,
        },
        accessToken
      );

      if (!verifyRes.verified) {
        setStep('failed');
        setErrorMsg('Payment verification could not be confirmed.');
        return;
      }

      setVerifiedTx(verifyRes.transaction);
      setStep('success');
      setTimeout(() => {
        onSuccess({
          transactionId: verifyRes.transaction.id,
          amountInr: verifyRes.transaction.amountInr,
        });
      }, 900);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unable to complete payment.';
      setErrorMsg(msg);
      const lower = msg.toLowerCase();
      if (lower.includes('cancel')) {
        setStep('cancelled');
      } else if (lower.includes('timeout') || lower.includes('network') || lower.includes('pending')) {
        setStep('pending');
      } else {
        setStep('failed');
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleCheckStatus = async () => {
    if (!accessToken || !lastOrderId || checkingStatus) return;
    setCheckingStatus(true);
    try {
      const res = await checkOrderStatusApi(lastOrderId, accessToken);
      const st = res.order.status.toUpperCase();
      if (st === 'SUCCESS' && res.order.verified) {
        setVerifiedTx(res.order);
        setStep('success');
        onSuccess({ transactionId: res.order.id, amountInr: res.order.amountInr });
      } else if (st === 'FAILED' || st === 'CANCELLED') {
        setStep(st === 'CANCELLED' ? 'cancelled' : 'failed');
        setErrorMsg(res.order.failureReason || `Payment status: ${st}`);
      } else {
        setErrorMsg('Payment is still pending confirmation from gateway.');
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to check order status.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleRetry = () => {
    idempotencyKeyRef.current = `iv_${pricingKey}_${targetId || 'new'}_${Date.now()}`;
    setErrorMsg('');
    setStep('confirm');
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={handleCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerBadge}>
              <ShieldCheck size={18} color={COLORS.primary} />
              <Text style={styles.headerTitle}>UPM APP Secure Payment</Text>
            </View>
            {step !== 'processing' ? (
              <TouchableOpacity onPress={handleCancel} style={styles.closeBtn}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            ) : null}
          </View>

          {step === 'processing' ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.stateTitle}>Processing Payment...</Text>
              <Text style={styles.stateSub}>
                Please wait while we verify your transaction securely with the server. Do not close this screen.
              </Text>
            </View>
          ) : step === 'success' ? (
            <View style={styles.stateBox}>
              <View style={styles.successCircle}>
                <Check size={32} color="#FFFFFF" strokeWidth={3} />
              </View>
              <Text style={styles.stateTitle}>Payment Successful</Text>
              <Text style={styles.stateSub}>
                {verifiedTx?.categoryLabel || activeLabel} verified.
              </Text>

              <View style={styles.receiptBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.rLabel}>Transaction ID</Text>
                  <Text style={styles.rVal} numberOfLines={1}>
                    {verifiedTx?.razorpayPaymentId || verifiedTx?.id?.slice(0, 12)}
                  </Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.rLabel}>Amount Paid</Text>
                  <Text style={styles.rVal}>{formatPaise(verifiedTx?.amountPaise ?? totalPaise)}</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.rLabel}>Method</Text>
                  <Text style={styles.rVal}>{(verifiedTx?.paymentMethod || selectedMethod).toUpperCase()}</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.rLabel}>Date & Time</Text>
                  <Text style={styles.rVal}>
                    {verifiedTx?.createdAt ? new Date(verifiedTx.createdAt).toLocaleString() : new Date().toLocaleString()}
                  </Text>
                </View>
              </View>

              {showReceipt && verifiedTx ? (
                <View style={styles.receiptExtra}>
                  <Text style={styles.receiptExtraTitle}>
                    Receipt #{verifiedTx.receiptNumber || verifiedTx.id.slice(0, 8)}
                  </Text>
                  <Text style={styles.receiptExtraText}>
                    Order: {verifiedTx.razorpayOrderId} • Status: VERIFIED
                  </Text>
                </View>
              ) : null}

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => setShowReceipt((v) => !v)}
                >
                  <Receipt size={15} color={COLORS.primary} />
                  <Text style={styles.secondaryBtnText}>
                    {showReceipt ? 'Hide Receipt' : 'View Receipt'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.payBtn, { flex: 1 }]}
                  onPress={() =>
                    onSuccess({
                      transactionId: verifiedTx?.id || '',
                      amountInr: verifiedTx?.amountInr ?? Math.round(totalPaise / 100),
                    })
                  }
                >
                  <Text style={styles.payBtnText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : step === 'failed' || step === 'cancelled' || step === 'pending' ? (
            <View style={styles.stateBox}>
              <View
                style={[
                  styles.statusCircle,
                  {
                    backgroundColor:
                      step === 'pending' ? '#FEF3C7' : '#FEE2E2',
                  },
                ]}
              >
                {step === 'pending' ? (
                  <Clock size={30} color="#B45309" />
                ) : step === 'cancelled' ? (
                  <AlertCircle size={30} color="#B91C1C" />
                ) : (
                  <XCircle size={30} color="#B91C1C" />
                )}
              </View>
              <Text style={styles.stateTitle}>
                {step === 'pending'
                  ? 'Payment Pending'
                  : step === 'cancelled'
                    ? 'Payment Cancelled'
                    : 'Payment Failed'}
              </Text>
              <Text style={styles.stateSub}>
                {errorMsg || 'Your payment could not be completed.'}
              </Text>

              <View style={styles.actionRow}>
                {lastOrderId ? (
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={handleCheckStatus}
                    disabled={checkingStatus}
                  >
                    {checkingStatus ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <>
                        <RefreshCw size={14} color={COLORS.primary} />
                        <Text style={styles.secondaryBtnText}>Check Status</Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity style={[styles.payBtn, { flex: 1 }]} onPress={handleRetry}>
                  <Text style={styles.payBtnText}>Retry Payment</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.subText}>
                Review your payment summary and choose a payment method.
              </Text>

              {loadingPrice ? (
                <ActivityIndicator
                  size="small"
                  color={COLORS.primary}
                  style={{ marginVertical: 16 }}
                />
              ) : (
                <View style={styles.summaryBox}>
                  {allowRankingOption && breakdown?.rankingTotalInr != null ? (
                    <View style={{ gap: 8, marginBottom: 10 }}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          onPress={() => setSelectedMode('normal')}
                          style={{
                            flex: 1,
                            paddingVertical: 10,
                            paddingHorizontal: 10,
                            borderRadius: RADIUS.md,
                            borderWidth: selectedMode === 'normal' ? 1.8 : 1,
                            borderColor: selectedMode === 'normal' ? COLORS.primary : COLORS.border,
                            backgroundColor: selectedMode === 'normal' ? '#FFF7ED' : '#FFFFFF',
                            alignItems: 'center',
                          }}
                        >
                          <Text style={{ fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.4 }}>
                            STANDARD
                          </Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: selectedMode === 'normal' ? COLORS.primary : COLORS.textPrimary, marginTop: 2 }}>
                            NORMAL ACCESS
                          </Text>
                          <Text style={{ fontSize: 15, fontWeight: '900', color: COLORS.textPrimary, marginTop: 2 }}>
                            ₹{breakdown.normalPriceInr ?? Math.round(basePaise / 100)}
                          </Text>
                          <Text style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 2 }}>
                            One-time payment
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setSelectedMode('ranking_total')}
                          style={{
                            flex: 1,
                            paddingVertical: 10,
                            paddingHorizontal: 10,
                            borderRadius: RADIUS.md,
                            borderWidth: selectedMode === 'ranking_total' ? 1.8 : 1,
                            borderColor: selectedMode === 'ranking_total' ? COLORS.primary : COLORS.border,
                            backgroundColor: selectedMode === 'ranking_total' ? '#111827' : '#FFFFFF',
                            alignItems: 'center',
                          }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Crown size={11} color="#FBBF24" />
                            <Text style={{ fontSize: 10, fontWeight: '900', color: selectedMode === 'ranking_total' ? '#FBBF24' : COLORS.primary, letterSpacing: 0.4 }}>
                              PREMIUM
                            </Text>
                          </View>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: selectedMode === 'ranking_total' ? '#FFFFFF' : COLORS.textPrimary, marginTop: 2 }}>
                            TOP RANKING
                          </Text>
                          <Text style={{ fontSize: 15, fontWeight: '900', color: selectedMode === 'ranking_total' ? '#FDBA74' : COLORS.primary, marginTop: 2 }}>
                            ₹{breakdown.rankingTotalInr}
                          </Text>
                          <Text style={{ fontSize: 10, color: selectedMode === 'ranking_total' ? '#D1D5DB' : COLORS.textSecondary, marginTop: 2 }}>
                            Optional upgrade
                          </Text>
                        </TouchableOpacity>
                      </View>
                      {selectedMode === 'ranking_total' || selectedMode === 'ranking_upgrade' ? (
                        <View
                          style={{
                            backgroundColor: '#111827',
                            borderWidth: 1,
                            borderColor: '#FF6900',
                            borderRadius: RADIUS.sm,
                            padding: 10,
                            gap: 3,
                          }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <Crown size={13} color="#FBBF24" />
                            <Text style={{ fontSize: 11, fontWeight: '900', color: '#FBBF24' }}>
                              RANKING UPGRADE BENEFITS
                            </Text>
                          </View>
                          <Text style={{ fontSize: 11, color: '#F9FAFB', lineHeight: 16 }}>
                            • Priority Top Ranking placement &amp; higher visibility in your category
                          </Text>
                          <Text style={{ fontSize: 11, color: '#F9FAFB', lineHeight: 16 }}>
                            • Enhanced profile prominence across local customer searches
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {pricingKey !== 'career_normal' ? (
                    <View
                      style={{
                        backgroundColor: '#FFF7ED',
                        borderWidth: 1,
                        borderColor: '#FED7AA',
                        borderRadius: RADIUS.sm,
                        padding: 10,
                        marginBottom: 8,
                        gap: 2,
                      }}
                    >
                      <Text style={{ fontSize: 10.5, fontWeight: '900', color: '#EA580C', letterSpacing: 0.4 }}>
                        LIFETIME FREE ACCESS • PAY ONCE. ENJOY FOREVER!
                      </Text>
                      <Text style={{ fontSize: 11, color: '#374151', lineHeight: 16 }}>
                        One-time purchase with lifetime profile access. No monthly/yearly subscription, no recharge, and no recurring payments. Upcoming features will be FREE on official launch.
                      </Text>
                    </View>
                  ) : null}

                  <Text style={styles.planLabel}>
                    {activeLabel}
                    {selectedMode === 'ranking_total' ? ' (With Top Ranking)' : ''}
                  </Text>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.bLabel}>Base Amount</Text>
                    <Text style={styles.bVal}>{formatPaise(basePaise)}</Text>
                  </View>
                  {platformFeePaise > 0 ? (
                    <View style={styles.breakdownRow}>
                      <Text style={styles.bLabel}>UPM APP Platform Fee</Text>
                      <Text style={styles.bVal}>{formatPaise(platformFeePaise)}</Text>
                    </View>
                  ) : null}
                  {taxPaise > 0 ? (
                    <View style={styles.breakdownRow}>
                      <Text style={styles.bLabel}>Applicable Taxes</Text>
                      <Text style={styles.bVal}>{formatPaise(taxPaise)}</Text>
                    </View>
                  ) : null}
                  <View style={[styles.breakdownRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Final Payable Amount</Text>
                    <Text style={styles.priceVal}>{formatPaise(totalPaise)}</Text>
                  </View>
                </View>
              )}

              <Text style={styles.sectionHeading}>Payment Method (Razorpay)</Text>
              <View style={styles.methodList}>
                {PAYMENT_METHODS.map((m) => {
                  const active = selectedMethod === m.key;
                  return (
                    <TouchableOpacity
                      key={m.key}
                      onPress={() => setSelectedMethod(m.key)}
                      style={[styles.methodCard, active && styles.methodCardActive]}
                    >
                      {m.key === 'upi' ? (
                        <Smartphone size={18} color={active ? COLORS.primary : '#4B5563'} />
                      ) : m.key === 'wallet' ? (
                        <Wallet size={18} color={active ? COLORS.primary : '#4B5563'} />
                      ) : (
                        <CreditCard size={18} color={active ? COLORS.primary : '#4B5563'} />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.methodTitle, active && { color: COLORS.primary }]}>
                          {m.label}
                        </Text>
                        <Text style={styles.methodSub}>{m.sub}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {!gatewayConfigured ? (
                <View style={styles.noticeBanner}>
                  <AlertCircle size={15} color="#B45309" />
                  <Text style={styles.noticeText}>
                    {gatewayMode === 'disabled'
                      ? 'Razorpay live credentials are not configured on the server yet. Live checkout is disabled until configured.'
                      : 'Razorpay Test Mode is active.'}
                  </Text>
                </View>
              ) : null}

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

              <TouchableOpacity
                style={styles.payBtn}
                onPress={handlePayNow}
                activeOpacity={0.85}
              >
                <Text style={styles.payBtnText}>
                  Pay Now {formatPaise(totalPaise)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerBadge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  closeBtn: { padding: 4 },
  subText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginBottom: 12 },
  summaryBox: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
    gap: 8,
  },
  planLabel: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bLabel: { fontSize: 13, color: '#4B5563', fontWeight: '600' },
  bVal: { fontSize: 13, color: '#111827', fontWeight: '700' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#FED7AA', paddingTop: 8, marginTop: 2 },
  totalLabel: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  priceVal: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  sectionHeading: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  methodList: { gap: 8, marginBottom: 12 },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  methodCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFF7ED' },
  methodTitle: { fontSize: 13.5, fontWeight: '700', color: '#111827' },
  methodSub: { fontSize: 11.5, color: '#6B7280' },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  noticeText: { flex: 1, fontSize: 11.5, color: '#92400E', fontWeight: '600' },
  errorText: { fontSize: 12.5, fontWeight: '600', color: '#DC2626', marginBottom: 10 },
  payBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  cancelBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  cancelText: { fontSize: 13.5, fontWeight: '700', color: COLORS.textSecondary },
  stateBox: { alignItems: 'center', paddingVertical: 20, gap: 10 },
  successCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  stateSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 10 },
  receiptBox: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    gap: 6,
    marginTop: 4,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  rLabel: { fontSize: 12.5, color: '#6B7280', fontWeight: '600' },
  rVal: { fontSize: 12.5, color: '#111827', fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  receiptExtra: {
    width: '100%',
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  receiptExtraTitle: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
  receiptExtraText: { fontSize: 11.5, color: '#4B5563', marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  secondaryBtnText: { fontSize: 13.5, fontWeight: '800', color: COLORS.primary },
});
