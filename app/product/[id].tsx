import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { colors } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { formatBRL } from '@/lib/format';
import {
  CATEGORY_LABELS,
  availabilityLabel,
  fetchProduct,
  getColorOptions,
  getPhotos,
  getSizeOptions,
  isOutOfStock,
  type Product,
} from '@/lib/products';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const { isFavorite, toggleFavorite, addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [colorName, setColorName] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchProduct(id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setColorName(getColorOptions(data)[0]?.name ?? null);
        const options = getSizeOptions(data);
        setSize(options.length === 1 ? options[0] : null);
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  function retry() {
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  const sizes = useMemo(() => (product ? getSizeOptions(product) : []), [product]);
  const colorOptions = useMemo(() => (product ? getColorOptions(product) : []), [product]);
  const selectedColor = colorOptions.find((c) => c.name === colorName);
  const photos = useMemo(() => (product ? getPhotos(product, selectedColor) : []), [product, selectedColor]);

  const contentWidth = Math.min(width, 640);
  const photo = photos[Math.min(photoIndex, photos.length - 1)];

  function pickSize(value: string) {
    setSize(value);
    setSizeError(false);
    setAdded(false);
  }

  function pickColor(name: string) {
    setColorName(name);
    setPhotoIndex(0);
    setAdded(false);
  }

  async function handleAdd() {
    if (!product) return;
    if (!size) {
      setSizeError(true);
      return;
    }
    await addToCart({
      productId: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      category: product.category,
      size,
      color: colorName ?? '',
    });
    setAdded(true);
  }

  const soldOut = product ? isOutOfStock(product) : false;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <AppHeader showBack />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.ink} />
        </View>
      ) : failed || !product ? (
        <View style={styles.center}>
          <Text style={styles.message}>Não foi possível carregar este produto. Verifique sua conexão.</Text>
          <Button label="TENTAR NOVAMENTE" onPress={retry} />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ alignItems: 'center', paddingBottom: 24 }}
          >
            <View style={{ width: contentWidth }}>
              {/* FOTOS */}
              <View style={styles.imageBox}>
                <Image
                  source={{ uri: photo.uri }}
                  style={{ width: contentWidth, height: contentWidth * 1.2 }}
                  contentFit="cover"
                  transition={250}
                  cachePolicy="memory-disk"
                />
                <View style={styles.photoTag}>
                  <Text style={styles.photoTagText}>{photo.label.toUpperCase()}</Text>
                </View>
                <Pressable
                  style={styles.favoriteButton}
                  onPress={() => toggleFavorite(product.id)}
                  hitSlop={8}
                  accessibilityLabel="Favoritar"
                >
                  <Text style={styles.favoriteIcon}>{isFavorite(product.id) ? '♥' : '♡'}</Text>
                </Pressable>
              </View>

              {photos.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
                  {photos.map((item, index) => (
                    <Pressable key={item.uri} onPress={() => setPhotoIndex(index)} style={styles.thumbWrap}>
                      <Image
                        source={{ uri: item.uri }}
                        style={[styles.thumb, index === photoIndex && styles.thumbActive]}
                        contentFit="cover"
                      />
                      <Text style={[styles.thumbLabel, index === photoIndex && styles.thumbLabelActive]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}

              <View style={styles.info}>
                <Text style={styles.category}>{CATEGORY_LABELS[product.category] ?? product.category}</Text>
                <Text style={styles.title}>{product.title}</Text>

                <View style={styles.priceRow}>
                  <Text style={styles.price}>{formatBRL(product.price)}</Text>
                  <Text style={styles.rating}>
                    ★ {product.rating.toFixed(1)}
                    {product.reviews?.length ? `  ·  ${product.reviews.length} avaliações` : ''}
                  </Text>
                </View>

                {/* COR */}
                <Text style={styles.label}>
                  COR{selectedColor ? `: ${selectedColor.name.toUpperCase()}` : ''}
                </Text>
                <View style={styles.optionRow}>
                  {colorOptions.map((option) => {
                    const active = option.name === colorName;
                    return (
                      <Pressable
                        key={option.name}
                        onPress={() => pickColor(option.name)}
                        style={[styles.swatchRing, active && styles.swatchRingActive]}
                        accessibilityLabel={`Cor ${option.name}`}
                      >
                        <View style={[styles.swatch, { backgroundColor: option.hex }]} />
                      </Pressable>
                    );
                  })}
                </View>

                {/* TAMANHO */}
                <Text style={[styles.label, { marginTop: 22 }]}>TAMANHO</Text>
                <View style={styles.optionRow}>
                  {sizes.map((option) => {
                    const active = option === size;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => pickSize(option)}
                        style={[styles.sizeChip, active && styles.sizeChipActive]}
                      >
                        <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{option}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {sizeError && <Text style={styles.error}>Escolha um tamanho para continuar.</Text>}

                {/* DESCRIÇÃO */}
                <Text style={[styles.label, { marginTop: 28 }]}>DESCRIÇÃO</Text>
                <Text style={styles.description}>{product.description}</Text>

                {/* DETALHES */}
                <Text style={[styles.label, { marginTop: 24 }]}>DETALHES DA PEÇA</Text>
                <View style={styles.details}>
                  {product.brand ? <DetailRow name="Marca" value={product.brand} /> : null}
                  {product.sku ? <DetailRow name="Código" value={product.sku} /> : null}
                  <DetailRow name="Disponibilidade" value={availabilityLabel(product)} />
                </View>

                {/* AVALIAÇÕES */}
                {product.reviews && product.reviews.length > 0 && (
                  <>
                    <Text style={[styles.label, { marginTop: 24 }]}>AVALIAÇÕES</Text>
                    {product.reviews.slice(0, 3).map((review, index) => (
                      <View key={index} style={styles.review}>
                        <Text style={styles.reviewHead}>
                          {'★'.repeat(Math.round(review.rating))}
                          <Text style={styles.reviewName}>  {review.reviewerName}</Text>
                        </Text>
                        <Text style={styles.reviewText}>{review.comment}</Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            </View>
          </ScrollView>

          {/* BARRA DE COMPRA */}
          <View style={styles.buyBar}>
            {added && <Text style={styles.addedText}>✓ Adicionado ao carrinho</Text>}
            <View style={styles.buyRow}>
              <Text style={styles.buyPrice}>{formatBRL(product.price)}</Text>
              {added ? (
                <Button label="VER CARRINHO" onPress={() => router.push('/cart')} style={styles.buyButton} />
              ) : (
                <Button
                  label={soldOut ? 'ESGOTADO' : 'ADICIONAR AO CARRINHO'}
                  onPress={handleAdd}
                  disabled={soldOut}
                  style={styles.buyButton}
                />
              )}
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function DetailRow({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailName}>{name}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  message: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  imageBox: { backgroundColor: colors.imageBg },
  photoTag: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    backgroundColor: colors.bg,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  photoTagText: { fontSize: 9, letterSpacing: 1.5, color: colors.ink },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteIcon: { fontSize: 23, color: colors.ink },
  thumbs: { paddingHorizontal: 20, paddingTop: 14, gap: 10 },
  thumbWrap: { alignItems: 'center', gap: 5 },
  thumb: { width: 64, height: 78, backgroundColor: colors.imageBg, opacity: 0.6 },
  thumbActive: { opacity: 1, borderWidth: 1.5, borderColor: colors.ink },
  thumbLabel: { fontSize: 9, color: colors.soft, letterSpacing: 0.5 },
  thumbLabelActive: { color: colors.ink, fontWeight: '700' },
  info: { paddingHorizontal: 20, paddingTop: 24 },
  category: { fontSize: 9, color: colors.taupe, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 8, lineHeight: 28 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 26,
  },
  price: { fontSize: 20, color: colors.ink, fontWeight: '600' },
  rating: { fontSize: 12, color: colors.muted },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: colors.ink, marginBottom: 12 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatchRing: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRingActive: { borderColor: colors.ink },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 0.5, borderColor: colors.lineInput },
  sizeChip: {
    minWidth: 46,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
  },
  sizeChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  sizeText: { fontSize: 12, color: colors.ink },
  sizeTextActive: { color: colors.white },
  error: { color: colors.danger, fontSize: 12, marginTop: 10 },
  description: { fontSize: 14, lineHeight: 22, color: colors.muted },
  details: { borderTopWidth: 0.5, borderTopColor: colors.line },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.line,
  },
  detailName: { fontSize: 12, color: colors.soft },
  detailValue: { fontSize: 12, color: colors.ink, fontWeight: '600' },
  review: { paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: colors.line },
  reviewHead: { fontSize: 12, color: colors.ink },
  reviewName: { color: colors.soft, fontSize: 11 },
  reviewText: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 19 },
  buyBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 0.5,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  addedText: { fontSize: 12, color: colors.ink, marginBottom: 10, fontWeight: '600' },
  buyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  buyPrice: { fontSize: 16, fontWeight: '700', color: colors.ink },
  buyButton: { flex: 1 },
});
