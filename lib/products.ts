import { PRODUCT_OVERRIDES, type ColorOption } from '@/data/productOverrides';

export type Review = {
  rating: number;
  comment: string;
  reviewerName: string;
};

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  rating: number;
  images?: string[];
  brand?: string;
  sku?: string;
  stock?: number;
  availabilityStatus?: string;
  reviews?: Review[];
};

export const FASHION_CATEGORIES = [
  'mens-shirts',
  'womens-dresses',
  'tops',
  'mens-shoes',
  'womens-shoes',
  'womens-bags',
  'womens-jewellery',
  'sunglasses',
];

export const CATEGORY_LABELS: Record<string, string> = {
  'mens-shirts': 'Camisas',
  'womens-dresses': 'Vestidos',
  tops: 'Blusas',
  'mens-shoes': 'Calçados',
  'womens-shoes': 'Calçados',
  'womens-bags': 'Bolsas',
  'womens-jewellery': 'Joias',
  sunglasses: 'Óculos',
};

const API = 'https://dummyjson.com/products';

export async function fetchFashionProducts(): Promise<Product[]> {
  const results = await Promise.allSettled(
    FASHION_CATEGORIES.map(async (category) => {
      const response = await fetch(`${API}/category/${category}?limit=12`);
      if (!response.ok) throw new Error(`Erro ao carregar ${category}`);
      const data = await response.json();
      return data.products as Product[];
    })
  );

  const products = results
    .filter((r): r is PromiseFulfilledResult<Product[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);

  if (products.length === 0) throw new Error('Nenhum produto foi carregado.');
  return products;
}

export async function fetchProduct(id: number | string): Promise<Product> {
  const response = await fetch(`${API}/${id}`);
  if (!response.ok) throw new Error('Produto não encontrado.');
  return (await response.json()) as Product;
}

/* ---------- Filtros ---------- */

export type Gender = 'all' | 'men' | 'women';

const MEN_CATEGORIES = ['mens-shirts', 'mens-shoes', 'sunglasses'];
const WOMEN_CATEGORIES = [
  'womens-dresses',
  'tops',
  'womens-shoes',
  'womens-bags',
  'womens-jewellery',
  'sunglasses',
];

export function belongsToGender(product: Pick<Product, 'category'>, gender: Gender) {
  if (gender === 'men') return MEN_CATEGORIES.includes(product.category);
  if (gender === 'women') return WOMEN_CATEGORIES.includes(product.category);
  return true;
}

export function belongsToCategory(product: Pick<Product, 'category'>, category: string) {
  if (category === 'all') return true;
  if (category === 'shoes') return ['mens-shoes', 'womens-shoes'].includes(product.category);
  if (category === 'accessories') {
    return ['womens-bags', 'womens-jewellery', 'sunglasses'].includes(product.category);
  }
  return product.category === category;
}

/* ---------- Tamanhos, cores e fotos ---------- */

type Variantable = Pick<Product, 'id' | 'category'>;

const CLOTHING_SIZES = ['PP', 'P', 'M', 'G', 'GG'];
const WOMEN_SHOE_SIZES = ['34', '35', '36', '37', '38', '39', '40'];
const MEN_SHOE_SIZES = ['38', '39', '40', '41', '42', '43', '44'];
const ONE_SIZE = ['Único'];

export function getSizeOptions(product: Variantable): string[] {
  const override = PRODUCT_OVERRIDES[product.id]?.sizes;
  if (override?.length) return override;

  switch (product.category) {
    case 'mens-shoes':
      return MEN_SHOE_SIZES;
    case 'womens-shoes':
      return WOMEN_SHOE_SIZES;
    case 'womens-bags':
    case 'womens-jewellery':
    case 'sunglasses':
      return ONE_SIZE;
    default:
      return CLOTHING_SIZES;
  }
}

const black = { name: 'Preto', hex: '#1F1E1A' };
const beige = { name: 'Bege', hex: '#D5CEC1' };
const white = { name: 'Branco', hex: '#FFFFFF' };
const brown = { name: 'Marrom', hex: '#6B4A33' };
const olive = { name: 'Verde-oliva', hex: '#5E6140' };

export function getColorOptions(product: Variantable): ColorOption[] {
  const override = PRODUCT_OVERRIDES[product.id]?.colors;
  if (override?.length) return override;

  switch (product.category) {
    case 'mens-shoes':
    case 'womens-shoes':
    case 'womens-bags':
      return [black, brown, beige];
    case 'womens-jewellery':
      return [
        { name: 'Dourado', hex: '#C9A24B' },
        { name: 'Prata', hex: '#B9BCC0' },
      ];
    case 'sunglasses':
      return [black, brown];
    default:
      return [black, beige, white, olive];
  }
}

export type Photo = { label: string; uri: string };

/** Frente, costas e detalhes. Usa o cadastro em data/productOverrides.ts quando existir. */
export function getPhotos(product: Product, color?: ColorOption): Photo[] {
  const override = PRODUCT_OVERRIDES[product.id];
  const images = product.images ?? [];

  const front = color?.front ?? override?.front ?? images[0] ?? product.thumbnail;
  const back = color?.back ?? override?.back ?? images[1];
  const extras = override?.extras ?? images.slice(2);

  const photos: Photo[] = [{ label: 'Frente', uri: front }];
  if (back) photos.push({ label: 'Costas', uri: back });
  extras.forEach((uri, index) => photos.push({ label: `Detalhe ${index + 1}`, uri }));

  const seen = new Set<string>();
  return photos.filter((photo) => (seen.has(photo.uri) ? false : (seen.add(photo.uri), true)));
}

export function availabilityLabel(product: Product) {
  if (product.stock === 0 || product.availabilityStatus === 'Out of Stock') return 'Esgotado';
  if (product.availabilityStatus === 'Low Stock') return 'Poucas unidades';
  return 'Em estoque';
}

export function isOutOfStock(product: Product) {
  return availabilityLabel(product) === 'Esgotado';
}
