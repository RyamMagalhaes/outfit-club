import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BagIcon } from '@/components/BagIcon';
import { STORE } from '@/config/store';
import { colors } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';

type Props = {
  /** Mostra a seta de voltar no lugar do menu ☰. */
  showBack?: boolean;
  /** Esconde a sacola (usado na própria tela do carrinho). */
  hideBag?: boolean;
  /** Ícones extras antes da sacola (busca, favoritos...). */
  actions?: ReactNode;
};

export function AppHeader({ showBack, hideBag, actions }: Props) {
  const { openMenu, cartCount } = useStore();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={styles.header}>
      {showBack ? (
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Voltar">
          <Text style={styles.menuIcon}>←</Text>
        </Pressable>
      ) : (
        <Pressable onPress={openMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel="Abrir menu">
          <Text style={styles.menuIcon}>☰</Text>
        </Pressable>
      )}

      <Pressable onPress={() => router.navigate('/')} accessibilityRole="link">
        <Text style={styles.logo}>{STORE.logoText}</Text>
      </Pressable>

      <View style={styles.actions}>
        {actions}
        {!hideBag && (
          <Pressable
            onPress={() => router.navigate('/cart')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Meu carrinho, ${cartCount} itens`}
          >
            <BagIcon count={cartCount} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 75,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.line,
    backgroundColor: colors.bg,
  },
  menuIcon: { fontSize: 22, color: colors.ink },
  logo: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: colors.ink,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minWidth: 22,
    justifyContent: 'flex-end',
  },
});
