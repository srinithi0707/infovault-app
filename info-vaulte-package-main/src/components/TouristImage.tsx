import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  ImageStyle,
  Platform,
  StyleProp,
  StyleSheet,
  View,
} from 'react-native';
import { Palmtree } from 'lucide-react-native';
import { COLORS } from '../theme/theme';

const prefetchedUrls = new Set<string>();

export function prefetchTouristImages(urls: string[]): void {
  for (const url of urls) {
    if (!url || prefetchedUrls.has(url)) continue;
    prefetchedUrls.add(url);
    Image.prefetch(url).catch(() => {
      prefetchedUrls.delete(url);
    });
  }
}

interface TouristImageProps {
  uri: string;
  fallbackUri?: string;
  localSource?: ImageSourcePropType;
  fallbackLocalSource?: ImageSourcePropType;
  style: StyleProp<ImageStyle>;
}

const TouristImageInner: React.FC<TouristImageProps> = ({
  uri,
  fallbackUri,
  localSource,
  fallbackLocalSource,
  style,
}) => {
  const [currentUri, setCurrentUri] = useState(uri);
  const [useFallbackLocal, setUseFallbackLocal] = useState(false);
  const [loading, setLoading] = useState(!localSource && !prefetchedUrls.has(uri));
  const [failed, setFailed] = useState(false);

  const handleLoad = () => {
    if (!localSource && !useFallbackLocal && currentUri) {
      prefetchedUrls.add(currentUri);
    }
    setLoading(false);
  };

  const handleError = () => {
    if (fallbackUri && currentUri !== fallbackUri) {
      setCurrentUri(fallbackUri);
      return;
    }
    if (fallbackLocalSource && !useFallbackLocal) {
      setUseFallbackLocal(true);
      setLoading(false);
      return;
    }
    setLoading(false);
    setFailed(true);
  };

  if (localSource || useFallbackLocal) {
    const src = localSource || fallbackLocalSource!;
    return (
      <View style={[style, styles.wrap]}>
        <Image
          source={src}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      </View>
    );
  }

  if (failed || !currentUri) {
    return (
      <View style={[style, styles.fallbackBox]}>
        <Palmtree size={30} color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={[style, styles.wrap]}>
      <Image
        source={
          Platform.OS === 'web'
            ? { uri: currentUri }
            : { uri: currentUri, cache: 'force-cache' }
        }
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        onLoad={handleLoad}
        onError={handleError}
      />
      {loading ? (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      ) : null}
    </View>
  );
};

export const TouristImage: React.FC<TouristImageProps> = (props) => (
  <TouristImageInner key={props.uri} {...props} />
);

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  fallbackBox: {
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
