import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'outline';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'solid', disabled, style }: Props) {
  const solid = variant === 'solid';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        solid ? styles.solid : styles.outline,
        disabled && styles.disabled,
        pressed && !disabled && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={[styles.label, solid ? styles.labelSolid : styles.labelOutline]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: colors.ink },
  outline: { borderWidth: 1, borderColor: colors.ink },
  disabled: { opacity: 0.4 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 1.5 },
  labelSolid: { color: colors.white },
  labelOutline: { color: colors.ink },
});
