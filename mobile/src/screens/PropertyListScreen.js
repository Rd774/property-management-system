import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PropertyCard from '../components/PropertyCard';
import SearchBar from '../components/SearchBar';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { fetchProperties } from '../services/propertyService';

function getFriendlyErrorMessage(err) {
  const apiMessage = err?.response?.data?.message;
  if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
    return apiMessage;
  }
  if (err?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (err?.message) {
    return err.message;
  }
  return 'Unable to load properties right now.';
}

export default function PropertyListScreen({ navigation }) {
  const [properties, setProperties] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const loadProperties = useCallback(async ({ isRefresh = false } = {}) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await fetchProperties();
      setProperties(data);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const filteredProperties = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return properties;
    }

    return properties.filter((item) => {
      const title = typeof item?.title === 'string' ? item.title.toLowerCase() : '';
      const location = typeof item?.location === 'string' ? item.location.toLowerCase() : '';
      return title.includes(query) || location.includes(query);
    });
  }, [properties, searchQuery]);

  const handleSelectProperty = useCallback(
    (property) => {
      navigation.navigate('PropertyDetails', {
        property,
        propertyId: property?.id ?? null,
      });
    },
    [navigation]
  );

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <View style={styles.brandRow}>
        <View style={styles.brandCopy}>
          <Text style={styles.brandName}>EstateHub</Text>
          <Text style={styles.welcomeText}>
            Discover curated homes and investment properties.
          </Text>
        </View>
        {!loading && !error ? (
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {filteredProperties.length}{' '}
              {filteredProperties.length === 1 ? 'listing' : 'listings'}
            </Text>
          </View>
        ) : null}
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
      />
    </View>
  );

  const renderEmptyState = () => {
    if (loading) {
      return null;
    }

    const hasQuery = searchQuery.trim().length > 0;

    return (
      <View style={styles.stateContainer}>
        <Text style={styles.stateTitle}>
          {hasQuery ? 'No matching properties' : 'No properties available'}
        </Text>
        <Text style={styles.stateSubtitle}>
          {hasQuery
            ? `We could not find any listings matching "${searchQuery.trim()}".`
            : 'New property listings will appear here once they are published.'}
        </Text>
        {hasQuery ? (
          <Pressable
            onPress={() => setSearchQuery('')}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
          >
            <Text style={styles.actionButtonText}>Clear Search</Text>
          </Pressable>
        ) : null}
      </View>
    );
  };

  if (loading && properties.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {renderHeader()}
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading properties...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && properties.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {renderHeader()}
        <View style={styles.stateContainer}>
          <View style={styles.errorBadge}>
            <Text style={styles.errorBadgeText}>Connection Error</Text>
          </View>
          <Text style={styles.stateTitle}>Could not load listings</Text>
          <Text style={styles.stateSubtitle}>{error}</Text>
          <Pressable
            onPress={() => loadProperties()}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
          >
            <Text style={styles.actionButtonText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {renderHeader()}

      {error ? (
        <View style={styles.inlineErrorBanner}>
          <Text style={styles.inlineErrorText} numberOfLines={2}>
            {error}
          </Text>
          <Pressable onPress={() => loadProperties({ isRefresh: true })}>
            <Text style={styles.inlineRetryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filteredProperties}
        keyExtractor={(item, index) => (item?.id ? String(item.id) : `property-${index}`)}
        renderItem={({ item }) => (
          <PropertyCard property={item} onPress={handleSelectProperty} />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredProperties.length === 0 && styles.listContentEmpty,
        ]}
        ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadProperties({ isRefresh: true })}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  brandCopy: {
    flex: 1,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: COLORS.textPrimary,
  },
  welcomeText: {
    marginTop: SPACING.xs,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  countPill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.xs,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  cardSeparator: {
    height: SPACING.lg,
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  errorBadge: {
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.md,
  },
  errorBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  stateSubtitle: {
    marginTop: SPACING.sm,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
  },
  actionButtonPressed: {
    opacity: 0.85,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  inlineErrorBanner: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.danger,
  },
  inlineRetryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
