import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatNaira, getPrimaryImageUrl } from '../utils/formatters';

export default function PropertyCard({ property, onPress }) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getPrimaryImageUrl(property?.images);
  const showImage = Boolean(imageUrl) && !imageFailed;
  const title =
    typeof property?.title === 'string' && property.title.trim().length > 0
      ? property.title.trim()
      : 'Untitled Property';
  const location =
    typeof property?.location === 'string' && property.location.trim().length > 0
      ? property.location.trim()
      : 'Location unavailable';
  const formattedPrice = formatNaira(property?.price);

  return (
    <Pressable
      onPress={() => onPress?.(property)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${location}, ${formattedPrice}`}
    >
      <View style={styles.mediaWrapper}>
        {showImage ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.fallbackMedia}>
            <View style={styles.fallbackBadge}>
              <Text style={styles.fallbackBadgeText}>ESTATEHUB</Text>
            </View>
            <Text style={styles.fallbackTitle}>No Image Available</Text>
            <Text style={styles.fallbackSubtitle}>Property preview coming soon</Text>
          </View>
        )}

        <View style={styles.priceBadge}>
          <Text style={styles.priceText}>{formattedPrice}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.locationRow}>
          <View style={styles.locationDot} />
          <Text style={styles.location} numberOfLines={1}>
            {location}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    shadowColor: '#141C1A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  mediaWrapper: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: COLORS.surfaceMuted,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackMedia: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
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
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  fallbackSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  priceBadge: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.md,
    backgroundColor: 'rgba(20, 28, 26, 0.88)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.2,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
    color: COLORS.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    marginRight: SPACING.sm,
  },
  location: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
