import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { STORE } from '@/config/store';
import { useStore } from '@/context/StoreContext';
import { formatBRL } from '@/lib/format';
import {
  CATEGORY_LABELS,
  belongsToCategory,
  belongsToGender,
  fetchFashionProducts,
  type Gender,
  type Product,
} from '@/lib/products';

const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'womens-dresses', label: 'Vestidos' },
  { id: 'tops', label: 'Blusas' },
  { id: 'mens-shirts', label: 'Camisas' },
  { id: 'shoes', label: 'Calçados' },
  { id: 'accessories', label: 'Acessórios' },
];

const GENDER_TITLES: Record<Gender, string> = {
  all: 'NOSSOS PRODUTOS',
  men: 'MASCULINO',
  women: 'FEMININO',
};

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const { filter, t } = useLocalSearchParams<{ filter?: string; t?: string }>();
  const { favorites, toggleFavorite } = useStore();

  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const horizontalPadding = width >= 600 ? 28 : 20;
  const gridGap = 14;

  const cardWidth =
    (width -
      horizontalPadding * 2 -
      gridGap * (columns - 1)) /
    columns;

  const heroFontSize = Math.min(49, Math.max(34, width * 0.105));

  const scrollRef = useRef<ScrollViewInstance>(null);
  const productsY = useRef(0);

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [gender, setGender] = useState<Gender>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchFashionProducts()
      .then((list) => {
        if (cancelled) return;
        setProducts(list);
        setError('');
      })
      .catch(() => {
        if (cancelled) return;
        setError('Não foi possível carregar os produtos. Verifique sua conexão.');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
        setRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Filtros vindos do menu lateral (Início, Masculino, Feminino, Favoritos...).
  const filterKey = filter ? `${filter}-${t ?? ''}` : '';
  const [appliedFilterKey, setAppliedFilterKey] = useState('');

  if (filterKey && filterKey !== appliedFilterKey) {
    setAppliedFilterKey(filterKey);
    setSelectedCategory(filter === 'shoes' || filter === 'accessories' ? filter : 'all');
    setGender(filter === 'men' || filter === 'women' ? filter : 'all');
    setFavoritesOnly(filter === 'favorites');
    setSearch('');
    setSearchVisible(false);
  }

  useEffect(() => {
    if (!filterKey) return;
    const y = filter === 'home' ? 0 : Math.max(productsY.current - 10, 0);
    const timer = setTimeout(() => scrollRef.current?.scrollTo({ y, animated: true }), 80);
    return () => clearTimeout(timer);
  }, [filterKey, filter]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = belongsToCategory(
        product,
        selectedCategory
      );

      const matchesGender = belongsToGender(product, gender);

      const matchesSearch = product.title
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesFavorite =
        !favoritesOnly || favorites.includes(product.id);

      return matchesCategory && matchesGender && matchesSearch && matchesFavorite;
    });
  }, [
    products,
    selectedCategory,
    gender,
    search,
    favoritesOnly,
    favorites,
  ]);

  function refreshProducts() {
    setRefreshing(true);
    setReloadKey((n) => n + 1);
  }

  function retryProducts() {
    setLoading(true);
    setReloadKey((n) => n + 1);
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshProducts}
            tintColor="#292820"
          />
        }
      >
        {/* CABEÇALHO */}
        <AppHeader
          actions={
            <>
              <Pressable
                onPress={() => setSearchVisible(!searchVisible)}
                hitSlop={10}
                accessibilityLabel="Buscar produtos"
              >
                <Text style={styles.headerIcon}>⌕</Text>
              </Pressable>

              <Pressable
                onPress={() => setFavoritesOnly(!favoritesOnly)}
                hitSlop={10}
                accessibilityLabel="Mostrar favoritos"
              >
                <Text style={styles.headerIcon}>
                  {favoritesOnly ? '♥' : '♡'}
                </Text>
              </Pressable>
            </>
          }
        />

        {/* PESQUISA */}
        {searchVisible && (
          <View style={styles.searchContainer}>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar produtos..."
              placeholderTextColor="#81796E"
              style={styles.searchInput}
              autoCapitalize="none"
            />

            <Pressable
              onPress={() => setSearch('')}
              style={styles.clearSearch}
            >
              <Text style={styles.clearSearchText}>LIMPAR</Text>
            </Pressable>
          </View>
        )}

        {/* BANNER */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>NOVOS LANÇAMENTOS</Text>

          <Text
            style={[
              styles.heroTitle,
              {
                fontSize: heroFontSize,
                lineHeight: heroFontSize * 1.16,
              },
            ]}
          >
            SEU ESTILO{'\n'}SEU JEITO
          </Text>

          <Text style={styles.heroDescription}>
            Simplicidade, conforto e estilo para todos os dias.
          </Text>

          <Pressable
            style={styles.heroButton}
            onPress={() => {
              setSelectedCategory('all');
              setGender('all');
              setFavoritesOnly(false);
              setSearch('');
            }}
          >
            <Text style={styles.heroButtonText}>
              EXPLORAR COLEÇÃO ↗
            </Text>
          </Pressable>
        </View>

        {/* CATEGORIAS */}
        <View
          style={[
            styles.section,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>CATEGORIAS</Text>
            <Text style={styles.sectionSubtitle}>EXPLORAR</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {CATEGORIES.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => {
                  setSelectedCategory(category.id);
                  setGender('all');
                  setFavoritesOnly(false);
                }}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.id &&
                    styles.categorySelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id &&
                      styles.categoryTextSelected,
                  ]}
                >
                  {category.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* VITRINE */}
        <View
          onLayout={(event) => {
            productsY.current = event.nativeEvent.layout.y;
          }}
          style={[
            styles.productsSection,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {favoritesOnly ? 'MEUS FAVORITOS' : GENDER_TITLES[gender]}
            </Text>

            <Text style={styles.sectionSubtitle}>
              {filteredProducts.length} ITENS
            </Text>
          </View>

          {loading ? (
            <View style={styles.messageContainer}>
              <ActivityIndicator size="large" color="#292820" />
              <Text style={styles.messageText}>
                Carregando coleção...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.messageContainer}>
              <Text style={styles.messageText}>{error}</Text>

              <Pressable
                style={styles.retryButton}
                onPress={retryProducts}
              >
                <Text style={styles.retryText}>
                  TENTAR NOVAMENTE
                </Text>
              </Pressable>
            </View>
          ) : filteredProducts.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.messageText}>
                Nenhum produto encontrado.
              </Text>
            </View>
          ) : (
            <View style={styles.productGrid}>
              {filteredProducts.map((product) => (
                <Pressable
                  key={product.id}
                  onPress={() => router.push(`/product/${product.id}`)}
                  style={[styles.productCard, { width: cardWidth }]}
                  accessibilityRole="button"
                  accessibilityLabel={product.title}
                >
                  <View style={styles.imageContainer}>
                    <Image
                      source={{ uri: product.thumbnail }}
                      style={[
                        styles.productImage,
                        { height: cardWidth * 1.18 },
                      ]}
                      contentFit="cover"
                      transition={300}
                      cachePolicy="memory-disk"
                    />

                    <Pressable
                      style={styles.favoriteButton}
                      onPress={() => toggleFavorite(product.id)}
                      hitSlop={8}
                    >
                      <Text style={styles.favoriteIcon}>
                        {favorites.includes(product.id) ? '♥' : '♡'}
                      </Text>
                    </Pressable>
                  </View>

                  <View style={styles.productInfo}>
                    <Text style={styles.productCategory}>
                      {CATEGORY_LABELS[product.category] ||
                        product.category}
                    </Text>

                    <Text
                      numberOfLines={2}
                      style={styles.productName}
                    >
                      {product.title}
                    </Text>

                    <Text style={styles.productPrice}>
                      {formatBRL(product.price)}
                    </Text>

                    <Text style={styles.productRating}>
                      ★ {product.rating.toFixed(1)}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* RODAPÉ */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>{STORE.logoText}</Text>
          <Text style={styles.footerText}>
            YOUR STYLE. YOUR EVERYDAY.
          </Text>
          <Text style={styles.footerCopyright}>
            © 2026 {STORE.name.toUpperCase()}. TODOS OS DIREITOS RESERVADOS.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAE6DE',
  },
  headerIcon: {
    fontSize: 27,
    color: '#292820',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C9C3B9',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 14,
    color: '#292820',
    borderBottomWidth: 1,
    borderBottomColor: '#A69C8D',
  },
  clearSearch: {
    padding: 8,
  },
  clearSearchText: {
    fontSize: 9,
    letterSpacing: 1,
    color: '#625D53',
  },
  hero: {
    minHeight: 340,
    paddingHorizontal: 25,
    paddingVertical: 48,
    justifyContent: 'center',
    backgroundColor: '#D5CEC1',
  },
  heroLabel: {
    fontSize: 10,
    letterSpacing: 3,
    color: '#665F54',
    marginBottom: 20,
  },
  heroTitle: {
    fontWeight: '800',
    letterSpacing: -1,
    color: '#292820',
  },
  heroDescription: {
    marginTop: 16,
    fontSize: 14,
    color: '#625D53',
    maxWidth: 290,
    lineHeight: 21,
  },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 25,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#292820',
  },
  heroButtonText: {
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  section: {
    paddingTop: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#292820',
    flexShrink: 1,
  },
  sectionSubtitle: {
    fontSize: 9,
    letterSpacing: 1,
    color: '#81796E',
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    marginRight: 9,
    borderWidth: 1,
    borderColor: '#BEB7AA',
  },
  categorySelected: {
    backgroundColor: '#292820',
    borderColor: '#292820',
  },
  categoryText: {
    color: '#292820',
    fontSize: 11,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  productsSection: {
    paddingTop: 38,
    paddingBottom: 35,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 14,
    rowGap: 25,
  },
  productCard: {
    flexGrow: 0,
    flexShrink: 0,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: '#D8D2C8',
  },
  productImage: {
    width: '100%',
    backgroundColor: '#D8D2C8',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EAE6DE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 21,
    color: '#292820',
  },
  productInfo: {
    paddingTop: 10,
  },
  productCategory: {
    fontSize: 9,
    color: '#8A8175',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  productName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#292820',
    marginTop: 5,
    minHeight: 32,
  },
  productPrice: {
    fontSize: 12,
    color: '#292820',
    marginTop: 6,
  },
  productRating: {
    fontSize: 10,
    color: '#81796E',
    marginTop: 5,
  },
  messageContainer: {
    minHeight: 180,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
    padding: 20,
  },
  messageText: {
    fontSize: 12,
    color: '#625D53',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#292820',
    padding: 14,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 1,
  },
  footer: {
    padding: 35,
    alignItems: 'center',
    backgroundColor: '#D5CEC1',
  },
  footerLogo: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 4,
    color: '#292820',
  },
  footerText: {
    fontSize: 9,
    letterSpacing: 2,
    color: '#625D53',
    marginTop: 10,
  },
  footerCopyright: {
    fontSize: 8,
    color: '#81796E',
    marginTop: 25,
    textAlign: 'center',
  },
});
