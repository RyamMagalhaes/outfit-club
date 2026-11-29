import { Linking } from 'react-native';

import { STORE } from '@/config/store';

export function buildWhatsAppUrl(message?: string) {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Abre o WhatsApp da loja com a mensagem pronta; o cliente revisa e envia. */
export async function openWhatsApp(message?: string) {
  await Linking.openURL(buildWhatsAppUrl(message));
}
