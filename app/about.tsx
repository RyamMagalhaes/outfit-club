import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { STORE } from '@/config/store';
import { colors } from '@/constants/theme';
import { openWhatsApp } from '@/lib/whatsapp';

const STEPS = [
  'Escolha a peça, o tamanho e a cor.',
  'Adicione ao carrinho e finalize com seus dados.',
  'Revise a mensagem no WhatsApp e envie.',
  'A loja confirma o pedido e combina o pagamento com você.',
];

export default function AboutScreen() {
  async function talkToStore() {
    try {
      await openWhatsApp();
    } catch {
      Alert.alert('Não foi possível abrir o WhatsApp', 'Confira se o aplicativo está instalado.');
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <AppHeader showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>SOBRE A LOJA</Text>
          <Text style={styles.heroTitle}>{STORE.name.toUpperCase()}</Text>
          <Text style={styles.heroText}>
            Simplicidade, conforto e estilo para todos os dias. {STORE.tagline}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>COMO COMPRAR</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        <View style={styles.actions}>
          <Button label="FALAR COM A LOJA NO WHATSAPP" onPress={talkToStore} />
          <Button label="VER PRODUTOS" variant="outline" onPress={() => router.navigate('/')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: 40, maxWidth: 680, width: '100%', alignSelf: 'center' },
  hero: { padding: 25, paddingVertical: 48, backgroundColor: colors.surface, marginBottom: 28 },
  heroLabel: { fontSize: 10, letterSpacing: 3, color: '#665F54', marginBottom: 18 },
  heroTitle: { fontSize: 34, fontWeight: '800', letterSpacing: 1, color: colors.ink },
  heroText: { marginTop: 14, fontSize: 14, lineHeight: 21, color: colors.muted, maxWidth: 300 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.ink,
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 0.5,
    borderTopColor: colors.line,
  },
  stepNumber: { width: 22, fontSize: 15, fontWeight: '800', color: colors.ink },
  stepText: { flex: 1, fontSize: 13, color: colors.muted, lineHeight: 19 },
  actions: { padding: 20, gap: 12, marginTop: 12 },
});
