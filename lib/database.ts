import type { SQLiteDatabase } from 'expo-sqlite';

import { STORE } from '@/config/store';
import { calcTotals } from '@/lib/cart';
import { buildOrderMessage } from '@/lib/message';

/* ---------- Tipos ---------- */

export type CartItem = {
  id: number;
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  category: string;
  size: string;
  color: string;
  quantity: number;
};

export type NewCartItem = Omit<CartItem, 'id' | 'quantity'>;

export type OrderItem = {
  productId: number;
  title: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
};

export type Order = {
  id: number;
  code: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  message: string;
  items: OrderItem[];
};

export const MAX_QUANTITY = 99;

/* ---------- Migrações ---------- */

const DATABASE_VERSION = 1;

/**
 * Cria/atualiza as tabelas. A versão fica no PRAGMA user_version:
 * para mudar o banco no futuro, aumente DATABASE_VERSION e adicione um bloco "if (current < N)".
 */
export async function migrateDb(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= DATABASE_VERSION) return;

  if (current < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';

      CREATE TABLE IF NOT EXISTS favorites (
        product_id INTEGER PRIMARY KEY NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        price REAL NOT NULL,
        thumbnail TEXT NOT NULL,
        category TEXT NOT NULL,
        size TEXT NOT NULL,
        color TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        UNIQUE (product_id, size, color)
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        total REAL NOT NULL,
        status TEXT NOT NULL,
        message TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL REFERENCES orders(id),
        product_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        price REAL NOT NULL,
        size TEXT NOT NULL,
        color TEXT NOT NULL,
        quantity INTEGER NOT NULL
      );
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/* ---------- Favoritos ---------- */

export async function getFavorites(db: SQLiteDatabase): Promise<number[]> {
  const rows = await db.getAllAsync<{ product_id: number }>(
    'SELECT product_id FROM favorites ORDER BY created_at DESC'
  );
  return rows.map((row) => row.product_id);
}

export async function addFavorite(db: SQLiteDatabase, productId: number) {
  await db.runAsync('INSERT OR IGNORE INTO favorites (product_id, created_at) VALUES (?, ?)', [
    productId,
    new Date().toISOString(),
  ]);
}

export async function removeFavorite(db: SQLiteDatabase, productId: number) {
  await db.runAsync('DELETE FROM favorites WHERE product_id = ?', [productId]);
}

/* ---------- Carrinho ---------- */

type CartRow = {
  id: number;
  product_id: number;
  title: string;
  price: number;
  thumbnail: string;
  category: string;
  size: string;
  color: string;
  quantity: number;
};

export async function getCart(db: SQLiteDatabase): Promise<CartItem[]> {
  const rows = await db.getAllAsync<CartRow>('SELECT * FROM cart_items ORDER BY id');
  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    title: row.title,
    price: row.price,
    thumbnail: row.thumbnail,
    category: row.category,
    size: row.size,
    color: row.color,
    quantity: row.quantity,
  }));
}

/** Adiciona ao carrinho; se a mesma peça (mesmo tamanho e cor) já estiver lá, soma a quantidade. */
export async function addCartItem(db: SQLiteDatabase, item: NewCartItem, quantity = 1) {
  await db.runAsync(
    `INSERT INTO cart_items (product_id, title, price, thumbnail, category, size, color, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (product_id, size, color)
     DO UPDATE SET quantity = MIN(${MAX_QUANTITY}, quantity + excluded.quantity), price = excluded.price`,
    [item.productId, item.title, item.price, item.thumbnail, item.category, item.size, item.color, quantity]
  );
}

export async function setCartQuantity(db: SQLiteDatabase, id: number, quantity: number) {
  if (quantity <= 0) {
    await removeCartItem(db, id);
    return;
  }
  await db.runAsync('UPDATE cart_items SET quantity = ? WHERE id = ?', [
    Math.min(quantity, MAX_QUANTITY),
    id,
  ]);
}

export async function removeCartItem(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM cart_items WHERE id = ?', [id]);
}

/** Troca tamanho/cor de um item. Se a variação já existir no carrinho, junta as quantidades. */
export async function changeCartVariant(db: SQLiteDatabase, id: number, size: string, color: string) {
  await db.withTransactionAsync(async () => {
    const current = await db.getFirstAsync<CartRow>('SELECT * FROM cart_items WHERE id = ?', [id]);
    if (!current) return;

    const twin = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM cart_items WHERE product_id = ? AND size = ? AND color = ? AND id != ?',
      [current.product_id, size, color, id]
    );

    if (twin) {
      await db.runAsync(
        `UPDATE cart_items SET quantity = MIN(${MAX_QUANTITY}, quantity + ?) WHERE id = ?`,
        [current.quantity, twin.id]
      );
      await db.runAsync('DELETE FROM cart_items WHERE id = ?', [id]);
    } else {
      await db.runAsync('UPDATE cart_items SET size = ?, color = ? WHERE id = ?', [size, color, id]);
    }
  });
}

export async function clearCart(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM cart_items');
}

/* ---------- Pedidos ---------- */

type OrderRow = {
  id: number;
  code: string;
  created_at: string;
  customer_name: string;
  phone: string;
  address: string;
  payment_method: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  message: string;
};

type OrderItemRow = {
  order_id: number;
  product_id: number;
  title: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
};

export const ORDER_STATUS = 'Aguardando confirmação da loja';

export type NewOrder = {
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
};

function randomCode() {
  return `${STORE.orderPrefix}${Math.floor(100000 + Math.random() * 900000)}`;
}

/** Grava o pedido (com a mensagem do WhatsApp) e esvazia o carrinho, tudo na mesma transação. */
export async function createOrder(db: SQLiteDatabase, input: NewOrder): Promise<Order> {
  const createdAt = new Date();
  const { subtotal, deliveryFee, total } = calcTotals(input.items);

  let order: Order | null = null;

  await db.withTransactionAsync(async () => {
    let code = randomCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const taken = await db.getFirstAsync('SELECT id FROM orders WHERE code = ?', [code]);
      if (!taken) break;
      code = randomCode();
    }

    const message = buildOrderMessage({
      code,
      createdAt,
      customerName: input.customerName,
      phone: input.phone,
      address: input.address,
      paymentMethod: input.paymentMethod,
      deliveryFee,
      total,
      items: input.items,
    });

    const result = await db.runAsync(
      `INSERT INTO orders (code, created_at, customer_name, phone, address, payment_method,
                           subtotal, delivery_fee, total, status, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        createdAt.toISOString(),
        input.customerName,
        input.phone,
        input.address,
        input.paymentMethod,
        subtotal,
        deliveryFee,
        total,
        ORDER_STATUS,
        message,
      ]
    );

    for (const item of input.items) {
      await db.runAsync(
        `INSERT INTO order_items (order_id, product_id, title, price, size, color, quantity)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [result.lastInsertRowId, item.productId, item.title, item.price, item.size, item.color, item.quantity]
      );
    }

    await db.runAsync('DELETE FROM cart_items');

    order = {
      id: result.lastInsertRowId,
      code,
      createdAt: createdAt.toISOString(),
      customerName: input.customerName,
      phone: input.phone,
      address: input.address,
      paymentMethod: input.paymentMethod,
      subtotal,
      deliveryFee,
      total,
      status: ORDER_STATUS,
      message,
      items: input.items.map((item) => ({
        productId: item.productId,
        title: item.title,
        price: item.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      })),
    };
  });

  if (!order) throw new Error('Não foi possível salvar o pedido.');
  return order;
}

export async function getOrders(db: SQLiteDatabase): Promise<Order[]> {
  const orders = await db.getAllAsync<OrderRow>('SELECT * FROM orders ORDER BY id DESC');
  if (orders.length === 0) return [];

  const items = await db.getAllAsync<OrderItemRow>('SELECT * FROM order_items ORDER BY id');
  const byOrder = new Map<number, OrderItem[]>();
  for (const row of items) {
    const list = byOrder.get(row.order_id) ?? [];
    list.push({
      productId: row.product_id,
      title: row.title,
      price: row.price,
      size: row.size,
      color: row.color,
      quantity: row.quantity,
    });
    byOrder.set(row.order_id, list);
  }

  return orders.map((row) => ({
    id: row.id,
    code: row.code,
    createdAt: row.created_at,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    paymentMethod: row.payment_method,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    status: row.status,
    message: row.message,
    items: byOrder.get(row.id) ?? [],
  }));
}
