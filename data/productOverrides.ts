/**
 * Cadastro das suas próprias fotos, tamanhos e cores.
 *
 * Por padrão o app usa as imagens da DummyJSON: a 1ª foto vira "Frente" e a 2ª vira "Costas".
 * A DummyJSON não garante isso, então, quando tiver as fotos reais da sua loja,
 * cadastre aqui pelo ID do produto. Tudo é opcional.
 *
 * Exemplo:
 *
 * export const PRODUCT_OVERRIDES: Record<number, ProductOverride> = {
 *   123: {
 *     front: 'https://seusite.com/fotos/vestido-frente.jpg',
 *     back: 'https://seusite.com/fotos/vestido-costas.jpg',
 *     extras: ['https://seusite.com/fotos/vestido-detalhe.jpg'],
 *     sizes: ['P', 'M', 'G'],
 *     colors: [
 *       { name: 'Preto', hex: '#1F1E1A' },
 *       { name: 'Vinho', hex: '#6B2737', front: '...', back: '...' }, // fotos próprias dessa cor
 *     ],
 *   },
 * };
 */

export type ColorOption = {
  name: string;
  hex: string;
  front?: string;
  back?: string;
};

export type ProductOverride = {
  front?: string;
  back?: string;
  extras?: string[];
  sizes?: string[];
  colors?: ColorOption[];
};

export const PRODUCT_OVERRIDES: Record<number, ProductOverride> = {};
