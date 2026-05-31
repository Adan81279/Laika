// src/screens/RegisterScreen.tsx
import React, { useState, useContext } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Modal,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

interface Props { onNavigateToLogin: () => void }

export const RegisterScreen: React.FC<Props> = ({ onNavigateToLogin }) => {
  const { register } = useAuth();
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPass, setShowPass] = useState(false);

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'El nombre es requerido';
    if (!form.email.trim()) errs.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Email inválido';
    if (!form.password) errs.password = 'La contraseña es requerida';
    else if (form.password.length < 6) errs.password = 'Mínimo 6 caracteres';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Las contraseñas no coinciden';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      setSuccessModal(true);
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;

  return (
    <KeyboardAvoidingView style={[{ flex: 1, backgroundColor: bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

      <Modal visible={successModal} transparent animationType="fade" onRequestClose={() => {}}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.background.elevated, borderRadius: 20, padding: 28, alignItems: 'center', gap: 16, maxWidth: 380, width: '100%', borderWidth: 1, borderColor: colors.border.default }}>
            <Text style={{ fontSize: 56 }}>🎉</Text>
            <Text style={{ color: colors.text.primary, fontSize: fontSizes.xl, fontWeight: fontWeights.bold, textAlign: 'center' }}>¡Cuenta creada!</Text>
            <Text style={{ color: colors.text.secondary, textAlign: 'center' }}>Tu cuenta fue creada exitosamente. Ahora puedes iniciar sesión.</Text>
            <TouchableOpacity
              style={{ backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32, marginTop: 8 }}
              onPress={onNavigateToLogin}
              accessibilityRole="button" accessibilityLabel="Ir al login"
            >
              <Text style={{ color: colors.white, fontWeight: fontWeights.bold, fontSize: fontSizes.base }}>Ir al Login →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor, fontSize: fontSizes.xxl * scaleFactor }]}
            accessibilityRole="header">
            Crear cuenta
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
            Únete a TicketMaster y no te pierdas ningún evento
          </Text>
        </View>

        {errorMsg ? (
          <View style={{ backgroundColor: colors.status.error + '22', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.status.error }}>
            <Text style={{ color: colors.status.error, textAlign: 'center' }} accessibilityRole="alert">❌ {errorMsg}</Text>
          </View>
        ) : null}
        <Input label="Nombre completo" value={form.name} onChangeText={v => set('name', v)}
          error={errors.name} autoCapitalize="words" autoComplete="name" required
          leftIcon={<Text style={{ color: colors.text.secondary }}>👤</Text>} />

        <Input label="Correo electrónico" value={form.email} onChangeText={v => set('email', v)}
          error={errors.email} keyboardType="email-address" autoCapitalize="none" required
          leftIcon={<Text style={{ color: colors.text.secondary }}>✉</Text>} />

        <Input label="Teléfono (opcional)" value={form.phone} onChangeText={v => set('phone', v)}
          keyboardType="phone-pad"
          leftIcon={<Text style={{ color: colors.text.secondary }}>📱</Text>} />

        <Input label="Contraseña" value={form.password} onChangeText={v => set('password', v)}
          error={errors.password} secureTextEntry={!showPass} required
          hint="Mínimo 6 caracteres"
          leftIcon={<Text style={{ color: colors.text.secondary }}>🔒</Text>}
          rightIcon={<Text style={{ color: colors.text.secondary }}>{showPass ? '🙈' : '👁'}</Text>}
          onRightIconPress={() => setShowPass(v => !v)} />

        <Input label="Confirmar contraseña" value={form.confirmPassword} onChangeText={v => set('confirmPassword', v)}
          error={errors.confirmPassword} secureTextEntry={!showPass} required
          leftIcon={<Text style={{ color: colors.text.secondary }}>🔒</Text>} />

        <Button label="Crear cuenta" onPress={handleRegister} loading={loading} fullWidth size="lg"
          style={{ marginTop: spacing.md }}
          accessibilityHint="Crear tu cuenta con los datos ingresados" />

        <View style={styles.loginRow}>
          <Text style={{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }}>
            ¿Ya tienes cuenta?{' '}
          </Text>
          <TouchableOpacity onPress={onNavigateToLogin} accessibilityRole="link" accessibilityLabel="Ir al inicio de sesión">
            <Text style={{ color: colors.primary, fontWeight: fontWeights.semibold, fontSize: fontSizes.sm * scaleFactor }}>
              Iniciar sesión
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: spacing.base },
  header: { marginBottom: spacing.xl, marginTop: spacing.xl },
  title: { fontWeight: fontWeights.extrabold, marginBottom: spacing.sm },
  subtitle: {},
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl, paddingBottom: spacing.xl },
});
