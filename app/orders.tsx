import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { colors } from '@/constants/theme';
import { getOrders, type Order } from '@/lib/database';
import { formatBRL, formatDate, formatTime } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';

export default function OrdersScreen() {
  const db = useSQLiteContext();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getOrders(db).then((list) => {
        setOrders(list);
        setLoaded(true);
      });
    }, [db])
  );

  async function resend(order: Order) {
    try {
      await openWhatsApp(order.message);
    } catch {
      Alert.alert('Não foi possível abrir o WhatsApp', 'Confira se o aplicativo está instalado.');
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <AppHeader showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>MEUS PEDIDOS</Text>
          <Text style={styles.sectionSubtitle}>{orders.length} PEDIDOS</Text>
        </View>

        {loaded && orders.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Você ainda não fez nenhum pedido.</Text>
            <Button label="VER PRODUTOS" onPress={() => router.navigate('/')} />
          </View>
        )}

        {orders.map((order) => {
          const date = new Date(order.createdAt);
          return (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.code}>#{order.code}</Text>
                <Text style={styles.date}>
                  {formatDate(date)} · {formatTime(date)}
                </Text>
              </View>
              <Text style={styles.status}>{order.status.toUpperCase()}</Text>

              {order.items.map((item, index) => (
                <View key={index} style={styles.line}>
                  <Text style={styles.lineText} numberOfLines={2}>
                    {item.quantity}x {item.title}
                    <Text style={styles.variant}>
                      {'  '}({[item.size, item.color].filter(Boolean).join(', ')})
                    </Text>
                  </Text>
                  <Text style={styles.lineValue}>{formatBRL(item.price * item.quantity)}</Text>
                </View>
              ))}

              <View style={styles.meta}>
                <Text style={styles.metaText}>Entrega: {formatBRL(order.deliveryFee)}</Text>
                <Text style={styles.metaText}>Pagamento: {order.paymentMethod}</Text>
                <Text style={styles.metaText} numberOfLines={2}>
                  Endereço: {order.address}
                </Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <Text style={styles.totalValue}>{formatBRL(order.total)}</Text>
              </View>

              <Button label="REENVIAR PELO WHATSAPP" variant="outline" onPress={() => resend(order)} />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40, maxWidth: 680, width: '100%', alignSelf: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  sectionSubtitle: { fontSize: 9, letterSpacing: 1, color: colors.soft },
  empty: { alignItems: 'center', gap: 16, paddingVertical: 50 },
  emptyText: { fontSize: 13, color: colors.muted },
  card: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: colors.surface,
    gap: 4,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 15, fontWeight: '800', color: colors.ink, letterSpacing: 1 },
  date: { fontSize: 11, color: colors.muted },
  status: { fontSize: 9, letterSpacing: 1.5, color: colors.soft, marginBottom: 10 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 5 },
  lineText: { flex: 1, fontSize: 13, color: colors.ink },
  variant: { fontSize: 11, color: colors.soft },
  lineValue: { fontSize: 13, color: colors.ink },
  meta: { marginTop: 10, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: colors.lineStrong, gap: 4 },
  metaText: { fontSize: 11, color: colors.muted },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 14 },
  totalLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  totalValue: { fontSize: 17, fontWeight: '800', color: colors.ink },
});
