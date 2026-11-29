import { STORE } from '@/config/store';
import { roundMoney } from '@/lib/format';

type Line = { price: number; quantity: number };

export function calcTotals(items: Line[]) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const deliveryFee = items.length > 0 ? STORE.deliveryFee : 0;
  return { subtotal, deliveryFee, total: roundMoney(subtotal + deliveryFee) };
}
