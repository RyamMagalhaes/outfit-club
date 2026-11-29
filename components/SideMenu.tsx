import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { STORE } from '@/config/store';
import { colors } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';

type Item = { label: string; onPress: () => void; right?: string };

const filterRoute = (filter: string) =>
  router.navigate({ pathname: '/', params: { filter, t: String(Date.now()) } });

export function SideMenu() {
  const { menuOpen, closeMenu, cartCount, favorites } = useStore();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(width * 0.82, 340);

  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(false);

  // O Modal precisa existir enquanto abre e enquanto a animação de fechar termina.
  if (menuOpen && !mounted) setMounted(true);

  useEffect(() => {
    if (menuOpen) {
      Animated.timing(progress, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [menuOpen, progress]);

  // Navega só depois que o menu terminou de fechar (evita falha de navegação no iOS).
  function go(action: () => void) {
    closeMenu();
    setTimeout(action, 260);
  }

  const items: Item[] = [
    { label: 'Início', onPress: () => filterRoute('home') },
    { label: 'Todos os produtos', onPress: () => filterRoute('all') },
    { label: 'Masculino', onPress: () => filterRoute('men') },
    { label: 'Feminino', onPress: () => filterRoute('women') },
    { label: 'Calçados', onPress: () => filterRoute('shoes') },
    { label: 'Acessórios', onPress: () => filterRoute('accessories') },
    {
      label: 'Favoritos',
      onPress: () => filterRoute('favorites'),
      right: favorites.length ? String(favorites.length) : undefined,
    },
    {
      label: 'Meu carrinho',
      onPress: () => router.navigate('/cart'),
      right: cartCount ? String(cartCount) : undefined,
    },
    { label: 'Meus pedidos', onPress: () => router.navigate('/orders') },
    { label: `Sobre a ${STORE.name}`, onPress: () => router.navigate('/about') },
  ];

  return (
    <Modal transparent visible={mounted} animationType="none" onRequestClose={closeMenu} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} accessibilityLabel="Fechar menu" />
        </Animated.View>

        <Animated.View
          style={[
            styles.panel,
            {
              width: panelWidth,
              transform: [
                { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-panelWidth, 0] }) },
              ],
            },
          ]}
        >
          <SafeAreaView style={styles.panelInner} edges={['top', 'bottom', 'left']}>
            <View style={styles.panelHeader}>
              <Text style={styles.logo}>{STORE.logoText}</Text>
              <Pressable onPress={closeMenu} hitSlop={12} accessibilityLabel="Fechar menu">
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {items.map((item) => (
                <Pressable
                  key={item.label}
                  onPress={() => go(item.onPress)}
                  style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
                  accessibilityRole="button"
                >
                  <Text style={styles.rowLabel}>{item.label}</Text>
                  {item.right && (
                    <View style={styles.count}>
                      <Text style={styles.countText}>{item.right}</Text>
                    </View>
                  )}
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.footer}>{STORE.tagline}</Text>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(41,40,32,0.45)',
  },
  panel: {
    height: '100%',
    backgroundColor: colors.bg,
    borderRightWidth: 0.5,
    borderRightColor: colors.line,
  },
  panelInner: { flex: 1 },
  panelHeader: {
    minHeight: 75,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.line,
  },
  logo: { fontSize: 20, fontWeight: '800', letterSpacing: 2.5, color: colors.ink },
  close: { fontSize: 20, color: colors.ink },
  row: {
    paddingHorizontal: 22,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.line,
  },
  rowLabel: { fontSize: 14, color: colors.ink, letterSpacing: 0.5 },
  count: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  footer: {
    padding: 22,
    fontSize: 9,
    letterSpacing: 2,
    color: colors.soft,
    textTransform: 'uppercase',
  },
});
