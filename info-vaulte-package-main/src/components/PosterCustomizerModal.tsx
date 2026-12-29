import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  GestureResponderEvent,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Check,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

export type PosterAspectPreset = 'original' | 'portrait' | 'landscape' | 'square' | 'custom';

const ASPECT_PRESETS: { key: PosterAspectPreset; label: string; ratio?: number }[] = [
  { key: 'original', label: 'Original' },
  { key: 'portrait', label: '4:5 Portrait', ratio: 4 / 5 },
  { key: 'landscape', label: '16:9 Wide', ratio: 16 / 9 },
  { key: 'square', label: '1:1 Square', ratio: 1 },
  { key: 'custom', label: '3:4 Tall', ratio: 3 / 4 },
];

interface PosterCustomizerModalProps {
  visible: boolean;
  imageUri: string;
  naturalWidth?: number;
  naturalHeight?: number;
  onCancel: () => void;
  onConfirm: (finalUriOrDataUri: string) => void;
}

export const PosterCustomizerModal: React.FC<PosterCustomizerModalProps> = (props) => (
  <PosterCustomizerInner
    key={`${props.visible ? 'open' : 'closed'}-${props.imageUri}`}
    {...props}
  />
);

const PosterCustomizerInner: React.FC<PosterCustomizerModalProps> = ({
  visible,
  imageUri,
  naturalWidth = 4,
  naturalHeight = 5,
  onCancel,
  onConfirm,
}) => {
  const { width: winWidth } = useWindowDimensions();
  const [preset, setPreset] = useState<PosterAspectPreset>('original');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);

  const dragOriginRef = useRef({ pageX: 0, pageY: 0, x: 0, y: 0 });

  const frameWidth = Math.min(winWidth - 64, 340);
  const naturalRatio =
    naturalWidth > 0 && naturalHeight > 0 ? naturalWidth / naturalHeight : 4 / 5;
  const activeRatio =
    preset === 'original'
      ? Math.max(0.55, Math.min(2.0, naturalRatio))
      : ASPECT_PRESETS.find((p) => p.key === preset)?.ratio || 1;
  const frameHeight = Math.min(340, Math.round(frameWidth / activeRatio));

  const clampOffset = (x: number, y: number, scale: number) => {
    const maxX = Math.max(60, (frameWidth * Math.max(0, scale - 1)) / 2 + 60);
    const maxY = Math.max(60, (frameHeight * Math.max(0, scale - 1)) / 2 + 60);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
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
    setOffset(
      clampOffset(
        dragOriginRef.current.x + dx,
        dragOriginRef.current.y + dy,
        zoom
      )
    );
  };

  const adjustZoom = (delta: number) => {
    const nextZoom = Number(Math.max(0.8, Math.min(3, zoom + delta)).toFixed(2));
    setZoom(nextZoom);
    setOffset(clampOffset(offset.x, offset.y, nextZoom));
  };

  const handleReset = () => {
    setPreset('original');
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const renderCustomizedWebImage = (src: string): Promise<string> =>
    new Promise((resolve) => {
      if (typeof document === 'undefined') {
        resolve(src);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const outW = 1080;
        const outH = Math.round(outW / activeRatio);
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, outW, outH);

        const baseScale = Math.min(outW / img.width, outH / img.height);
        const drawW = img.width * baseScale * zoom;
        const drawH = img.height * baseScale * zoom;
        const scaleRatio = outW / frameWidth;
        const drawX = (outW - drawW) / 2 + offset.x * scaleRatio;
        const drawY = (outH - drawH) / 2 + offset.y * scaleRatio;
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    });

  const handleSave = async () => {
    if (!imageUri) return;
    const untouched =
      preset === 'original' && zoom === 1 && offset.x === 0 && offset.y === 0;
    if (untouched || Platform.OS !== 'web') {
      onConfirm(imageUri);
      return;
    }
    setProcessing(true);
    try {
      const out = await renderCustomizedWebImage(imageUri);
      onConfirm(out);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Customize Poster</Text>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
              <X size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>
            <Move size={12} color={COLORS.textSecondary} /> Drag to reposition, zoom, or keep Original size.
          </Text>

          {/* Aspect Ratio Presets */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetRow}
          >
            {ASPECT_PRESETS.map((p) => {
              const active = preset === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.presetChip, active && styles.presetChipActive]}
                  onPress={() => {
                    setPreset(p.key);
                    setOffset({ x: 0, y: 0 });
                  }}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      active && styles.presetChipTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Preview Frame */}
          <View style={styles.viewportOuter}>
            <View
              style={[
                styles.previewFrame,
                { width: frameWidth, height: frameHeight },
              ]}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={handleResponderGrant}
              onResponderMove={handleResponderMove}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={{
                    width: frameWidth,
                    height: frameHeight,
                    transform: [
                      { translateX: offset.x },
                      { translateY: offset.y },
                      { scale: zoom },
                    ],
                  }}
                  resizeMode="contain"
                />
              ) : null}
            </View>
          </View>

          {/* Zoom & Reset Controls */}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => adjustZoom(-0.2)}
              disabled={zoom <= 0.8}
            >
              <ZoomOut size={17} color={zoom <= 0.8 ? COLORS.textMuted : COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={styles.zoomBadge}>
              <Text style={styles.zoomText}>{zoom.toFixed(1)}x</Text>
            </View>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => adjustZoom(0.2)}
              disabled={zoom >= 3}
            >
              <ZoomIn size={17} color={zoom >= 3 ? COLORS.textMuted : COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlBtn} onPress={handleReset}>
              <RotateCcw size={16} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, processing && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Check size={16} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save &amp; Continue</Text>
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
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    ...SHADOWS.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  presetRow: {
    gap: 8,
    paddingBottom: 10,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  presetChipActive: {
    backgroundColor: '#FFF7ED',
    borderColor: COLORS.primary,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  viewportOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    borderRadius: RADIUS.lg,
    padding: 8,
    overflow: 'hidden',
  },
  previewFrame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,105,0,0.6)',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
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
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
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
    flex: 1.5,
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
