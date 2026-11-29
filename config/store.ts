/**
 * Configurações da loja. Tudo que muda de uma loja para outra fica aqui.
 */
export const STORE = {
  name: 'Outfit Club',
  logoText: 'OUTFIT CLUB.',
  tagline: 'Seu estilo, seu jeito!',

  // WhatsApp que recebe os pedidos: código do país (55) + DDD + número, só dígitos.
  whatsappNumber: '5591981939657',

  // Taxa de entrega fixa (em reais), somada ao total de qualquer pedido.
  deliveryFee: 10,

  // Prefixo do número do pedido (ex.: #OC123456).
  orderPrefix: 'OC',

  // Formas de pagamento que aparecem no checkout (o pagamento é combinado com a loja).
  paymentMethods: ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'],

  // Nome do arquivo do banco SQLite no aparelho.
  databaseName: 'outfit-club.db',
};
