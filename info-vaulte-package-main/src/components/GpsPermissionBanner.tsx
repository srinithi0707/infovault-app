import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LocateFixed, MapPin, Navigation } from 'lucide-react-native';
import { LocationStatus } from '../services/nearbyService';
import { COLORS, RADIUS } from '../theme/theme';

interface GpsPermissionBannerProps {
  status: LocationStatus;
  detectedLabel: string;
  permissionMessage?: string;
  onEnableGps: () => void;
  onSelectManual: () => void;
}

export const GpsPermissionBanner: React.FC<GpsPermissionBannerProps> = ({
  status,
  detectedLabel,
  permissionMessage,
  onEnableGps,
  onSelectManual,
}) => {
  if (status === 'live') {
    return (
      <View style={styles.liveCard}>
        <View style={styles.liveLeft}>
          <View style={styles.liveIcon}>
            <LocateFixed size={17} color="#16A34A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.liveTag}>GPS LOCATION ACTIVE</Text>
            <Text style={styles.liveLabel} numberOfLines={1}>
              {detectedLabel}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={onSelectManual} style={styles.changeBtn}>
          <Text style={styles.changeBtnText}>Change</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isLoading = status === 'loading';
  const isGpsOff = status === 'gps_disabled';

  return (
    <View style={styles.promptCard}>
      <View style={styles.promptTop}>
        <View style={styles.promptIconCircle}>
          <MapPin size={22} color={COLORS.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.promptTitle}>
            {isGpsOff ? 'Turn On Device GPS' : 'Enable Your Location'}
          </Text>
          <Text style={styles.promptDesc}>
            {permissionMessage ||
              'Location access helps identify your Tamil Nadu district and city so StoreMate can show all nearby & city-wide emergency services.'}
          </Text>
        </View>
      </View>

      <View style={styles.promptActions}>
        <TouchableOpacity
          disabled={isLoading}
          onPress={onEnableGps}
          style={styles.enableBtn}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Navigation size={15} color="#FFFFFF" />
              <Text style={styles.enableBtnText}>Enable GPS</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={onSelectManual} style={styles.manualBtn}>
          <Text style={styles.manualBtnText}>Select City Manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  liveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: RADIUS.lg,
    padding: 12,
    gap: 10,
  },
  liveLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  liveIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
    letterSpacing: 0.5,
  },
  liveLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 1,
  },
  changeBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  promptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 12,
  },
  promptTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  promptIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF2E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  promptDesc: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginTop: 3,
  },
  promptActions: {
    flexDirection: 'row',
    gap: 10,
  },
  enableBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingVertical: 11,
  },
  enableBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  manualBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingVertical: 11,
  },
  manualBtnText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
});
