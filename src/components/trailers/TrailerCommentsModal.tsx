import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/tokens';

export interface CommentEntry {
  id: string;
  user: string;
  initials: string;
  avatarColor: string;
  text: string;
  time: string;
  likes: number;
}

export interface TrailerCommentsTarget {
  id: string;
  title: string;
  comments: string;
}

const DEFAULT_COMMENTS: CommentEntry[] = [
  {
    id: 'c1',
    user: 'Jasur B.',
    initials: 'JB',
    avatarColor: '#0B4F71',
    text: 'Dahshatli film bo‘libdi, dublyajga gap yo‘q! 10/10',
    time: '5d avval',
    likes: 24,
  },
  {
    id: 'c2',
    user: 'Madina K.',
    initials: 'MK',
    avatarColor: '#85CED1',
    text: 'Kinozalda ko‘rgan edim, yana qayta ko‘rishga tayyorman!',
    time: '12d avval',
    likes: 18,
  },
  {
    id: 'c3',
    user: 'Sardor A.',
    initials: 'SA',
    avatarColor: '#F59E0B',
    text: 'O‘zbek tilida professional dublyaj qilingani juda ajoyib!',
    time: '20d avval',
    likes: 15,
  },
  {
    id: 'c4',
    user: 'Ulug‘bek M.',
    initials: 'UM',
    avatarColor: '#8B5CF6',
    text: 'Ridli Skott yana bir haqiqiy epik durdona yaratibdi.',
    time: '1s avval',
    likes: 9,
  },
];

interface TrailerCommentsModalProps {
  trailer: TrailerCommentsTarget | null;
  authorName: string;
  bottomInset: number;
  onClose: () => void;
}

/**
 * Isolated Solid Obsidian Dark Comments Bottom Sheet (#0D131C).
 * Owns its own input, custom comment list, and like states so typing
 * never triggers re-renders on TrailersScreen or active VideoView layers.
 */
export const TrailerCommentsModal = React.memo(function TrailerCommentsModal({
  trailer,
  authorName,
  bottomInset,
  onClose,
}: TrailerCommentsModalProps) {
  const [newCommentText, setNewCommentText] = useState('');
  const [customComments, setCustomComments] = useState<Record<string, CommentEntry[]>>({});
  const [commentLikes, setCommentLikes] = useState<Record<string, boolean>>({});

  const handleAddComment = useCallback(() => {
    if (!newCommentText.trim() || !trailer) return;
    const trailerId = trailer.id;
    const safeAuthor = authorName || 'Siz';
    const commentObj: CommentEntry = {
      id: `c-user-${Date.now()}`,
      user: safeAuthor,
      initials: safeAuthor.slice(0, 2).toUpperCase(),
      avatarColor: '#85CED1',
      text: newCommentText.trim(),
      time: 'Hozirgina',
      likes: 0,
    };
    setCustomComments(prev => ({
      ...prev,
      [trailerId]: [commentObj, ...(prev[trailerId] || [])],
    }));
    setNewCommentText('');
  }, [newCommentText, trailer, authorName]);

  const toggleCommentLike = useCallback((commentId: string) => {
    setCommentLikes(prev => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  }, []);

  const commentsList = trailer
    ? [...(customComments[trailer.id] || []), ...DEFAULT_COMMENTS]
    : DEFAULT_COMMENTS;

  return (
    <Modal
      visible={!!trailer}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalKeyboardAvoid}
        >
          <View
            style={[
              styles.solidObsidianSheet,
              { paddingBottom: Math.max(bottomInset, 12) },
            ]}
          >
            {/* Top Drag Handle */}
            <View style={styles.sheetHandle} />

            {/* Header: "Fikrlar" + cyan count badge + close button */}
            <View style={styles.sheetHeaderRow}>
              <View style={styles.sheetTitleGroup}>
                <Text style={styles.sheetTitle}>Fikrlar</Text>
                <View style={styles.sheetCountBadge}>
                  <Text style={styles.sheetCountText}>
                    {trailer?.comments || '1.4k'}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.sheetCloseBtn,
                  pressed && styles.pressedScale,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Yopish"
              >
                <Ionicons name="close" size={18} color="#ffffff" />
              </Pressable>
            </View>

            {/* Comments Scrollable List */}
            <ScrollView
              style={styles.commentsScrollView}
              contentContainerStyle={styles.commentsScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {commentsList.map((c, idx) => {
                const isCommentLiked = commentLikes[c.id] || false;
                return (
                  <View key={c.id || `c-${idx}`} style={styles.commentCard}>
                    <View
                      style={[
                        styles.commentAvatar,
                        { backgroundColor: c.avatarColor || '#0B4F71' },
                      ]}
                    >
                      <Text style={styles.commentAvatarText}>{c.initials}</Text>
                    </View>

                    <View style={styles.commentContentCol}>
                      <View style={styles.commentUserRow}>
                        <Text style={styles.commentUserName}>{c.user}</Text>
                        <Text style={styles.commentTimestamp}>{c.time}</Text>
                      </View>
                      <Text style={styles.commentMessage}>{c.text}</Text>
                    </View>

                    <Pressable
                      onPress={() => toggleCommentLike(c.id)}
                      style={styles.commentLikeBtn}
                      accessibilityRole="button"
                      accessibilityLabel="Izohni yoqtirish"
                    >
                      <Ionicons
                        name={isCommentLiked ? 'heart' : 'heart-outline'}
                        size={15}
                        color={isCommentLiked ? '#EF4444' : '#E6DCCB'}
                      />
                      <Text
                        style={[
                          styles.commentLikeCount,
                          isCommentLiked && styles.commentLikeCountActive,
                        ]}
                      >
                        {c.likes + (isCommentLiked ? 1 : 0)}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>

            {/* Working Bottom Comment Input Bar (Solid #131922) */}
            <View style={styles.bottomInputBar}>
              <TextInput
                value={newCommentText}
                onChangeText={setNewCommentText}
                placeholder="Fikr bildiring..."
                placeholderTextColor="rgba(230, 220, 203, 0.65)"
                style={styles.bottomTextInput}
                returnKeyType="send"
                onSubmitEditing={handleAddComment}
              />
              <Pressable
                onPress={handleAddComment}
                style={({ pressed }) => [
                  styles.sendCommentBtn,
                  !newCommentText.trim() && styles.sendBtnDisabled,
                  pressed && styles.pressedScale,
                ]}
                disabled={!newCommentText.trim()}
                accessibilityRole="button"
                accessibilityLabel="Fikr yuborish"
              >
                <Ionicons name="arrow-up" size={18} color="#240B11" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.70)',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalKeyboardAvoid: {
    width: '100%',
  },
  solidObsidianSheet: {
    width: '100%',
    maxHeight: 520,
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(133, 206, 209, 0.35)',
    overflow: 'hidden',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(230, 220, 203, 0.35)',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(230, 220, 203, 0.16)',
  },
  sheetTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  sheetCountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
  },
  sheetCountText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.cyan,
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedScale: {
    transform: [{ scale: 0.92 }],
  },
  commentsScrollView: {
    maxHeight: 330,
  },
  commentsScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  commentCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#541622',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.14)',
    marginBottom: 10,
    gap: 10,
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#240B11',
  },
  commentContentCol: {
    flex: 1,
    gap: 3,
  },
  commentUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentUserName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  commentTimestamp: {
    fontSize: 11,
    color: '#E6DCCB',
  },
  commentMessage: {
    fontSize: 12.5,
    color: '#F6EFE4',
    lineHeight: 17,
  },
  commentLikeBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 2,
    paddingLeft: 4,
  },
  commentLikeCount: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E6DCCB',
  },
  commentLikeCountActive: {
    color: '#EF4444',
  },
  bottomInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#541622',
    borderTopWidth: 1,
    borderTopColor: 'rgba(230, 220, 203, 0.16)',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  bottomTextInput: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    paddingHorizontal: 16,
    color: '#F6EFE4',
    fontSize: 13,
  },
  sendCommentBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
