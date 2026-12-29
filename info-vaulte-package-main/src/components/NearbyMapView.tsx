import React, { useMemo, useState } from 'react';
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';
import {
  formatDistance,
  NearbyProviderResult,
} from '../services/nearbyService';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface NearbyMapViewProps {
  userLat: number;
  userLng: number;
  userLabel: string;
  providers: NearbyProviderResult[];
  onPressView: (provider: NearbyProviderResult) => void;
}

export const NearbyMapView: React.FC<NearbyMapViewProps> = ({
  userLat,
  userLng,
  userLabel,
  providers,
  onPressView,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(
    providers[0]?.id ?? null
  );

  const selectedProvider =
    providers.find((p) => p.id === selectedId) ?? providers[0] ?? null;

  const bounds = useMemo(() => {
    const lats = [userLat, ...providers.map((p) => p.latitude)];
    const lngs = [userLng, ...providers.map((p) => p.longitude)];
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = Math.max(maxLat - minLat, 0.02);
    const lngSpan = Math.max(maxLng - minLng, 0.02);
    return { minLat, maxLat, minLng, maxLng, latSpan, lngSpan };
  }, [userLat, userLng, providers]);

  const toPercent = (lat: number, lng: number) => {
    const leftPct = 12 + ((lng - bounds.minLng) / bounds.lngSpan) * 76;
    const topPct = 14 + ((bounds.maxLat - lat) / bounds.latSpan) * 70;
    return {
      left: `${Math.min(88, Math.max(10, leftPct))}%` as const,
      top: `${Math.min(84, Math.max(12, topPct))}%` as const,
    };
  };

  const userPos = toPercent(userLat, userLng);

  const openDirections = (provider: NearbyProviderResult) => {
    const url = Platform.select({
      ios: `https://maps.apple.com/?daddr=${provider.latitude},${provider.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${provider.latitude},${provider.longitude}`,
    });
    if (url) {
      Linking.openURL(url).catch(() => {});
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapCanvas}>
        {/* Subtle coordinate grid lines */}
        <View style={[styles.gridLineH, { top: '25%' }]} />
        <View style={[styles.gridLineH, { top: '50%' }]} />
        <View style={[styles.gridLineH, { top: '75%' }]} />
        <View style={[styles.gridLineV, { left: '25%' }]} />
        <View style={[styles.gridLineV, { left: '50%' }]} />
        <View style={[styles.gridLineV, { left: '75%' }]} />

        {/* User current location marker */}
        <View style={[styles.userMarkerWrap, userPos]}>
          <View style={styles.userPulse} />
          <View style={styles.userDot} />
          <View style={styles.userTag}>
            <Text style={styles.userTagText} numberOfLines={1}>
              You ({userLabel.split(',')[0]})
            </Text>
          </View>
        </View>

        {/* Provider markers */}
        {providers.map((provider) => {
          const pos = toPercent(provider.latitude, provider.longitude);
          const isSelected = selectedProvider?.id === provider.id;
          return (
            <TouchableOpacity
              key={provider.id}
              onPress={() => setSelectedId(provider.id)}
              activeOpacity={0.85}
              style={[styles.markerWrap, pos, isSelected && styles.markerSelected]}
            >
              <View
                style={[
                  styles.markerPin,
                  isSelected && styles.markerPinSelected,
                ]}
              >
                <MapPin size={14} color={COLORS.textInverse} strokeWidth={2.5} />
              </View>
              <View style={styles.markerLabel}>
                <Text style={styles.markerDistText}>
                  {formatDistance(provider.distanceKm)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected provider info card */}
      {selectedProvider && (
        <View style={styles.infoCard}>
          <View style={styles.infoTop}>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoName} numberOfLines={1}>
                {selectedProvider.name}
              </Text>
              <Text style={styles.infoMeta} numberOfLines={1}>
                {selectedProvider.categoryLabel} • {selectedProvider.area} •{' '}
                {formatDistance(selectedProvider.distanceKm)}
              </Text>
            </View>
          </View>

          <View style={styles.infoActions}>
            <TouchableOpacity
              onPress={() => openDirections(selectedProvider)}
              style={styles.dirBtn}
            >
              <Navigation size={14} color={COLORS.textPrimary} />
              <Text style={styles.dirBtnText}>Directions</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onPressView(selectedProvider)}
              style={styles.viewBtn}
            >
              <Text style={styles.viewBtnText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  mapCanvas: {
    height: 310,
    backgroundColor: '#EEF2F6',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    position: 'relative',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#DDE3EA',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#DDE3EA',
  },
  userMarkerWrap: {
    position: 'absolute',
    alignItems: 'center',
    transform: [{ translateX: -18 }, { translateY: -18 }],
    zIndex: 10,
  },
  userPulse: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(8, 8, 8, 0.16)',
    position: 'absolute',
    top: -6,
  },
  userDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  userTag: {
    marginTop: 3,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    maxWidth: 120,
  },
  userTagText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '700',
  },
  markerWrap: {
    position: 'absolute',
    alignItems: 'center',
    transform: [{ translateX: -16 }, { translateY: -28 }],
    zIndex: 5,
  },
  markerSelected: {
    zIndex: 20,
    transform: [{ translateX: -16 }, { translateY: -28 }, { scale: 1.12 }],
  },
  markerPin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.surface,
    ...SHADOWS.card,
  },
  markerPinSelected: {
    backgroundColor: COLORS.secondary,
  },
  markerLabel: {
    marginTop: 2,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  markerDistText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.card,
  },
  infoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoTextWrap: {
    flex: 1,
  },
  infoName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  dirBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  dirBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  viewBtn: {
    flex: 1,
    minHeight: 38,
    minWidth: 96,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  viewBtnText: {
    color: COLORS.textInverse,
    fontSize: 12.5,
    fontWeight: '800',
  },
});
