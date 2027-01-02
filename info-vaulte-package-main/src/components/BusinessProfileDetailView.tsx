import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Edit3,
  Film,
  Heart,
  ImagePlus,
  MessageSquare,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  addPostComment,
  BusinessPostDTO,
  createBusinessPost,
  deleteBusinessPost,
  fetchFullBusinessProfile,
  FullBusinessDTO,
  togglePostLike,
  updateBusinessAbout,
  updateBusinessPost,
} from '../api/businessDetailApi';
import {
  updateBusinessProfileByIdApi,
  uploadImageApi,
} from '../api/backendApi';
import { SocialPlatform } from './BrandSocialIcons';
import { useAuth } from '../context/AuthContext';
import { ProfileCatalogSection } from './ProfileCatalogSection';
import { UniversalProfileDetailLayout } from './UniversalProfileDetailLayout';
import { isTaxiOrTransportCategory } from './ProductsEditorSection';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

export interface BusinessFallbackData {
  id: string;
  name: string;
  category?: string;
  brandName?: string;
  description: string;
  imageUrl: string;
  coverImages?: string[];
  location: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  isPremium?: boolean;
  socialLinks?: { platform: SocialPlatform; url: string; isVisible?: boolean }[];
}

interface BusinessProfileDetailViewProps {
  businessId: string;
  fallback?: BusinessFallbackData;
  onBack: () => void;
  onOpenProject: (projectId: string) => void;
  onEditShop?: (shopId: string) => void;
  onRequireAuth?: () => void;
}

function cleanLocationName(raw: string): string {
  return (
    raw
      .replace(/,\s*(TN|Tamil\s*Nadu)\b/gi, '')
      .replace(/\b(TN|Tamil\s*Nadu)\b/gi, '')
      .replace(/,\s*$/, '')
      .trim() || 'Udumalpet'
  );
}

const ALLOWED_SOCIALS: SocialPlatform[] = [
  'instagram',
  'facebook',
  'youtube',
  'whatsapp',
  'telegram',
  'x',
  'linkedin',
  'snapchat',
  'pinterest',
  'threads',
  'website',
];

export const BusinessProfileDetailView: React.FC<
  BusinessProfileDetailViewProps
> = ({
  businessId,
  fallback,
  onBack,
  onOpenProject,
  onEditShop,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { user, customerToken } = useAuth();

  const [loading, setLoading] = useState(!fallback);
  const [error, setError] = useState<string | null>(null);
  const [business, setBusiness] = useState<FullBusinessDTO | null>(null);
  const [posts, setPosts] = useState<BusinessPostDTO[]>([]);

  // Lightbox & Comments state
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');

  // Owner Management Modals
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [coverDraft, setCoverDraft] = useState('');
  const [brandDraft, setBrandDraft] = useState('');
  const [introDraft, setIntroDraft] = useState('');
  const [storyDraft, setStoryDraft] = useState('');
  const [servicesDraft, setServicesDraft] = useState('');
  const [specialtiesDraft, setSpecialtiesDraft] = useState('');
  const [expDraft, setExpDraft] = useState('');
  const [achDraft, setAchDraft] = useState('');

  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postTitleDraft, setPostTitleDraft] = useState('');
  const [postDateDraft, setPostDateDraft] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [postTypeDraft, setPostTypeDraft] = useState('Business Update');
  const [postCaptionDraft, setPostCaptionDraft] = useState('');
  const [postMediaUrlDraft, setPostMediaUrlDraft] = useState('');
  const [postMediaTypeDraft, setPostMediaTypeDraft] = useState<
    'image' | 'video'
  >('image');
  const [busy, setBusy] = useState(false);

  const activeToken = customerToken || null;

  const loadData = useCallback(async () => {
    try {
      const res = await fetchFullBusinessProfile(businessId, activeToken);
      setBusiness(res.business);
      setPosts(res.posts || []);
      setError(null);
    } catch (err) {
      if (!fallback) {
        setError(
          err instanceof Error ? err.message : 'Unable to load business profile.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [businessId, activeToken, fallback]);

  useEffect(() => {
    let active = true;
    fetchFullBusinessProfile(businessId, activeToken)
      .then((res) => {
        if (!active) return;
        setBusiness(res.business);
        setPosts(res.posts || []);
        setError(null);
      })
      .catch((err) => {
        if (active && !fallback) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load business profile.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [businessId, activeToken, fallback]);

  const isOwnerOrAdmin = Boolean(
    business && user?.id && business.ownerId === user.id
  );

  // Resolve display fields (DB business preferred, fallback if static listing)
  const displayName = business?.shopName || fallback?.name || 'Business';
  const displayCategory =
    business?.shopCategory || fallback?.category || 'Local Business';
  const displayBrand = business?.brandName || fallback?.brandName || '';
  const displayDesc = business?.description || fallback?.description || '';
  const displayLogo = business?.logoUrl || fallback?.imageUrl || '';
  const displayLocation = cleanLocationName(
    business?.area || business?.city || business?.district || fallback?.location || ''
  );
  const displayPhone = business?.phoneNumber || fallback?.phone || '';
  const displayWhatsapp =
    business?.whatsappNumber || fallback?.whatsapp || displayPhone;
  const displayMapQuery =
    business?.mapUrl ||
    [
      business?.address || fallback?.address,
      displayLocation,
    ]
      .filter(Boolean)
      .join(', ');

  const coverImages: string[] =
    business?.coverImages && business.coverImages.length > 0
      ? business.coverImages
      : fallback?.coverImages && fallback.coverImages.length > 0
        ? fallback.coverImages
        : displayLogo
          ? [displayLogo]
          : [];

  const socialLinks = (
    business?.socialLinks ||
    fallback?.socialLinks ||
    []
  )
    .map((s) => ({
      ...s,
      platform: (String(s.platform).toLowerCase() === 'twitter'
        ? 'x'
        : String(s.platform).toLowerCase()) as SocialPlatform,
    }))
    .filter(
      (s) =>
        ALLOWED_SOCIALS.includes(s.platform) &&
        s.isVisible !== false &&
        Boolean(s.url?.trim())
    );

  const [editingMediaKind, setEditingMediaKind] = useState<'cover' | 'avatar' | null>(null);

  const handleQuickMediaUpdate = async (kind: 'cover' | 'avatar') => {
    if (!activeToken || !business) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Please allow photo library access to upload images.');
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: kind === 'cover' ? [16, 9] : [1, 1],
        quality: 0.85,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      setEditingMediaKind(kind);
      const asset = picked.assets[0];
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'business-profiles',
        activeToken
      );
      if (kind === 'cover') {
        const nextCovers = [
          uploaded.url,
          ...coverImages.filter((u) => u !== uploaded.url),
        ];
        await updateBusinessAbout(business.id, { coverImages: nextCovers }, activeToken);
      } else {
        await updateBusinessProfileByIdApi(
          business.id,
          { profileImage: uploaded.url },
          activeToken
        );
      }
      await loadData();
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update image.'
      );
    } finally {
      setEditingMediaKind(null);
    }
  };

  const openAboutEditor = () => {
    setCoverDraft(coverImages.join(', '));
    setBrandDraft(business?.brandName || '');
    setIntroDraft(business?.aboutIntro || '');
    setStoryDraft(business?.brandStory || '');
    setServicesDraft(business?.servicesSummary || '');
    setSpecialtiesDraft(business?.specialties || '');
    setExpDraft(business?.experience || '');
    setAchDraft(business?.achievements || '');
    setAboutModalOpen(true);
  };

  const handleSaveAbout = async () => {
    if (!activeToken || !business) return;
    setBusy(true);
    try {
      const covers = coverDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await updateBusinessAbout(
        business.id,
        {
          coverImages: covers,
          brandName: brandDraft.trim() || null,
          aboutIntro: introDraft.trim() || null,
          brandStory: storyDraft.trim() || null,
          servicesSummary: servicesDraft.trim() || null,
          specialties: specialtiesDraft.trim() || null,
          experience: expDraft.trim() || null,
          achievements: achDraft.trim() || null,
        },
        activeToken
      );
      setAboutModalOpen(false);
      await loadData();
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save details.'
      );
    } finally {
      setBusy(false);
    }
  };

  const openNewPostModal = () => {
    setEditingPostId(null);
    setPostTypeDraft('Business Update');
    setPostTitleDraft('');
    setPostCaptionDraft('');
    setPostMediaUrlDraft('');
    setPostMediaTypeDraft('image');
    setPostDateDraft(new Date().toISOString().slice(0, 10));
    setPostModalOpen(true);
  };

  const openEditPostModal = (post: BusinessPostDTO) => {
    setEditingPostId(post.id);
    setPostTypeDraft(post.postType || 'Business Update');
    setPostTitleDraft(post.title || '');
    setPostCaptionDraft(post.caption);
    setPostMediaUrlDraft(post.mediaUrl || '');
    setPostMediaTypeDraft(post.mediaType || 'image');
    setPostDateDraft(post.postDate || post.createdAt.slice(0, 10));
    setPostModalOpen(true);
  };

  const handlePickPostImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.65,
        base64: true,
      });
      if (!res.canceled && res.assets[0]) {
        const asset = res.assets[0];
        setPostMediaTypeDraft('image');
        setPostMediaUrlDraft(
          asset.base64
            ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
            : asset.uri
        );
      }
    } catch {
      Alert.alert('Error', 'Unable to open image picker.');
    }
  };

  const handleSavePost = async () => {
    if (!activeToken || !business) return;
    if (!postCaptionDraft.trim()) {
      Alert.alert('Required', 'Please enter post caption.');
      return;
    }
    setBusy(true);
    try {
      if (editingPostId) {
        await updateBusinessPost(
          business.id,
          editingPostId,
          {
            postType: postTypeDraft,
            title: postTitleDraft.trim() || null,
            caption: postCaptionDraft.trim(),
            mediaUrl: postMediaUrlDraft.trim() || null,
            mediaType: postMediaUrlDraft.trim() ? postMediaTypeDraft : null,
            postDate: postDateDraft.trim() || new Date().toISOString().slice(0, 10),
            publicationStatus: 'PUBLISHED',
          },
          activeToken
        );
      } else {
        await createBusinessPost(
          business.id,
          {
            postType: postTypeDraft,
            title: postTitleDraft.trim() || null,
            caption: postCaptionDraft.trim(),
            mediaUrl: postMediaUrlDraft.trim() || null,
            mediaType: postMediaUrlDraft.trim() ? postMediaTypeDraft : null,
            postDate: postDateDraft.trim() || new Date().toISOString().slice(0, 10),
            publicationStatus: 'PUBLISHED',
          },
          activeToken
        );
      }
      setEditingPostId(null);
      setPostTitleDraft('');
      setPostCaptionDraft('');
      setPostMediaUrlDraft('');
      setPostModalOpen(false);
      await loadData();
    } catch (err) {
      Alert.alert(
        'Post Failed',
        err instanceof Error ? err.message : 'Unable to save post.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = (postId: string) => {
    if (!activeToken || !business) return;
    Alert.alert('Delete Post', 'Remove this post permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBusinessPost(business.id, postId, activeToken);
          await loadData();
        },
      },
    ]);
  };

  const handleToggleLike = async (postId: string) => {
    if (!activeToken) {
      if (onRequireAuth) onRequireAuth();
      else Alert.alert('Sign In', 'Please sign in to like posts.');
      return;
    }
    try {
      const res = await togglePostLike(businessId, postId, activeToken);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: res.liked, likesCount: res.likesCount }
            : p
        )
      );
    } catch {
      // Ignore transient error
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!activeToken) {
      if (onRequireAuth) onRequireAuth();
      else Alert.alert('Sign In', 'Please sign in to comment.');
      return;
    }
    if (!commentDraft.trim()) return;
    try {
      const newCmt = await addPostComment(
        businessId,
        postId,
        commentDraft.trim(),
        activeToken
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: [...(p.comments || []), newCmt] }
            : p
        )
      );
      setCommentDraft('');
    } catch {
      // Ignore transient error
    }
  };

  if (loading && !fallback) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.topIconBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Business Profile</Text>
          <View style={styles.topSpacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (error && !fallback && !business) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.topIconBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Business Profile</Text>
          <View style={styles.topSpacer} />
        </View>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const aboutFields = [
    { label: 'Introduction', value: business?.aboutIntro },
    { label: 'Brand Story', value: business?.brandStory },
    { label: 'Services', value: business?.servicesSummary },
    { label: 'Specialties', value: business?.specialties },
    { label: 'Experience', value: business?.experience },
    { label: 'Achievements', value: business?.achievements },
  ].filter((f) => Boolean(f.value?.trim()));

  return (
    <View style={styles.root}>
      <UniversalProfileDetailLayout
        targetId={businessId}
        profileType="business"
        name={displayName}
        categoryLabel={
          displayBrand ? `${displayCategory} • ${displayBrand}` : displayCategory
        }
        bannerImages={coverImages}
        avatarUrl={displayLogo}
        onEditCover={
          isOwnerOrAdmin && business
            ? () => handleQuickMediaUpdate('cover')
            : undefined
        }
        onEditAvatar={
          isOwnerOrAdmin && business
            ? () => handleQuickMediaUpdate('avatar')
            : undefined
        }
        editingCover={editingMediaKind === 'cover'}
        editingAvatar={editingMediaKind === 'avatar'}
        about={displayDesc}
        phone={displayPhone}
        whatsapp={displayWhatsapp}
        address={business?.address || fallback?.address}
        locationText={displayLocation}
        mapQuery={displayMapQuery || displayLocation}
        socialLinks={socialLinks.map((s) => ({
          platform: s.platform,
          url: s.url,
        }))}
        headerRight={
          isOwnerOrAdmin && business ? (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'rgba(255,255,255,0.92)',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 999,
              }}
              onPress={() =>
                onEditShop ? onEditShop(business.id) : openAboutEditor()
              }
            >
              <Edit3 size={14} color={COLORS.primary} />
              <Text
                style={{
                  fontSize: 12.5,
                  fontWeight: '800',
                  color: COLORS.primary,
                }}
              >
                Edit
              </Text>
            </TouchableOpacity>
          ) : null
        }
        onBack={onBack}
      >
        {String(business?.shopCategory || fallback?.category || '')
          .toLowerCase()
          .includes('shop') ? (
          <ProfileCatalogSection
            mode="products"
            profileId={businessId}
            isOwner={isOwnerOrAdmin}
            accessToken={activeToken}
            whatsappNumber={
              business?.whatsappNumber ||
              business?.socialLinks?.find((s) => s.platform === 'whatsapp')?.url ||
              fallback?.whatsapp ||
              null
            }
            businessName={displayName}
          />
        ) : String(business?.shopCategory || fallback?.category || '')
            .toLowerCase()
            .includes('service') &&
          !isTaxiOrTransportCategory(
            business?.shopCategory,
            fallback?.category
          ) ? (
          <ProfileCatalogSection
            mode="services"
            profileId={businessId}
            isOwner={isOwnerOrAdmin}
            accessToken={activeToken}
            whatsappNumber={
              business?.whatsappNumber ||
              business?.socialLinks?.find((s) => s.platform === 'whatsapp')?.url ||
              fallback?.whatsapp ||
              null
            }
            businessName={displayName}
          />
        ) : null}

        {/* 6. ABOUT BUSINESS */}
        {(aboutFields.length > 0 || isOwnerOrAdmin) && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>About Business</Text>
              {isOwnerOrAdmin && business ? (
                <TouchableOpacity
                  style={styles.miniActionBtn}
                  onPress={openAboutEditor}
                >
                  <Edit3 size={13} color={COLORS.primary} />
                  <Text style={styles.miniActionText}>Edit About</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {aboutFields.length === 0 ? (
              <Text style={styles.emptyText}>
                Add your brand story, services, specialties, and achievements.
              </Text>
            ) : (
              aboutFields.map((f) => (
                <View key={f.label} style={styles.aboutItem}>
                  <Text style={styles.aboutLabel}>{f.label}</Text>
                  <Text style={styles.aboutValue}>{f.value}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* 7. BUSINESS POSTS (Hidden publicly when empty; max 5 posts for owner) */}
        {(posts.length > 0 || (isOwnerOrAdmin && business)) ? (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Business Posts {isOwnerOrAdmin ? `(${posts.length}/5)` : ''}
              </Text>
              {isOwnerOrAdmin && business ? (
                <TouchableOpacity
                  style={[
                    styles.miniPrimaryBtn,
                    posts.length >= 5 && { opacity: 0.45 },
                  ]}
                  disabled={posts.length >= 5}
                  onPress={openNewPostModal}
                >
                  <Plus size={14} color="#FFFFFF" />
                  <Text style={styles.miniPrimaryText}>Add Post</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {isOwnerOrAdmin && posts.length >= 5 ? (
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#DC2626' }}>
                You have reached your 5 post limit. Delete an existing post to add another.
              </Text>
            ) : null}

            {posts.slice(0, 5).map((post) => (
              <View key={post.id} style={styles.postCard}>
                <View style={styles.postHeader}>
                  {displayLogo ? (
                    <Image
                      source={{ uri: displayLogo }}
                      style={styles.postAvatar}
                    />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.postAuthor}>
                      {post.title ? post.title : displayName}
                    </Text>
                    <Text style={styles.postMeta}>
                      {post.postDate || post.createdAt.slice(0, 10)}
                    </Text>
                  </View>
                  {isOwnerOrAdmin ? (
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <TouchableOpacity onPress={() => openEditPostModal(post)}>
                        <Edit3 size={15} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeletePost(post.id)}>
                        <Trash2 size={15} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.postCaption}>{post.caption}</Text>

                {post.mediaUrl ? (
                  post.mediaType === 'video' ? (
                    <TouchableOpacity
                      style={styles.postVideoBox}
                      onPress={() =>
                        Linking.openURL(post.mediaUrl!).catch(() => {})
                      }
                    >
                      <Film size={28} color="#FFFFFF" />
                      <Text style={styles.postVideoText}>Play Video</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setLightboxUrl(post.mediaUrl)}
                    >
                      <Image
                        source={{ uri: post.mediaUrl }}
                        style={[styles.postMediaImg, { aspectRatio: 16 / 9, height: undefined }]}
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  )
                ) : null}

                <View style={styles.postActions}>
                  <TouchableOpacity
                    style={styles.postActionItem}
                    onPress={() => handleToggleLike(post.id)}
                  >
                    <Heart
                      size={17}
                      color={post.likedByMe ? '#EF4444' : COLORS.textSecondary}
                      fill={post.likedByMe ? '#EF4444' : 'none'}
                    />
                    <Text style={styles.postActionText}>
                      {post.likesCount} Likes
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.postActionItem}
                    onPress={() =>
                      setCommentPostId((cur) =>
                        cur === post.id ? null : post.id
                      )
                    }
                  >
                    <MessageSquare size={16} color={COLORS.textSecondary} />
                    <Text style={styles.postActionText}>
                      {post.comments?.length || 0} Comments
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.postActionItem}
                    onPress={() =>
                      Share.share({
                        message: `${displayName}: ${post.caption}`,
                      }).catch(() => {})
                    }
                  >
                    <Share2 size={16} color={COLORS.textSecondary} />
                    <Text style={styles.postActionText}>Share</Text>
                  </TouchableOpacity>
                </View>

                {commentPostId === post.id ? (
                  <View style={styles.commentsBox}>
                    {(post.comments || []).map((c) => (
                      <View key={c.id} style={styles.commentItem}>
                        <Text style={styles.commentAuthor}>{c.userName}</Text>
                        <Text style={styles.commentBody}>{c.commentText}</Text>
                      </View>
                    ))}
                    <View style={styles.commentInputRow}>
                      <TextInput
                        style={styles.commentInput}
                        value={commentDraft}
                        onChangeText={setCommentDraft}
                        placeholder="Write a comment..."
                        placeholderTextColor={COLORS.textMuted}
                      />
                      <TouchableOpacity
                        style={styles.sendCommentBtn}
                        onPress={() => handleAddComment(post.id)}
                      >
                        <Send size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

      </UniversalProfileDetailLayout>

      {/* Lightbox Modal */}
      <Modal
        visible={Boolean(lightboxUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxUrl(null)}
      >
        <View style={styles.lightboxBackdrop}>
          <TouchableOpacity
            style={styles.lightboxClose}
            onPress={() => setLightboxUrl(null)}
          >
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {lightboxUrl ? (
            <Image
              source={{ uri: lightboxUrl }}
              style={styles.lightboxImg}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>

      {/* Owner Edit About & Cover Modal */}
      <Modal
        visible={aboutModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAboutModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.sectionTitle}>Edit Cover & About</Text>
              <TouchableOpacity onPress={() => setAboutModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>
              Cover Image URLs (comma-separated)
            </Text>
            <TextInput
              style={styles.input}
              value={coverDraft}
              onChangeText={setCoverDraft}
              autoCapitalize="none"
            />
            <Text style={styles.inputLabel}>Brand Name</Text>
            <TextInput
              style={styles.input}
              value={brandDraft}
              onChangeText={setBrandDraft}
            />
            <Text style={styles.inputLabel}>Business Introduction</Text>
            <TextInput
              style={styles.input}
              value={introDraft}
              onChangeText={setIntroDraft}
              multiline
            />
            <Text style={styles.inputLabel}>Brand Story</Text>
            <TextInput
              style={styles.input}
              value={storyDraft}
              onChangeText={setStoryDraft}
              multiline
            />
            <Text style={styles.inputLabel}>Services</Text>
            <TextInput
              style={styles.input}
              value={servicesDraft}
              onChangeText={setServicesDraft}
            />
            <Text style={styles.inputLabel}>Specialties</Text>
            <TextInput
              style={styles.input}
              value={specialtiesDraft}
              onChangeText={setSpecialtiesDraft}
            />
            <Text style={styles.inputLabel}>Experience</Text>
            <TextInput
              style={styles.input}
              value={expDraft}
              onChangeText={setExpDraft}
            />
            <Text style={styles.inputLabel}>Achievements</Text>
            <TextInput
              style={styles.input}
              value={achDraft}
              onChangeText={setAchDraft}
            />
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSaveAbout}
              disabled={busy}
            >
              <Text style={styles.saveBtnText}>
                {busy ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Owner Create / Edit Post Modal */}
      <Modal
        visible={postModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPostModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.sectionTitle}>
                {editingPostId ? 'Edit Business Post' : 'Create Business Post'}
              </Text>
              <TouchableOpacity onPress={() => setPostModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              value={postTitleDraft}
              onChangeText={setPostTitleDraft}
              placeholder="Optional Post Title"
            />
            <TextInput
              style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
              value={postCaptionDraft}
              onChangeText={setPostCaptionDraft}
              placeholder="Write your post caption / description..."
              multiline
            />
            <TextInput
              style={styles.input}
              value={postDateDraft}
              onChangeText={setPostDateDraft}
              placeholder="Post Date (YYYY-MM-DD)"
            />
            <TouchableOpacity
              style={styles.miniActionBtn}
              onPress={handlePickPostImage}
            >
              <ImagePlus size={16} color={COLORS.primary} />
              <Text style={styles.miniActionText}>Upload Post Image</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={postMediaUrlDraft.startsWith('data:') ? '' : postMediaUrlDraft}
              onChangeText={setPostMediaUrlDraft}
              placeholder="Or paste Post Image URL"
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSavePost}
              disabled={busy}
            >
              <Text style={styles.saveBtnText}>
                {busy ? 'Publishing...' : editingPostId ? 'Update Post' : 'Publish Post'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topIconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  topSpacer: { width: 38 },
  ownerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  ownerEditText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  errorText: { fontSize: 14, color: '#B91C1C' },
  retryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
  scrollBody: { padding: SPACING.lg, gap: SPACING.md },
  coverSection: { position: 'relative', borderRadius: 20, overflow: 'hidden' },
  coverImage: {
    height: 210,
    borderRadius: 20,
    backgroundColor: COLORS.borderLight,
  },
  coverFallback: {
    width: '100%',
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB' },
  dotActive: { width: 16, backgroundColor: COLORS.primary },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: SPACING.lg,
    gap: 10,
    ...SHADOWS.card,
  },
  identityRow: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
  },
  logoFallback: { alignItems: 'center', justifyContent: 'center' },
  identityInfo: { flex: 1, gap: 4 },
  premiumPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  premiumText: { fontSize: 11, fontWeight: '700', color: '#111827' },
  businessName: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  categoryBrand: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.primary,
  },
  locInline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  locText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textPrimary },
  description: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  socialRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
  socialCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsSection: { gap: 10 },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 16,
    paddingVertical: 14,
    ...SHADOWS.subtle,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    ...SHADOWS.subtle,
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 16,
    paddingVertical: 13,
  },
  actionBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  directionsText: { fontSize: 14.5, fontWeight: '800', color: COLORS.primary },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  miniActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  miniActionText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  miniPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
  },
  miniPrimaryText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  emptyText: { fontSize: 13, color: COLORS.textMuted },
  aboutItem: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 3,
  },
  aboutLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  aboutValue: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
  postCard: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 12,
    gap: 8,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  postAvatar: { width: 36, height: 36, borderRadius: 18 },
  postAuthor: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  postMeta: { fontSize: 11, color: COLORS.textMuted },
  postCaption: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
  postMediaImg: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    backgroundColor: COLORS.background,
  },
  postVideoBox: {
    height: 150,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  postVideoText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingTop: 4,
  },
  postActionItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  postActionText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  commentsBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  commentItem: { gap: 2 },
  commentAuthor: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  commentBody: { fontSize: 12.5, color: COLORS.textSecondary },
  commentInputRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  commentInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
  },
  sendCommentBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  projectsList: { gap: 12 },
  projectCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
  projectCover: { width: '100%', height: 145 },
  projectBody: { padding: 12, gap: 6 },
  projectBadgeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  projectCat: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  projectStatus: { fontSize: 11, fontWeight: '700', color: '#166534' },
  projectTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  projectDesc: { fontSize: 12.5, color: COLORS.textSecondary },
  projectDateRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  projectDate: { fontSize: 11.5, color: COLORS.textMuted },
  projectFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  viewProjectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  viewProjectText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  galleryTile: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.background,
  },
  galleryImg: { width: '100%', height: '100%' },
  videoTile: {
    flex: 1,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  videoBadge: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  removeMediaBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(220,38,38,0.88)',
    padding: 5,
    borderRadius: 99,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxClose: { position: 'absolute', top: 44, right: 20, padding: 8 },
  lightboxImg: { width: '94%', height: '75%' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: SPACING.lg,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
    color: COLORS.textPrimary,
  },
  typeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeChipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textSecondary },
  typeChipTextActive: { color: '#FFFFFF' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
