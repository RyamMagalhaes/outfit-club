import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

type Props = { count?: number; size?: number; color?: string };

/** Ícone de sacola desenhado com Views (mantém o visual de linhas do app) + contador. */
export function BagIcon({ count = 0, size = 22, color = colors.ink }: Props) {
  const bodyW = size * 0.86;
  const bodyH = size * 0.68;

  return (
    <View style={{ width: size + 8, height: size + 4, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View
        style={{
          width: bodyW * 0.5,
          height: size * 0.34,
          borderWidth: 1.6,
          borderBottomWidth: 0,
          borderColor: color,
          borderTopLeftRadius: 99,
          borderTopRightRadius: 99,
          marginBottom: -1,
        }}
      />
      <View style={{ width: bodyW, height: bodyH, borderWidth: 1.6, borderColor: color }} />

      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
});
