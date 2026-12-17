import { useLayoutEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatNaira, getValidImageUrls } from '../utils/formatters';

export default function PropertyDetailsScreen({ navigation, route }) {
  const { property } = route.params ?? {};
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState({});

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const images = useMemo(
    () => getValidImageUrls(property?.images),
    [property?.images]
  );

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('PropertyList');
    }
  };

  if (!property || typeof property !== 'object') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable
            onPress={handleGoBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </Pressable>
        </View>
        <View style={styles.missingContainer}>
          <Text style={styles.missingTitle}>Property details unavailable</Text>
          <Text style={styles.missingSubtitle}>
            We could not load this property. Please return to the listings and try again.
          </Text>
          <Pressable
            onPress={handleGoBack}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>Back to Properties</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const title =
    typeof property.title === 'string' && property.title.trim().length > 0
      ? property.title.trim()
      : 'Untitled Property';
  const location =
    typeof property.location === 'string' && property.location.trim().length > 0
      ? property.location.trim()
      : 'Location unavailable';
  const description =
    typeof property.description === 'string' && property.description.trim().length > 0
      ? property.description.trim()
      : 'No description provided for this property.';
  const formattedPrice = formatNaira(property.price);
  const listedByName =
    typeof property.createdBy?.name === 'string' && property.createdBy.name.trim().length > 0
      ? property.createdBy.name.trim()
      : null;

  const activeImageUrl = images[selectedImageIndex] ?? images[0] ?? null;
  const showHeroImage = Boolean(activeImageUrl) && !failedUrls[activeImageUrl];

  const markImageFailed = (url) => {
    setFailedUrls((prev) => ({ ...prev, [url]: true }));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={handleGoBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Go back to properties"
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        {images.length > 1 ? (
          <View style={styles.photoCountPill}>
            <Text style={styles.photoCountText}>
              {selectedImageIndex + 1} / {images.length}
            </Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroContainer}>
          {showHeroImage ? (
            <Image
              source={{ uri: activeImageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => markImageFailed(activeImageUrl)}
            />
          ) : (
            <View style={styles.heroFallback}>
              <View style={styles.fallbackBadge}>
                <Text style={styles.fallbackBadgeText}>ESTATEHUB</Text>
              </View>
              <Text style={styles.fallbackTitle}>No Image Available</Text>
              <Text style={styles.fallbackSubtitle}>
                Photos for this listing have not been added yet
              </Text>
            </View>
          )}
        </View>

        <View style={styles.detailsBody}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Asking Price</Text>
            <Text style={styles.priceValue}>{formattedPrice}</Text>
          </View>

          <Text style={styles.title}>{title}</Text>

          <View style={styles.locationRow}>
            <View style={styles.locationDot} />
            <Text style={styles.locationText}>{location}</Text>
          </View>

          {listedByName ? (
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>Listed by {listedByName}</Text>
            </View>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this property</Text>
            <Text style={styles.description}>{description}</Text>
          </View>

          {images.length > 1 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Gallery ({images.length})</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryRow}
              >
                {images.map((url, index) => {
                  const isActive = index === selectedImageIndex;
                  const isBroken = Boolean(failedUrls[url]);

                  return (
                    <Pressable
                      key={`${url}-${index}`}
                      onPress={() => setSelectedImageIndex(index)}
                      style={({ pressed }) => [
                        styles.thumbnailWrapper,
                        isActive && styles.thumbnailWrapperActive,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`View image ${index + 1} of ${images.length}`}
                    >
                      {isBroken ? (
                        <View style={styles.thumbnailFallback}>
                          <Text style={styles.thumbnailFallbackText}>Unavailable</Text>
                        </View>
                      ) : (
                        <Image
                          source={{ uri: url }}
                          style={styles.thumbnailImage}
                          resizeMode="cover"
                          onError={() => markImageFailed(url)}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
  },
  backButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  photoCountPill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  photoCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  heroContainer: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceMuted,
    aspectRatio: 16 / 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.surfaceMuted,
  },
  fallbackBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    marginBottom: SPACING.sm,
  },
  fallbackBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.primary,
  },
  fallbackTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  fallbackSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  detailsBody: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  priceRow: {
    marginBottom: SPACING.sm,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  priceValue: {
    marginTop: 2,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 29,
    color: COLORS.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    marginRight: SPACING.sm,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  metaPill: {
    alignSelf: 'flex-start',
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xl,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  galleryRow: {
    gap: SPACING.md,
    paddingTop: SPACING.xs,
  },
  thumbnailWrapper: {
    width: 112,
    height: 80,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: COLORS.surfaceMuted,
  },
  thumbnailWrapperActive: {
    borderColor: COLORS.primary,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xs,
  },
  thumbnailFallbackText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  missingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  missingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  missingSubtitle: {
    marginTop: SPACING.sm,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
