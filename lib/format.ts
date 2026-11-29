export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

/** 1234.5 -> "R$ 1.234,50" (sem depender de Intl, que varia entre aparelhos). */
export function formatBRL(value: number) {
  const [integer, decimals] = roundMoney(value).toFixed(2).split('.');
  return `R$ ${integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decimals}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDate(date: Date) {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatTime(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Máscara de telefone brasileiro: (91) 98193-9657 ou (91) 3333-4444. */
export function maskPhone(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  if (digits.length <= 10) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
}
