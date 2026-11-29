# Outfit Club

Loja virtual de moda feita com **React Native + Expo**. O cliente escolhe a peça, vê os detalhes, monta o carrinho e finaliza o pedido: o app gera uma mensagem pronta e abre o **WhatsApp da loja** para ele revisar e enviar.

> Seu estilo, seu jeito! Visual bege, preto, minimalista e elegante.

## Funcionalidades

- **Vitrine** com categorias, busca e favoritos (tela inicial).
- **Detalhes do produto**: fotos de frente e costas, galeria, descrição, detalhes da peça, preço, avaliação e seleção de cor e tamanho.
- **Carrinho**: adicionar, remover, alterar quantidade, trocar tamanho e cor, e ver subtotal, entrega e total.
- **Finalização**: nome, telefone, endereço, forma de pagamento e resumo do pedido.
- **Pedido pelo WhatsApp**: mensagem automática com número do pedido, data, horário, cliente, itens, entrega e total.
- **Menu lateral** (☰): Início, Todos os produtos, Masculino, Feminino, Calçados, Acessórios, Favoritos, Meu carrinho, Meus pedidos e Sobre.
- **Contador** de itens no ícone da sacola e no menu.
- **Histórico de pedidos**, com opção de reenviar a mensagem pelo WhatsApp.
- **Tudo salvo no aparelho** com SQLite: favoritos, carrinho, quantidades, tamanho/cor e pedidos continuam ali depois de fechar o app.

> **Pagamento:** nesta versão o app **não processa pagamentos**. O cliente escolhe a forma de pagamento, ela vai na mensagem do pedido e o pagamento é combinado com a loja pelo WhatsApp.

## Tecnologias

| Tecnologia | Para quê |
| --- | --- |
| [Expo](https://expo.dev) (SDK 58) + [React Native](https://reactnative.dev) | App para iPhone e Android |
| [Expo Router](https://docs.expo.dev/router/introduction/) | Navegação por arquivos (pasta `app/`) |
| [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) | Banco de dados local |
| [expo-image](https://docs.expo.dev/versions/latest/sdk/image/) | Imagens com cache |
| [DummyJSON](https://dummyjson.com) | Catálogo de produtos de exemplo |
| TypeScript | Tipagem |

## Requisitos

- [Node.js](https://nodejs.org) LTS (versão atual recomendada) e npm.
- [Git](https://git-scm.com).
- O app **Expo Go** no celular (App Store ou Google Play), na versão compatível com o SDK 58.
- Celular e computador na **mesma rede Wi-Fi**.

## Como baixar e executar

```bash
# 1. Baixe o projeto (troque pela URL do seu repositório)
git clone https://github.com/SEU-USUARIO/outfit-club.git
cd outfit-club

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npx expo start
```

O terminal mostra um **QR Code**. Se o celular não conseguir conectar (rede com bloqueio, por exemplo), use:

```bash
npx expo start --tunnel
```

Outros comandos úteis:

```bash
npx tsc --noEmit    # confere os tipos do TypeScript
npx expo lint       # confere o código com o ESLint
npx expo-doctor     # diagnostica problemas de dependências
```

## Abrindo no Expo Go (iPhone e Android)

**iPhone**
1. Instale o **Expo Go** pela App Store.
2. Abra o app **Câmera** do iPhone e aponte para o QR Code do terminal.
3. Toque na notificação "Abrir no Expo Go".

**Android**
1. Instale o **Expo Go** pela Google Play.
2. Abra o Expo Go, toque em **Scan QR code** e aponte para o QR Code do terminal.

Se o app não abrir: confira se os dois aparelhos estão na mesma rede, atualize o Expo Go, ou tente `npx expo start --tunnel`.

> A versão web não é suportada nesta versão, porque o `expo-sqlite` na web ainda é alpha. Use o Expo Go.

## Estrutura das pastas

```text
outfit-club/
├── app/                      # Telas (cada arquivo é uma rota)
│   ├── _layout.tsx           # Raiz: banco SQLite, contexto da loja, navegação e menu lateral
│   ├── (tabs)/index.tsx      # Tela inicial (vitrine)
│   ├── product/[id].tsx      # Detalhes do produto
│   ├── cart.tsx              # Carrinho
│   ├── checkout.tsx          # Finalização do pedido
│   ├── orders.tsx            # Histórico de pedidos
│   └── about.tsx             # Sobre a loja
├── components/               # AppHeader, SideMenu, BagIcon, Button...
├── config/store.ts           # Configurações da loja (nome, WhatsApp, entrega, pagamentos)
├── constants/theme.ts        # Cores do app
├── context/StoreContext.tsx  # Favoritos, carrinho e menu compartilhados entre as telas
├── data/productOverrides.ts  # Suas fotos, tamanhos e cores (opcional)
├── lib/
│   ├── database.ts           # Tabelas e consultas do SQLite
│   ├── products.ts           # Catálogo, filtros, tamanhos, cores e fotos
│   ├── message.ts            # Monta a mensagem do pedido
│   ├── whatsapp.ts           # Gera o link e abre o WhatsApp
│   ├── cart.ts               # Subtotal, entrega e total
│   └── format.ts             # Moeda (R$), data, hora e máscara de telefone
└── assets/                   # Ícones e fontes
```

## Configuração do WhatsApp

Tudo fica em [`config/store.ts`](config/store.ts):

```ts
whatsappNumber: '5591981939657', // 55 (Brasil) + DDD + número, só dígitos
deliveryFee: 10,                 // taxa de entrega em reais
orderPrefix: 'OC',               // pedidos saem como #OC123456
paymentMethods: ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'],
```

- O número deve ter **só dígitos**: `55` + DDD + número (sem espaços, parênteses ou hífen).
- O app abre `https://wa.me/<número>?text=<mensagem>`. O cliente **revisa e envia** a mensagem pelo próprio WhatsApp.
- O texto da mensagem está em [`lib/message.ts`](lib/message.ts).

Exemplo do que a loja recebe:

```text
🌸 Outfit Club – Seu estilo, seu jeito!

━━━━━━━━━━━━━━━━━━━

🧾 PEDIDO: #OC874520

📅 Data: 29/11/2026
🕒 Horário: 17:15

👤 Cliente: Maria Silva
📞 Telefone: (91) 98193-9657
🏠 Endereço: Rua A, 10, Marco, Belém

🛍️ ITENS DO PEDIDO:

• 1x Vestido Elegante (M, Preto) — R$ 149,99
• 2x Blusa Casual (P, Bege) — R$ 160,00

🚚 Entrega: R$ 10,00
💳 Pagamento: Pix
💰 Total: R$ 319,99

━━━━━━━━━━━━━━━━━━━

💖 Obrigada por escolher a Outfit Club!
Seu estilo é a nossa inspiração ✨
```

## Configuração do banco SQLite

O banco `outfit-club.db` é criado sozinho na primeira vez que o app abre ([`lib/database.ts`](lib/database.ts)). Não precisa instalar nada além do `npm install`.

| Tabela | O que guarda |
| --- | --- |
| `favorites` | Produtos favoritados |
| `cart_items` | Carrinho: produto, quantidade, tamanho e cor (a mesma peça com outro tamanho/cor é outra linha) |
| `orders` | Pedidos: cliente, telefone, endereço, pagamento, valores e a mensagem enviada |
| `order_items` | Itens de cada pedido |

- **Migrações:** a versão do banco fica em `PRAGMA user_version`. Para mudar a estrutura no futuro, aumente `DATABASE_VERSION` em `lib/database.ts` e adicione um bloco `if (current < N)` dentro de `migrateDb`.
- **Começar do zero durante o desenvolvimento:** troque `databaseName` em `config/store.ts` (cria um banco novo) ou limpe os dados do Expo Go.
- Os dados ficam **só no aparelho** de quem usa o app. Não existe servidor.

## Produtos, fotos, tamanhos e cores

Os produtos vêm da [DummyJSON](https://dummyjson.com), que é uma API de exemplo. Por isso:

- Os **preços** são mostrados em reais exatamente como a API devolve (a API não tem moeda real).
- Os **textos** (nome e descrição) vêm em inglês.
- A API **não garante** foto de frente e de costas: o app usa a 1ª imagem como **Frente** e a 2ª como **Costas**.
- A API não tem **tamanhos e cores**: o app usa opções padrão por categoria (roupas: PP a GG; calçados: numeração; bolsas, joias e óculos: tamanho único).

Para usar as suas fotos e variações, cadastre em [`data/productOverrides.ts`](data/productOverrides.ts) pelo ID do produto:

```ts
export const PRODUCT_OVERRIDES: Record<number, ProductOverride> = {
  123: {
    front: 'https://seusite.com/fotos/vestido-frente.jpg',
    back: 'https://seusite.com/fotos/vestido-costas.jpg',
    sizes: ['P', 'M', 'G'],
    colors: [
      { name: 'Preto', hex: '#1F1E1A' },
      { name: 'Vinho', hex: '#6B2737', front: '...', back: '...' },
    ],
  },
};
```

Quando a loja tiver um catálogo próprio, basta trocar `fetchFashionProducts` e `fetchProduct` em [`lib/products.ts`](lib/products.ts).

## Como contribuir

1. Faça um **fork** do repositório.
2. Crie uma branch para a sua alteração:
   ```bash
   git checkout -b feature/nome-da-melhoria
   ```
3. Faça as alterações e confira se está tudo certo:
   ```bash
   npx tsc --noEmit
   npx expo lint
   ```
4. Faça o commit com uma mensagem clara:
   ```bash
   git add .
   git commit -m "feat: descreve o que mudou"
   ```
5. Envie a branch e abra um **Pull Request**:
   ```bash
   git push origin feature/nome-da-melhoria
   ```

## Como publicar no GitHub

1. Crie um repositório vazio em [github.com/new](https://github.com/new) (sem README, sem `.gitignore` e sem licença, porque o projeto já tem).
2. Na pasta do projeto, rode:

```bash
git init
git add .
git commit -m "feat: loja virtual Outfit Club"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/outfit-club.git
git push -u origin main
```

Se você usa o [GitHub CLI](https://cli.github.com), dá para fazer tudo em um comando:

```bash
gh repo create outfit-club --private --source=. --push
```

Antes de publicar:

- O `.gitignore` já ignora `node_modules/`, `.expo/` e arquivos `.env*.local`.
- O **número de WhatsApp da loja** está em `config/store.ts`. Em um repositório **público** ele fica visível para qualquer pessoa. Se não quiser isso, crie o repositório como **privado**.

## Próximos passos

- Cadastrar as fotos, tamanhos e cores reais da loja.
- Controle de estoque por tamanho e cor.
- Cálculo de frete por bairro ou CEP.
- Pagamento dentro do app (Pix/cartão).
- Gerar build para as lojas com [EAS Build](https://docs.expo.dev/build/introduction/).

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE). O arquivo veio com o template do Expo; ao publicar o seu projeto, ajuste o nome do titular dos direitos se quiser.
