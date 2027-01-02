import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Eye, EyeOff, Lock, Phone, User, UserPlus } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface AuthScreensProps {
  initialMode?: 'login' | 'register';
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  initialMode = 'login',
}) => {
  const insets = useSafeAreaInsets();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (busy) return;
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your username or phone number.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your password.');
      return;
    }
    setBusy(true);
    try {
      await login(identifier.trim(), loginPassword);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async () => {
    if (busy) return;
    setError('');
    if (fullName.trim().length < 2) {
      setError('Full name is required (at least 2 characters).');
      return;
    }
    const digits = phoneNumber.replace(/[^0-9]/g, '');
    if (!/^[+]?[0-9\s()-]{8,20}$/.test(phoneNumber.trim()) || digits.length < 8 || digits.length > 15) {
      setError('Please enter a valid phone number (8-15 digits).');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username.trim())) {
      setError('Username must be 3-30 characters (letters, numbers, _, ., -).');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters with letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await register({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        username: username.trim().toLowerCase(),
        password,
        confirmPassword,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 20) + 16,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandHeader}>
          <Image
            source={require('../../assets/upm-logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 22, fontWeight: '900', letterSpacing: 0.6, marginTop: 6 }}>
            <Text style={{ color: '#0F172A' }}>UPM </Text>
            <Text style={{ color: '#FF6900' }}>App</Text>
          </Text>
          <Text style={styles.brandSubTagline}>Everything Around You</Text>
          <Text style={styles.brandTagline}>
            {mode === 'login'
              ? 'Sign in to your UPM App account'
              : 'Create your UPM App account'}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
              onPress={() => {
                setMode('login');
                setError('');
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'login' && styles.tabTextActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'register' && styles.tabBtnActive]}
              onPress={() => {
                setMode('register');
                setError('');
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'register' && styles.tabTextActive,
                ]}
              >
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {mode === 'login' ? (
            <View style={styles.formBody}>
              <Text style={styles.label}>Username or Phone Number</Text>
              <View style={styles.inputRow}>
                <User size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder="Enter username or phone number"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                />
              </View>

              <Text style={styles.label}>Password</Text>
              <View style={styles.inputRow}>
                <Lock size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={loginPassword}
                  onChangeText={setLoginPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showLoginPwd}
                />
                <TouchableOpacity onPress={() => setShowLoginPwd((v) => !v)}>
                  {showLoginPwd ? (
                    <EyeOff size={18} color="#6B7280" />
                  ) : (
                    <Eye size={18} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleLogin}
                disabled={busy}
                activeOpacity={0.85}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Sign In</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formBody}>
              <Text style={styles.label}>Full Name *</Text>
              <View style={styles.inputRow}>
                <User size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <Text style={styles.label}>Phone Number *</Text>
              <View style={styles.inputRow}>
                <Phone size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="+91 98765 43210"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={styles.label}>Username *</Text>
              <View style={styles.inputRow}>
                <UserPlus size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={username}
                  onChangeText={(txt) => setUsername(txt.replace(/\s+/g, '').toLowerCase())}
                  placeholder="e.g. aravind_kumar"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                />
              </View>
              <Text style={styles.fieldHint}>
                3–30 characters: letters, numbers, _, ., -
              </Text>

              <Text style={styles.label}>Password *</Text>
              <View style={styles.inputRow}>
                <Lock size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min 8 chars (letters & numbers)"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showRegPwd}
                />
                <TouchableOpacity onPress={() => setShowRegPwd((v) => !v)}>
                  {showRegPwd ? (
                    <EyeOff size={18} color="#6B7280" />
                  ) : (
                    <Eye size={18} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.fieldHint}>
                At least 8 characters including letters and numbers
              </Text>

              <Text style={styles.label}>Confirm Password *</Text>
              <View style={styles.inputRow}>
                <Lock size={18} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showRegPwd}
                />
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleRegister}
                disabled={busy}
                activeOpacity={0.85}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Create Account</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  brandLogo: { width: 250, height: 190, marginBottom: 2 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  brandHeader: { alignItems: 'center', marginBottom: 14 },
  brandText: { fontSize: 34, fontWeight: '900', letterSpacing: -0.5 },
  brandStore: { color: '#111827' },
  brandMate: { color: COLORS.primary },
  brandSubTagline: {
    fontSize: 13.5,
    color: '#111827',
    fontWeight: '600',
    marginTop: 4,
  },
  brandTagline: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FED7AA',
    ...SHADOWS.card,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.subtle,
  },
  tabText: { fontSize: 14, fontWeight: '700', color: '#6B7280' },
  tabTextActive: { color: COLORS.primary, fontWeight: '800' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  formBody: { gap: 10 },
  label: { fontSize: 12.5, fontWeight: '700', color: '#374151', marginTop: 4 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 14, color: '#111827' },
  fieldHint: { fontSize: 11.5, color: '#6B7280', marginTop: -4, marginLeft: 2 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
