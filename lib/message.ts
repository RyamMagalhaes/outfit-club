import { STORE } from '@/config/store';
import { formatBRL, formatDate, formatTime } from '@/lib/format';

export type MessageItem = {
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
};

export type MessageData = {
  code: string;
  createdAt: Date;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  deliveryFee: number;
  total: number;
  items: MessageItem[];
};

const DIVIDER = '──────────';

export function buildOrderMessage(order: MessageData) {
  const items = order.items
    .map((item) => {
      const variant = [item.size, item.color].filter(Boolean).join(', ');
      return `• ${item.quantity}x ${item.title} (${variant}) — ${formatBRL(item.price * item.quantity)}`;
    })
    .join('\n');

  return [
    ` ${STORE.name} – ${STORE.tagline}`,
    '',
    DIVIDER,
    '',
    `🧾 PEDIDO: #${order.code}`,
    '',
    `📅 Data: ${formatDate(order.createdAt)}`,
    `🕒 Horário: ${formatTime(order.createdAt)}`,
    '',
    `👤 Cliente: ${order.customerName}`,
    `📞 Telefone: ${order.phone}`,
    `🏠 Endereço: ${order.address}`,
    '',
    '🛍️ ITENS DO PEDIDO:',
    '',
    items,
    '',
    `🚚 Entrega: ${formatBRL(order.deliveryFee)}`,
    `💳 Pagamento: ${order.paymentMethod}`,
    `💰 Total: ${formatBRL(order.total)}`,
    '',
    DIVIDER,
    '',
    `Agradeçemos por escolher a ${STORE.name}!`,
    'Seu estilo é a nossa inspiração ✨',
  ].join('\n');
}
