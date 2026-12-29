import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Camera } from 'lucide-react-native';
import { uploadImageApi } from '../api/backendApi';
import { COLORS } from '../theme/theme';
import { ProfileImageCropperModal } from './ProfileImageCropperModal';

interface CircularLogoPickerProps {
  imageUri: string | null | undefined;
  accessToken: string | null;
  uploadFolder: 'business-profiles' | 'portfolio-profiles' | 'documents';
  onChange: (uploadedUrl: string) => void;
  onError?: (msg: string) => void;
  label?: string;
  size?: number;
}

export const CircularLogoPicker: React.FC<CircularLogoPickerProps> = ({
  imageUri,
  accessToken,
  uploadFolder,
  onChange,
  onError,
  label = 'Tap to upload & adjust logo',
  size = 112,
}) => {
  const [cropperOpen, setCropperOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleConfirm = async (croppedUriOrDataUri: string) => {
    setCropperOpen(false);
    if (!accessToken) {
      onError?.('Please sign in to upload your logo.');
      return;
    }

    setUploading(true);
    try {
      const base64Match = croppedUriOrDataUri.match(/^data:([^;]+);base64,(.+)$/);
      const uploaded = await uploadImageApi(
        base64Match
          ? {
              uri: croppedUriOrDataUri,
              mimeType: base64Match[1] || 'image/jpeg',
              base64: base64Match[2],
              fileName: `logo-${Date.now()}.jpg`,
            }
          : {
              uri: croppedUriOrDataUri,
              mimeType: 'image/jpeg',
              fileName: `logo-${Date.now()}.jpg`,
            },
        uploadFolder,
        accessToken
      );
      onChange(uploaded.url);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Unable to upload logo.');
    } finally {
      setUploading(false);
    }
  };

  const circleStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[styles.circleFrame, circleStyle, !imageUri && styles.emptyFrame]}
        onPress={() => setCropperOpen(true)}
        disabled={uploading}
        activeOpacity={0.85}
        accessibilityLabel={label}
      >
        {uploading ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={[styles.logoImage, circleStyle]}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderInner}>
            <Camera size={28} color={COLORS.primary} strokeWidth={2} />
          </View>
        )}

        <View style={styles.cameraBadge}>
          <Camera size={13} color="#FFFFFF" strokeWidth={2.2} />
        </View>
      </TouchableOpacity>

      <Text style={styles.caption}>{label}</Text>

      <ProfileImageCropperModal
        visible={cropperOpen}
        initialImage={imageUri || undefined}
        onCancel={() => setCropperOpen(false)}
        onConfirm={(uri) => {
          void handleConfirm(uri);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  circleFrame: {
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyFrame: {
    borderStyle: 'dashed',
    borderColor: '#FB923C',
  },
  logoImage: {
    backgroundColor: '#F3F4F6',
  },
  placeholderInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
