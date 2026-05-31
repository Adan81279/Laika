// src/screens/LoginScreen.tsx
import React, { useState, useContext, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, TextInput as RNTextInput,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

interface Props { onNavigateToRegister: () => void }

export const LoginScreen: React.FC<Props> = ({ onNavigateToRegister }) => {
  const { login, loginAsGuest, isLoading } = useAuth();
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const passwordRef = useRef<any>(null);

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;

  const validate = () => {
    const errs: typeof errors = {};
    if (!email.trim()) errs.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Ingresa un email válido';
    if (!password) errs.password = 'La contraseña es requerida';
    else if (password.length < 6) errs.password = 'Mínimo 6 caracteres';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Credenciales incorrectas. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    try { await loginAsGuest(); }
    catch { setErrorMsg('No se pudo continuar como invitado'); }
    finally { setLoading(false); }
  };

  const QuickAccess = ({ label, hint, email: qEmail, password: qPass, icon }: {
    label: string; hint: string; email: string; password: string; icon: string;
  }) => (
    <TouchableOpacity
      style={[styles.quickBtn, { borderColor: colors.border.default, backgroundColor: colors.background.surface }]}
      onPress={() => { setEmail(qEmail); setPassword(qPass); }}
      accessibilityRole="button"
      accessibilityLabel={`Acceso rápido como ${label}`}
      accessibilityHint={hint}
    >
      <Text style={{ fontSize: fontSizes.xl }}>{icon}</Text>
      <Text style={[styles.quickLabel, { color: textColor, fontSize: fontSizes.sm * scaleFactor }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header} accessibilityRole="header">
          <Text style={[styles.logo, { fontSize: fontSizes.hero * scaleFactor }]}>🎫</Text>
          <Text style={[styles.appName, { color: colors.primary, fontSize: fontSizes.xxl * scaleFactor }]}>
            TicketMaster
          </Text>
          <Text style={[styles.tagline, { color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
            Tu puerta al mejor entretenimiento
          </Text>
        </View>

        {/* Acceso rápido demo */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
            ACCESO RÁPIDO (DEMO)
          </Text>
          <View style={styles.quickRow}>
            <QuickAccess label="Usuario" hint="Llena el formulario como usuario normal" email="maria@email.com" password="user123" icon="👤" />
            <QuickAccess label="Admin" hint="Llena el formulario como administrador" email="admin@ticketmaster.mx" password="admin123" icon="⚙️" />
          </View>
        </View>

        {/* Error message */}
        {errorMsg ? (
          <View style={{ backgroundColor: colors.status.error + '22', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.status.error }}>
            <Text style={{ color: colors.status.error, textAlign: 'center', fontWeight: fontWeights.medium }} accessibilityLiveRegion="polite" accessibilityRole="alert">
              ❌ {errorMsg}
            </Text>
          </View>
        ) : null}

        {/* Formulario */}
        <View style={styles.form}>
          <Input
            label="Correo electrónico"
            value={email}
            onChangeText={t => { setEmail(t); setErrors(e => ({ ...e, email: undefined })); setErrorMsg(''); }}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            required
            leftIcon={<Text style={{ color: colors.text.secondary }}>✉</Text>}
          />
          <Input
            label="Contraseña"
            value={password}
            onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: undefined })); }}
            error={errors.password}
            secureTextEntry={!showPassword}
            autoComplete="password"
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            required
            leftIcon={<Text style={{ color: colors.text.secondary }}>🔒</Text>}
            rightIcon={<Text style={{ color: colors.text.secondary }}>{showPassword ? '🙈' : '👁'}</Text>}
            onRightIconPress={() => setShowPassword(v => !v)}
          />

          <Button
            label="Iniciar Sesión"
            onPress={handleLogin}
            loading={loading}
            fullWidth
            size="lg"
            accessibilityHint="Ingresa a tu cuenta con el email y contraseña"
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={[styles.dividerText, { color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>o</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            label="Continuar como Invitado 👀"
            onPress={handleGuest}
            variant="outline"
            fullWidth
            accessibilityHint="Explora eventos sin registrarte. Funciones limitadas."
          />
        </View>

        {/* Registro */}
        <View style={styles.registerRow}>
          <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
            ¿No tienes cuenta?{' '}
          </Text>
          <TouchableOpacity
            onPress={onNavigateToRegister}
            accessibilityRole="link"
            accessibilityLabel="Crear cuenta nueva"
          >
            <Text style={[{ color: colors.primary, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>
              Crear cuenta
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.base, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  logo: { marginBottom: spacing.sm },
  appName: { fontWeight: fontWeights.extrabold, letterSpacing: -0.5 },
  tagline: { marginTop: spacing.xs },
  section: { marginBottom: spacing.lg },
  sectionLabel: { letterSpacing: 1, marginBottom: spacing.sm, fontWeight: fontWeights.semibold },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  quickBtn: {
    flex: 1, alignItems: 'center', padding: spacing.md,
    borderRadius: borderRadius.lg, borderWidth: 1.5, gap: 4,
  },
  quickLabel: { fontWeight: fontWeights.medium },
  form: { gap: 0 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border.default },
  dividerText: { marginHorizontal: spacing.md },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
});
