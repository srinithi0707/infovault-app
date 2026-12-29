import React, { useState } from 'react';
import {
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ExternalLink, Trash2 } from 'lucide-react-native';
import { BrandSocialIcon, SocialPlatform } from './BrandSocialIcons';
import {
  buildSocialUrl,
  sanitizeSocialLinksMap,
  SOCIAL_PLATFORM_CONFIGS,
} from '../utils/socialLinks';

export const SOCIAL_PLATFORMS = SOCIAL_PLATFORM_CONFIGS;
export type SocialPlatformKey = SocialPlatform;

export function sanitizeSocialLinks(links: Record<string, string>): Record<string, string> {
  return sanitizeSocialLinksMap(links);
}

interface SocialLinksPickerProps {
  value: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}

export function SocialLinksPicker({ value, onChange }: SocialLinksPickerProps) {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(() =>
    Object.keys(value || {}).filter((k) => Boolean(value[k]?.trim()))
  );

  const activeKeys = Array.from(
    new Set([
      ...selectedKeys,
      ...Object.keys(value || {}).filter((k) => value[k] !== undefined),
    ])
  );

  const togglePlatform = (key: string) => {
    if (activeKeys.includes(key)) {
      setSelectedKeys((prev) => prev.filter((item) => item !== key));
      const next = { ...value };
      delete next[key];
      onChange(next);
    } else {
      setSelectedKeys((prev) => [...prev, key]);
      onChange({ ...value, [key]: value[key] ?? '' });
    }
  };

  const updateLink = (key: string, text: string) => {
    onChange({ ...value, [key]: text });
  };

  const handleBlur = (key: string) => {
    const raw = value[key];
    if (!raw || !raw.trim()) return;
    const built = buildSocialUrl(key, raw);
    if (built.valid && built.url && built.url !== raw) {
      onChange({ ...value, [key]: built.url });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.helperText}>
        Select platforms and enter just your username or ID (or paste a full link):
      </Text>
      <View style={styles.chipsWrap}>
        {SOCIAL_PLATFORM_CONFIGS.map((platform) => {
          const isSelected = activeKeys.includes(platform.key);
          return (
            <TouchableOpacity
              key={platform.key}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => togglePlatform(platform.key)}
              activeOpacity={0.8}
            >
              <BrandSocialIcon platform={platform.key} size={15} />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {platform.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeKeys.map((key) => {
        const meta = SOCIAL_PLATFORM_CONFIGS.find((p) => p.key === key) || {
          key: 'website' as SocialPlatform,
          label: key.charAt(0).toUpperCase() + key.slice(1),
          inputHint: 'Enter username or URL',
          prefixLabel: 'https://',
          placeholder: 'username or https://...',
        };
        const rawVal = value[key] || '';
        const built = rawVal.trim() ? buildSocialUrl(key, rawVal) : null;

        return (
          <View key={key} style={styles.inputRow}>
            <View style={styles.inputLabelRow}>
              <View style={styles.labelLeft}>
                <BrandSocialIcon platform={meta.key} size={15} />
                <Text style={styles.inputLabel}>{meta.label}</Text>
              </View>
              <TouchableOpacity
                onPress={() => togglePlatform(key)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel={`Remove ${meta.label}`}
              >
                <Trash2 size={15} color="#DC2626" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, built && !built.valid ? styles.inputInvalid : undefined]}
              value={rawVal}
              onChangeText={(text) => updateLink(key, text)}
              onBlur={() => handleBlur(key)}
              placeholder={`${meta.placeholder} (${meta.inputHint})`}
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType={key === 'whatsapp' ? 'phone-pad' : 'url'}
            />
            {built?.valid && built.url ? (
              <TouchableOpacity
                style={styles.previewRow}
                onPress={() => Linking.openURL(built.url).catch(() => {})}
                activeOpacity={0.75}
              >
                <Text style={styles.previewUrl} numberOfLines={1}>
                  {built.url}
                </Text>
                <ExternalLink size={12} color="#FF6900" />
              </TouchableOpacity>
            ) : built && !built.valid && built.error ? (
              <Text style={styles.errorHint}>{built.error}</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

interface SocialLinksDisplayProps {
  links?: Record<string, string> | null;
}

export function SocialLinksDisplay({ links }: SocialLinksDisplayProps) {
  const cleaned = sanitizeSocialLinksMap(links);
  const entries = Object.entries(cleaned);
  if (entries.length === 0) return null;

  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.displayWrap}>
      <Text style={styles.displayTitle}>Social Media & Links</Text>
      <View style={styles.displayChips}>
        {entries.map(([key, url]) => {
          const meta = SOCIAL_PLATFORM_CONFIGS.find((p) => p.key === key);
          const platformKey: SocialPlatform = meta ? meta.key : 'website';
          const label = meta ? meta.label : key.charAt(0).toUpperCase() + key.slice(1);
          return (
            <TouchableOpacity
              key={key}
              style={styles.displayBtn}
              onPress={() => openUrl(url)}
              activeOpacity={0.8}
            >
              <BrandSocialIcon platform={platformKey} size={15} />
              <Text style={styles.displayBtnText}>{label}</Text>
              <ExternalLink size={12} color="#6B7280" />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FF6900',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  chipTextSelected: {
    color: '#C2410C',
    fontWeight: '700',
  },
  inputRow: {
    marginTop: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  labelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#111827',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  inputInvalid: {
    borderColor: '#DC2626',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 4,
  },
  previewUrl: {
    flex: 1,
    fontSize: 11.5,
    color: '#EA580C',
    fontWeight: '600',
  },
  errorHint: {
    fontSize: 11.5,
    color: '#DC2626',
    marginTop: 5,
    fontWeight: '500',
  },
  displayWrap: {
    marginTop: 14,
  },
  displayTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  displayChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  displayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  displayBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#9A3412',
  },
});
