import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Edit3,
  MapPin,
  Phone,
  Plus,
  Shield,
  Trash2,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react-native';
import {
  addEsportsTeamMemberApi,
  createEsportsTeamApi,
  EsportsTeamDTO,
  EsportsTeamMemberDTO,
  removeEsportsTeamMemberApi,
  updateEsportsTeamMemberApi,
  uploadImageApi,
} from '../api/backendApi';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { COLORS, RADIUS } from '../theme/theme';

const TN_DISTRICTS_ONLY = TAMIL_NADU_DISTRICTS.filter((d) => d !== 'ALL');

interface CreateEsportsTeamModalProps {
  visible: boolean;
  accessToken: string | null;
  defaultPhone?: string;
  onClose: () => void;
  onCreatedPendingPayment: (team: EsportsTeamDTO) => void;
}

export const CreateEsportsTeamModal: React.FC<CreateEsportsTeamModalProps> = ({
  visible,
  accessToken,
  defaultPhone = '',
  onClose,
  onCreatedPendingPayment,
}) => {
  if (!visible) return null;
  return (
    <CreateEsportsTeamInner
      accessToken={accessToken}
      defaultPhone={defaultPhone}
      onClose={onClose}
      onCreatedPendingPayment={onCreatedPendingPayment}
    />
  );
};

const CreateEsportsTeamInner: React.FC<
  Omit<CreateEsportsTeamModalProps, 'visible'>
> = ({ accessToken, defaultPhone = '', onClose, onCreatedPendingPayment }) => {
  const [teamName, setTeamName] = useState('');
  const [teamLogo, setTeamLogo] = useState<string | null>(null);
  const [gameName, setGameName] = useState('');
  const [teamLeader, setTeamLeader] = useState('');
  const [district, setDistrict] = useState('Coimbatore');
  const [location, setLocation] = useState('');
  const [contactNumber, setContactNumber] = useState(defaultPhone);
  const [instagram, setInstagram] = useState('');
  const [youtube, setYoutube] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const pickLogo = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
        base64: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const asset = res.assets[0];
      if (accessToken) {
        setUploading(true);
        try {
          const uploaded = await uploadImageApi(
            {
              uri: asset.uri,
              base64: asset.base64,
              fileName: asset.fileName,
              mimeType: asset.mimeType,
            },
            'portfolio-profiles',
            accessToken
          );
          setTeamLogo(uploaded.url);
          return;
        } finally {
          setUploading(false);
        }
      }
      setTeamLogo(
        asset.base64
          ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          : asset.uri
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload logo.');
    }
  };

  const handleCreate = async () => {
    setErrorMsg('');
    if (!accessToken) {
      setErrorMsg('Please sign in to create a Team Profile.');
      return;
    }
    if (teamName.trim().length < 2) {
      setErrorMsg('Team Name is required.');
      return;
    }
    if (gameName.trim().length < 2) {
      setErrorMsg('Game Name is required.');
      return;
    }
    if (teamLeader.trim().length < 2) {
      setErrorMsg('Team Leader is required.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Team Description must be at least 10 characters.');
      return;
    }
    setSaving(true);
    try {
      const res = await createEsportsTeamApi(
        {
          teamName: teamName.trim(),
          teamLogo,
          gameName: gameName.trim(),
          description: description.trim(),
          teamLeader: teamLeader.trim(),
          socialLinks: {
            ...(instagram.trim() ? { instagram: instagram.trim() } : {}),
            ...(youtube.trim() ? { youtube: youtube.trim() } : {}),
          },
          location: location.trim() || district,
          district,
          contactNumber: contactNumber.trim(),
          publicationStatus: 'PENDING',
        },
        accessToken
      );
      onCreatedPendingPayment(res.team);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create team.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Create E-sports Team (Up to 5 Players)</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.priceBanner}>
              <Shield size={16} color={COLORS.primary} />
              <Text style={styles.priceBannerText}>
                Team Profile Plan covers 1 Team + up to 5 linked players (no extra ₹35 per team member).
              </Text>
            </View>

            <View style={styles.logoRow}>
              <TouchableOpacity onPress={pickLogo} style={styles.logoPicker}>
                {uploading ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : teamLogo ? (
                  <Image source={{ uri: teamLogo }} style={styles.logoImg} />
                ) : (
                  <Camera size={22} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.labelNoMargin}>Team Logo</Text>
                <Text style={styles.hint}>Tap to upload square team logo</Text>
              </View>
            </View>

            <Text style={styles.label}>Team Name *</Text>
            <TextInput style={styles.input} value={teamName} onChangeText={setTeamName} placeholder="e.g. Kovai Titans" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Game Name *</Text>
            <TextInput style={styles.input} value={gameName} onChangeText={setGameName} placeholder="e.g. BGMI, Valorant, Free Fire" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Team Leader *</Text>
            <TextInput style={styles.input} value={teamLeader} onChangeText={setTeamLeader} placeholder="Captain / IGL name" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>District (All Tamil Nadu) *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {TN_DISTRICTS_ONLY.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setDistrict(d)}
                  style={[styles.chip, district === d && styles.chipActive]}
                >
                  <Text style={[styles.chipText, district === d && styles.chipTextActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Team Location / City</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Area / City" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Contact Number *</Text>
            <TextInput style={styles.input} value={contactNumber} onChangeText={setContactNumber} keyboardType="phone-pad" placeholder="+91 98765 43210" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Social Media Links (optional)</Text>
            <TextInput style={styles.input} value={instagram} onChangeText={setInstagram} placeholder="Instagram handle / URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={youtube} onChangeText={setYoutube} placeholder="YouTube channel URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Team Description *</Text>
            <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} multiline placeholder="Describe your team, achievements & roster..." placeholderTextColor={COLORS.textMuted} />

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <TouchableOpacity onPress={handleCreate} disabled={saving || uploading} style={styles.primaryBtn}>
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Proceed to Payment &amp; Publish Team</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

interface EsportsTeamDetailModalProps {
  visible: boolean;
  team: EsportsTeamDTO | null;
  currentUserId: string;
  accessToken: string | null;
  onClose: () => void;
  onTeamUpdated: (updated: EsportsTeamDTO) => void;
}

export const EsportsTeamDetailModal: React.FC<EsportsTeamDetailModalProps> = ({
  visible,
  team,
  currentUserId,
  accessToken,
  onClose,
  onTeamUpdated,
}) => {
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<EsportsTeamMemberDTO | null>(null);
  const [targetSlot, setTargetSlot] = useState<number>(1);
  const [viewingPlayer, setViewingPlayer] = useState<EsportsTeamMemberDTO | null>(null);

  const [playerName, setPlayerName] = useState('');
  const [playerImage, setPlayerImage] = useState<string | null>(null);
  const [gamingUsername, setGamingUsername] = useState('');
  const [playerGame, setPlayerGame] = useState('');
  const [playerRole, setPlayerRole] = useState('');
  const [experience, setExperience] = useState('');
  const [achievements, setAchievements] = useState('');
  const [playerDesc, setPlayerDesc] = useState('');
  const [savingMember, setSavingMember] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!visible || !team) return null;
  const isOwner = Boolean(currentUserId && team.userId === currentUserId);
  const slots = [1, 2, 3, 4, 5];

  const openAddOrReplace = (slotIndex: number, existing?: EsportsTeamMemberDTO) => {
    setTargetSlot(slotIndex);
    setEditingMember(existing || null);
    setPlayerName(existing?.playerName || '');
    setPlayerImage(existing?.playerImage || null);
    setGamingUsername(existing?.gamingUsername || '');
    setPlayerGame(existing?.gameName || team.gameName);
    setPlayerRole(existing?.playerRole || '');
    setExperience(existing?.experience || '');
    setAchievements(existing?.achievements || '');
    setPlayerDesc(existing?.description || '');
    setErrorMsg('');
    setMemberModalOpen(true);
  };

  const pickPlayerPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
      base64: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    if (accessToken) {
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'portfolio-profiles',
        accessToken
      );
      setPlayerImage(uploaded.url);
      return;
    }
    setPlayerImage(
      asset.base64
        ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
        : asset.uri
    );
  };

  const handleSaveMember = async () => {
    if (!accessToken) return;
    if (playerName.trim().length < 2 || gamingUsername.trim().length < 2 || playerRole.trim().length < 2) {
      setErrorMsg('Player Name, Gaming Username, and Role are required.');
      return;
    }
    setSavingMember(true);
    setErrorMsg('');
    try {
      const res = editingMember
        ? await updateEsportsTeamMemberApi(
            team.id,
            editingMember.id,
            {
              playerName: playerName.trim(),
              playerImage,
              gamingUsername: gamingUsername.trim(),
              gameName: playerGame.trim() || team.gameName,
              playerRole: playerRole.trim(),
              experience: experience.trim() || null,
              achievements: achievements.trim() || null,
              description: playerDesc.trim() || null,
            },
            accessToken
          )
        : await addEsportsTeamMemberApi(
            team.id,
            {
              playerName: playerName.trim(),
              playerImage,
              gamingUsername: gamingUsername.trim(),
              gameName: playerGame.trim() || team.gameName,
              playerRole: playerRole.trim(),
              experience: experience.trim() || null,
              achievements: achievements.trim() || null,
              description: playerDesc.trim() || null,
              slotIndex: targetSlot,
            },
            accessToken
          );
      onTeamUpdated(res.team);
      setMemberModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save player.');
    } finally {
      setSavingMember(false);
    }
  };

  const handleRemoveMember = (member: EsportsTeamMemberDTO) => {
    if (!accessToken) return;
    Alert.alert('Remove Player', `Remove ${member.playerName} from ${team.teamName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const res = await removeEsportsTeamMemberApi(team.id, member.id, accessToken);
          onTeamUpdated(res.team);
        },
      },
    ]);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{team.teamName}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.teamHero}>
              {team.teamLogo ? (
                <Image source={{ uri: team.teamLogo }} style={styles.teamHeroLogo} />
              ) : (
                <View style={styles.teamLogoFallback}>
                  <Trophy size={24} color={COLORS.primary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.teamGame}>{team.gameName}</Text>
                <Text style={styles.teamMeta}>Leader: {team.teamLeader}</Text>
                <View style={styles.metaRow}>
                  <MapPin size={12} color={COLORS.primary} />
                  <Text style={styles.teamMeta}>{team.location}, {team.district}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Phone size={12} color={COLORS.primary} />
                  <Text style={styles.teamMeta}>{team.contactNumber}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.teamDesc}>{team.description}</Text>

            <View style={styles.rosterHeader}>
              <Text style={styles.rosterTitle}>
                Team Roster ({team.members.length}/5 Players)
              </Text>
            </View>

            {slots.map((slotNum) => {
              const member =
                team.members.find((m) => m.slotIndex === slotNum) ||
                team.members[slotNum - 1];
              return (
                <View key={slotNum} style={styles.slotCard}>
                  <Text style={styles.slotBadge}>Slot {slotNum}</Text>
                  {member ? (
                    <View style={styles.memberRow}>
                      {member.playerImage ? (
                        <Image source={{ uri: member.playerImage }} style={styles.memberAvatar} />
                      ) : (
                        <View style={styles.memberAvatarFallback}>
                          <Text style={styles.memberLetter}>
                            {member.playerName.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.memberName}>{member.playerName}</Text>
                        <Text style={styles.memberIgn}>
                          IGN: {member.gamingUsername} • {member.playerRole}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setViewingPlayer(member)}
                        style={styles.smallBtn}
                      >
                        <Text style={styles.smallBtnText}>View</Text>
                      </TouchableOpacity>
                      {isOwner && (
                        <>
                          <TouchableOpacity
                            onPress={() => openAddOrReplace(slotNum, member)}
                            style={styles.iconBtn}
                          >
                            <Edit3 size={14} color={COLORS.primary} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleRemoveMember(member)}
                            style={[styles.iconBtn, { backgroundColor: '#FEF2F2' }]}
                          >
                            <Trash2 size={14} color="#DC2626" />
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  ) : (
                    <View style={styles.emptySlotRow}>
                      <Text style={styles.emptySlotText}>Empty Player Slot</Text>
                      {isOwner && team.members.length < 5 ? (
                        <TouchableOpacity
                          onPress={() => openAddOrReplace(slotNum)}
                          style={styles.addPlayerBtn}
                        >
                          <UserPlus size={14} color="#FFFFFF" />
                          <Text style={styles.addPlayerBtnText}>Add Player</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Add / Edit / Replace Player Modal */}
      <Modal visible={memberModalOpen} transparent animationType="slide" onRequestClose={() => setMemberModalOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>
                {editingMember ? 'Edit / Replace Player' : `Add Player (Slot ${targetSlot}/5)`}
              </Text>
              <TouchableOpacity onPress={() => setMemberModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <TouchableOpacity onPress={pickPlayerPhoto} style={styles.logoPicker}>
                {playerImage ? (
                  <Image source={{ uri: playerImage }} style={styles.logoImg} />
                ) : (
                  <Plus size={22} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              <Text style={styles.label}>Player Name *</Text>
              <TextInput style={styles.input} value={playerName} onChangeText={setPlayerName} placeholder="Player full name" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Gaming Username (IGN) *</Text>
              <TextInput style={styles.input} value={gamingUsername} onChangeText={setGamingUsername} placeholder="In-game name" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Game Name *</Text>
              <TextInput style={styles.input} value={playerGame} onChangeText={setPlayerGame} placeholder="Game" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Player Role *</Text>
              <TextInput style={styles.input} value={playerRole} onChangeText={setPlayerRole} placeholder="e.g. IGL, Fragger, Support" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Experience</Text>
              <TextInput style={styles.input} value={experience} onChangeText={setExperience} placeholder="e.g. 2 years" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Achievements</Text>
              <TextInput style={styles.input} value={achievements} onChangeText={setAchievements} placeholder="Tournament wins / ranks" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Individual Description</Text>
              <TextInput style={[styles.input, styles.textArea]} value={playerDesc} onChangeText={setPlayerDesc} multiline placeholder="Short bio..." placeholderTextColor={COLORS.textMuted} />
              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
              <TouchableOpacity onPress={handleSaveMember} disabled={savingMember} style={styles.primaryBtn}>
                {savingMember ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Save Player</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* View Individual Player Modal */}
      <Modal visible={Boolean(viewingPlayer)} transparent animationType="fade" onRequestClose={() => setViewingPlayer(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>{viewingPlayer?.playerName}</Text>
              <TouchableOpacity onPress={() => setViewingPlayer(null)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            {viewingPlayer ? (
              <View style={{ gap: 8, paddingBottom: 16 }}>
                <Text style={styles.memberIgn}>
                  IGN: {viewingPlayer.gamingUsername} • {viewingPlayer.gameName}
                </Text>
                <Text style={styles.teamMeta}>Role: {viewingPlayer.playerRole}</Text>
                {viewingPlayer.experience ? (
                  <Text style={styles.teamMeta}>Experience: {viewingPlayer.experience}</Text>
                ) : null}
                {viewingPlayer.achievements ? (
                  <Text style={styles.teamMeta}>Achievements: {viewingPlayer.achievements}</Text>
                ) : null}
                {viewingPlayer.description ? (
                  <Text style={styles.teamDesc}>{viewingPlayer.description}</Text>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '90%',
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  priceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF7ED',
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 12,
  },
  priceBannerText: { flex: 1, fontSize: 12, color: '#9A3412', fontWeight: '600' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  logoPicker: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 6,
  },
  logoImg: { width: 60, height: 60, borderRadius: 30 },
  labelNoMargin: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  hint: { fontSize: 11.5, color: COLORS.textMuted },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textPrimary,
    backgroundColor: '#F9FAFB',
    marginBottom: 6,
  },
  textArea: { minHeight: 76, textAlignVertical: 'top' },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  errorText: { color: '#DC2626', fontSize: 12.5, fontWeight: '600', marginTop: 6 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14.5 },
  teamHero: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 10 },
  teamHeroLogo: { width: 64, height: 64, borderRadius: 14 },
  teamLogoFallback: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamGame: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  teamMeta: { fontSize: 12.5, color: COLORS.textSecondary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  teamDesc: { fontSize: 13.5, color: COLORS.textPrimary, lineHeight: 19, marginBottom: 12 },
  rosterHeader: { marginBottom: 8 },
  rosterTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  slotCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#FAFAFA',
  },
  slotBadge: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginBottom: 6 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  memberAvatar: { width: 40, height: 40, borderRadius: 20 },
  memberAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberLetter: { fontWeight: '800', color: COLORS.primary },
  memberName: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  memberIgn: { fontSize: 12, color: COLORS.textSecondary },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
  },
  smallBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  iconBtn: { padding: 7, borderRadius: RADIUS.sm, backgroundColor: COLORS.primaryLight },
  emptySlotRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  emptySlotText: { fontSize: 12.5, color: COLORS.textMuted },
  addPlayerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  addPlayerBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
