import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  GestureResponderEvent,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Check,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface ProfileImageCropperModalProps {
  visible: boolean;
  initialImage?: string;
  onCancel: () => void;
  onConfirm: (croppedDataUriOrUrl: string) => void;
}

const CROP_SIZE = 240;

export const ProfileImageCropperModal: React.FC<ProfileImageCropperModalProps> = (
  props
) => (
  <ProfileImageCropperInner
    key={`${props.visible ? 'open' : 'closed'}-${props.initialImage || ''}`}
    {...props}
  />
);

const ProfileImageCropperInner: React.FC<ProfileImageCropperModalProps> = ({
  visible,
  initialImage,
  onCancel,
  onConfirm,
}) => {
  const [imageUri, setImageUri] = useState(initialImage || '');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);

  const dragOriginRef = useRef({ pageX: 0, pageY: 0, x: 0, y: 0 });

  const clampOffset = (x: number, y: number, scale: number) => {
    const maxShift = Math.max(40, (CROP_SIZE * (scale - 1)) / 2 + 40);
    return {
      x: Math.max(-maxShift, Math.min(maxShift, x)),
      y: Math.max(-maxShift, Math.min(maxShift, y)),
    };
  };

  const handleResponderGrant = (e: GestureResponderEvent) => {
    dragOriginRef.current = {
      pageX: e.nativeEvent.pageX,
      pageY: e.nativeEvent.pageY,
      x: offset.x,
      y: offset.y,
    };
  };

  const handleResponderMove = (e: GestureResponderEvent) => {
    const dx = e.nativeEvent.pageX - dragOriginRef.current.pageX;
    const dy = e.nativeEvent.pageY - dragOriginRef.current.pageY;
    const next = clampOffset(
      dragOriginRef.current.x + dx,
      dragOriginRef.current.y + dy,
      zoom
    );
    setOffset(next);
  };

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library access to choose a profile picture.'
      );
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: Platform.OS !== 'web',
      aspect: [1, 1],
      quality: 0.85,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      const nextUri = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      setImageUri(nextUri);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    }
  };

  const adjustZoom = (delta: number) => {
    const nextZoom = Number(Math.max(1, Math.min(3, zoom + delta)).toFixed(2));
    setZoom(nextZoom);
    setOffset(clampOffset(offset.x, offset.y, nextZoom));
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const renderCroppedWebImage = (src: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined') {
        resolve(src);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const outSize = 400;
          const canvas = document.createElement('canvas');
          canvas.width = outSize;
          canvas.height = outSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }

          // Cover fit inside CROP_SIZE x CROP_SIZE, then apply zoom & offset
          const imgRatio = img.width / img.height;
          let drawW = outSize;
          let drawH = outSize;
          if (imgRatio > 1) {
            drawH = outSize;
            drawW = outSize * imgRatio;
          } else {
            drawW = outSize;
            drawH = outSize / imgRatio;
          }

          const factor = outSize / CROP_SIZE;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, outSize, outSize);
          ctx.save();
          ctx.translate(
            outSize / 2 + offset.x * factor,
            outSize / 2 + offset.y * factor
          );
          ctx.scale(zoom, zoom);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();

          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image for cropping.'));
      img.src = src;
    });
  };

  const handleConfirm = async () => {
    if (!imageUri) {
      Alert.alert('Select Image', 'Please choose an image first.');
      return;
    }
    setProcessing(true);
    try {
      if (Platform.OS === 'web') {
        const cropped = await renderCroppedWebImage(imageUri);
        onConfirm(cropped);
      } else {
        onConfirm(imageUri);
      }
    } catch {
      onConfirm(imageUri);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Adjust Profile Photo</Text>
            <TouchableOpacity onPress={onCancel} style={styles.iconBtn}>
              <X size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            <Move size={12} color={COLORS.textSecondary} /> Drag to reposition • Zoom to crop
          </Text>

          {/* Circular Crop Viewport */}
          <View style={styles.viewportOuter}>
            <View
              style={styles.cropCircle}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={handleResponderGrant}
              onResponderMove={handleResponderMove}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={[
                    styles.cropImage,
                    {
                      transform: [
                        { translateX: offset.x },
                        { translateY: offset.y },
                        { scale: zoom },
                      ],
                    },
                  ]}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.emptyCircle}>
                  <Camera size={36} color={COLORS.primary} />
                  <Text style={styles.emptyCircleText}>Choose a photo</Text>
                </View>
              )}
            </View>
          </View>

          {/* Zoom & Reset Controls */}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => adjustZoom(-0.2)}
              disabled={!imageUri || zoom <= 1}
            >
              <ZoomOut size={17} color={zoom <= 1 ? COLORS.textMuted : COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={styles.zoomBadge}>
              <Text style={styles.zoomText}>{zoom.toFixed(1)}x</Text>
            </View>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => adjustZoom(0.2)}
              disabled={!imageUri || zoom >= 3}
            >
              <ZoomIn size={17} color={zoom >= 3 ? COLORS.textMuted : COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={handleReset}
              disabled={!imageUri}
            >
              <RotateCcw size={16} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
            <Camera size={16} color={COLORS.primary} />
            <Text style={styles.uploadBtnText}>
              {imageUri ? 'Choose Different Photo' : 'Upload Photo'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, (!imageUri || processing) && styles.saveBtnDisabled]}
              onPress={handleConfirm}
              disabled={!imageUri || processing}
            >
              {processing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Check size={16} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Apply Photo</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    ...SHADOWS.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },
  viewportOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#111827',
    borderRadius: RADIUS.lg,
  },
  cropCircle: {
    width: CROP_SIZE,
    height: CROP_SIZE,
    borderRadius: CROP_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: COLORS.primary,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropImage: {
    width: CROP_SIZE,
    height: CROP_SIZE,
  },
  emptyCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyCircleText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 14,
  },
  controlBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBadge: {
    minWidth: 56,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  zoomText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  uploadBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  uploadBtnText: {
    color: COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1.4,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
