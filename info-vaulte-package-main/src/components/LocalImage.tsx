import React from 'react';
import { Image, ImageProps, ImageStyle, StyleProp, View } from 'react-native';
import { useResolvedImage } from '../services/imageStorageService';

interface LocalImageProps extends Omit<ImageProps, 'source'> {
  uri?: string | null;
  fallback?: React.ReactNode;
  style?: StyleProp<ImageStyle>;
}

/**
 * Displays an image from a standard URI or an IndexedDB `idb://` reference.
 */
export const LocalImage: React.FC<LocalImageProps> = ({
  uri,
  fallback = null,
  style,
  ...rest
}) => {
  const resolved = useResolvedImage(uri);
  if (!resolved) {
    return fallback ? <View style={style}>{fallback}</View> : null;
  }
  return <Image source={{ uri: resolved }} style={style} {...rest} />;
};
