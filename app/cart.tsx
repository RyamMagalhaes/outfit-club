import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { colors } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { calcTotals } from '@/lib/cart';
import { MAX_QUANTITY } from '@/lib/database';
import { formatBRL } from '@/lib/format';
import { getColorOptions, getSizeOptions } from '@/lib/products';

export default function CartScreen() {
  const { cart, setQuantity, removeItem, changeVariant } = useStore();
  const [editingId, setEditingId] = useState<number | null>(null);
  const { subtotal, deliveryFee, total } = calcTotals(cart);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <AppHeader showBack hideBag />

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>SEU CARRINHO ESTÁ VAZIO</Text>
          <Text style={styles.emptyText}>Escolha suas peças favoritas e elas aparecem aqui.</Text>
          <Button label="VER PRODUTOS" onPress={() => router.navigate('/')} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>MEU CARRINHO</Text>
              <Text style={styles.sectionSubtitle}>
                {cart.reduce((sum, item) => sum + item.quantity, 0)} ITENS
              </Text>
            </View>

            {cart.map((item) => {
              const editing = editingId === item.id;
              return (
                <View key={item.id} style={styles.item}>
                  <View style={styles.itemRow}>
                    <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
                      <Image source={{ uri: item.thumbnail }} style={styles.thumb} contentFit="cover" />
                    </Pressable>

                    <View style={styles.itemInfo}>
                      <Text numberOfLines={2} style={styles.itemTitle}>
                        {item.title}
                      </Text>
                      <Text style={styles.itemVariant}>
                        {item.size === 'Único' ? '' : `Tam. ${item.size}  ·  `}
                        {item.color}
                      </Text>
                      <Text style={styles.itemPrice}>{formatBRL(item.price * item.quantity)}</Text>

                      <View style={styles.itemActions}>
                        <View style={styles.stepper}>
                          <Pressable
                            style={styles.stepButton}
                            onPress={() => setQuantity(item.id, item.quantity - 1)}
                            hitSlop={6}
                            accessibilityLabel="Diminuir quantidade"
                          >
                            <Text style={styles.stepText}>−</Text>
                          </Pressable>
                          <Text style={styles.qty}>{item.quantity}</Text>
                          <Pressable
                            style={[styles.stepButton, item.quantity >= MAX_QUANTITY && { opacity: 0.3 }]}
                            onPress={() => setQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= MAX_QUANTITY}
                            hitSlop={6}
                            accessibilityLabel="Aumentar quantidade"
                          >
                            <Text style={styles.stepText}>+</Text>
                          </Pressable>
                        </View>

                        <Pressable onPress={() => setEditingId(editing ? null : item.id)} hitSlop={8}>
                          <Text style={styles.link}>{editing ? 'FECHAR' : 'ALTERAR'}</Text>
                        </Pressable>
                        <Pressable onPress={() => removeItem(item.id)} hitSlop={8}>
                          <Text style={styles.link}>REMOVER</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>

                  {editing && (
                    <View style={styles.editor}>
                      <Text style={styles.editorLabel}>COR</Text>
                      <View style={styles.optionRow}>
                        {getColorOptions({ id: item.productId, category: item.category }).map((option) => {
                          const active = option.name === item.color;
                          return (
                            <Pressable
                              key={option.name}
                              onPress={() => changeVariant(item.id, item.size, option.name)}
                              style={[styles.swatchRing, active && styles.swatchRingActive]}
                              accessibilityLabel={`Cor ${option.name}`}
                            >
                              <View style={[styles.swatch, { backgroundColor: option.hex }]} />
                            </Pressable>
                          );
                        })}
                      </View>

                      <Text style={[styles.editorLabel, { marginTop: 14 }]}>TAMANHO</Text>
                      <View style={styles.optionRow}>
                        {getSizeOptions({ id: item.productId, category: item.category }).map((option) => {
                          const active = option === item.size;
                          return (
                            <Pressable
                              key={option}
                              onPress={() => changeVariant(item.id, option, item.color)}
                              style={[styles.sizeChip, active && styles.sizeChipActive]}
                            >
                              <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{option}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}

            <View style={styles.summary}>
              <SummaryRow label="Subtotal" value={formatBRL(subtotal)} />
              <SummaryRow label="Entrega" value={formatBRL(deliveryFee)} />
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <Text style={styles.totalValue}>{formatBRL(total)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bar}>
            <Button label="FINALIZAR PEDIDO" onPress={() => router.push('/checkout')} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 30 },
  emptyTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  emptyText: { fontSize: 12, color: colors.muted, textAlign: 'center', marginBottom: 8 },
  content: { padding: 20, paddingBottom: 30, maxWidth: 680, width: '100%', alignSelf: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  sectionSubtitle: { fontSize: 9, letterSpacing: 1, color: colors.soft },
  item: { paddingVertical: 18, borderBottomWidth: 0.5, borderBottomColor: colors.line },
  itemRow: { flexDirection: 'row', gap: 14 },
  thumb: { width: 88, height: 108, backgroundColor: colors.imageBg },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: 13, fontWeight: '600', color: colors.ink },
  itemVariant: { fontSize: 11, color: colors.soft, marginTop: 5 },
  itemPrice: { fontSize: 13, color: colors.ink, marginTop: 6, fontWeight: '600' },
  itemActions: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 'auto', paddingTop: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.lineStrong },
  stepButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 16, color: colors.ink },
  qty: { minWidth: 26, textAlign: 'center', fontSize: 12, color: colors.ink },
  link: { fontSize: 9, letterSpacing: 1, color: colors.muted, textDecorationLine: 'underline' },
  editor: { marginTop: 16, padding: 14, backgroundColor: colors.surface },
  editorLabel: { fontSize: 10, letterSpacing: 1.5, fontWeight: '700', color: colors.ink, marginBottom: 10 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatchRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRingActive: { borderColor: colors.ink },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 0.5, borderColor: colors.lineInput },
  sizeChip: {
    minWidth: 42,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
  },
  sizeChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  sizeText: { fontSize: 11, color: colors.ink },
  sizeTextActive: { color: colors.white },
  summary: { marginTop: 22, gap: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 13, color: colors.muted },
  summaryValue: { fontSize: 13, color: colors.ink },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 14,
    marginTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: colors.lineStrong,
  },
  totalLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  totalValue: { fontSize: 17, fontWeight: '800', color: colors.ink },
  bar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 0.5,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
});
