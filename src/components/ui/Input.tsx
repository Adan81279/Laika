// src/components/ui/Input.tsx
import React, { useContext, useState, useRef } from 'react';
import {
  View, TextInput, Text, TouchableOpacity,
  StyleSheet, TextInputProps, ViewStyle,
} from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, layout, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label, error, hint, leftIcon, rightIcon, onRightIconPress,
  containerStyle, required, ...props
}) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<any>(null);

  const fontSize = fontSizes.base * scaleFactor;
  const labelSize = fontSizes.sm * scaleFactor;

  const borderColor = error
    ? colors.status.error
    : focused
    ? highContrast ? colors.highContrast.border : colors.primary
    : highContrast ? colors.highContrast.border : colors.border.default;

  const bgColor = highContrast ? colors.highContrast.surface : colors.background.input;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const labelColor = highContrast ? colors.highContrast.text : colors.text.secondary;

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity
        onPress={() => inputRef.current?.focus()}
        activeOpacity={1}
        accessible={false}
      >
        <Text
          style={[styles.label, { fontSize: labelSize, color: labelColor }]}
          accessibilityElementsHidden={true}
          importantForAccessibility="no"
        >
          {label}{required ? ' *' : ''}
        </Text>
      </TouchableOpacity>

      <View style={[styles.inputWrapper, { backgroundColor: bgColor, borderColor, borderWidth: focused ? 2 : 1.5 }]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          ref={inputRef}
          style={[styles.input, { fontSize, color: textColor, flex: 1 }]}
          placeholderTextColor={highContrast ? '#888' : colors.text.tertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={`${label}${required ? ', requerido' : ''}`}
          accessibilityHint={hint}
          accessibilityState={{ disabled: props.editable === false }}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={styles.rightIcon}
            accessibilityRole="button"
            accessibilityLabel="Acción del campo"
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text
          style={[styles.error, { fontSize: labelSize }]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          ⚠ {error}
        </Text>
      )}
      {hint && !error && (
        <Text style={[styles.hint, { fontSize: labelSize }]} accessibilityElementsHidden>
          {hint}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: {
    fontWeight: fontWeights.medium,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    height: layout.inputHeight,
    paddingHorizontal: spacing.base,
  },
  input: { paddingVertical: 0 },
  leftIcon: { marginRight: spacing.sm },
  rightIcon: { marginLeft: spacing.sm, padding: 4 },
  error: { color: colors.status.error, marginTop: spacing.xs, fontWeight: fontWeights.medium },
  hint: { color: colors.text.tertiary, marginTop: spacing.xs },
});
