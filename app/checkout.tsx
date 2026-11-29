import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { STORE } from '@/config/store';
import { colors } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { calcTotals } from '@/lib/cart';
import { createOrder } from '@/lib/database';
import { formatBRL, maskPhone } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';

type Errors = Partial<Record<'name' | 'phone' | 'address' | 'payment', string>>;

export default function CheckoutScreen() {
  const db = useSQLiteContext();
  const { cart, reloadCart } = useStore();
  const { subtotal, deliveryFee, total } = calcTotals(cart);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);

  function validate() {
    const next: Errors = {};
    if (name.trim().length < 3) next.name = 'Informe seu nome completo.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) next.phone = 'Informe o telefone com DDD.';
    if (address.trim().length < 8) next.address = 'Informe rua, número, bairro e cidade.';
    if (!payment) next.payment = 'Escolha a forma de pagamento.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (sending || !validate() || !payment) return;
    setSending(true);

    try {
      const order = await createOrder(db, {
        customerName: name.trim(),
        phone,
        address: address.trim(),
        paymentMethod: payment,
        items: cart,
      });
      await reloadCart();
      router.dismissAll();
      router.push('/orders');

      try {
        await openWhatsApp(order.message);
      } catch {
        Alert.alert(
          'Pedido salvo',
          'Não conseguimos abrir o WhatsApp. Em "Meus pedidos" você pode reenviar a mensagem.'
        );
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o pedido. Tente novamente.');
    } finally {
      setSending(false);
    }
  }

  if (cart.length === 0 && !sending) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <AppHeader showBack hideBag />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Seu carrinho está vazio.</Text>
          <Button label="VER PRODUTOS" onPress={() => router.navigate('/')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <AppHeader showBack hideBag />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>FINALIZAR PEDIDO</Text>

          <Field label="NOME" error={errors.name}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Seu nome completo"
              placeholderTextColor={colors.soft}
              style={styles.input}
              autoCapitalize="words"
              textContentType="name"
            />
          </Field>

          <Field label="TELEFONE" error={errors.phone}>
            <TextInput
              value={phone}
              onChangeText={(text) => setPhone(maskPhone(text))}
              placeholder="(91) 90000-0000"
              placeholderTextColor={colors.soft}
              style={styles.input}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
            />
          </Field>

          <Field label="ENDEREÇO DE ENTREGA" error={errors.address}>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Rua, número, bairro, cidade e ponto de referência"
              placeholderTextColor={colors.soft}
              style={[styles.input, styles.multiline]}
              multiline
              textContentType="fullStreetAddress"
            />
          </Field>

          <Field label="FORMA DE PAGAMENTO" error={errors.payment}>
            <View style={styles.chips}>
              {STORE.paymentMethods.map((method) => {
                const active = method === payment;
                return (
                  <Pressable
                    key={method}
                    onPress={() => setPayment(method)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{method}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.hint}>
              O pagamento não é feito no app: você combina com a loja pelo WhatsApp.
            </Text>
          </Field>

          <Text style={[styles.sectionTitle, { marginTop: 30 }]}>RESUMO DO PEDIDO</Text>
          {cart.map((item) => (
            <View key={item.id} style={styles.line}>
              <Text style={styles.lineText} numberOfLines={2}>
                {item.quantity}x {item.title}
                <Text style={styles.lineVariant}>
                  {'  '}({[item.size, item.color].filter(Boolean).join(', ')})
                </Text>
              </Text>
              <Text style={styles.lineValue}>{formatBRL(item.price * item.quantity)}</Text>
            </View>
          ))}

          <View style={styles.totals}>
            <View style={styles.line}>
              <Text style={styles.lineMuted}>Subtotal</Text>
              <Text style={styles.lineValue}>{formatBRL(subtotal)}</Text>
            </View>
            <View style={styles.line}>
              <Text style={styles.lineMuted}>Entrega</Text>
              <Text style={styles.lineValue}>{formatBRL(deliveryFee)}</Text>
            </View>
            <View style={[styles.line, styles.totalLine]}>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalValue}>{formatBRL(total)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bar}>
          <Button
            label={sending ? 'SALVANDO...' : 'ENVIAR PEDIDO PELO WHATSAPP'}
            onPress={submit}
            disabled={sending}
          />
          <Text style={styles.barHint}>Você revisa a mensagem no WhatsApp antes de enviar.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 },
  emptyText: { fontSize: 13, color: colors.muted },
  content: { padding: 20, paddingBottom: 30, maxWidth: 680, width: '100%', alignSelf: 'center' },
  sectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink, marginBottom: 14 },
  field: { marginBottom: 20 },
  label: { fontSize: 10, letterSpacing: 1.5, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  input: {
    minHeight: 45,
    fontSize: 14,
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineInput,
    paddingVertical: 8,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 12, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 11, borderWidth: 1, borderColor: colors.lineStrong },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 11, color: colors.ink },
  chipTextActive: { color: colors.white },
  hint: { fontSize: 11, color: colors.soft, marginTop: 10, lineHeight: 16 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, paddingVertical: 7 },
  lineText: { flex: 1, fontSize: 13, color: colors.ink },
  lineVariant: { color: colors.soft, fontSize: 11 },
  lineMuted: { fontSize: 13, color: colors.muted },
  lineValue: { fontSize: 13, color: colors.ink },
  totals: { marginTop: 10, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: colors.lineStrong },
  totalLine: { paddingTop: 12 },
  totalLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.ink },
  totalValue: { fontSize: 17, fontWeight: '800', color: colors.ink },
  bar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 0.5,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  barHint: { fontSize: 10, color: colors.soft, textAlign: 'center', marginTop: 8 },
});
