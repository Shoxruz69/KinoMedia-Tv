import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useVideoPlayer, VideoView } from 'expo-video';
import { tokens } from '../../src/theme/tokens';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { useAppStore } from '../../src/store';
import { client, getWsBaseUrl } from '../../src/api/client';
import { MovieSchema, Movie } from '../../src/api/schemas';
import { calculatePlaybackSync } from '../../src/features/party/partyReducer';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Member {
  userId: string;
  name: string;
  avatar: string;
  isHost: boolean;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
}

interface FloatingReaction {
  id: string;
  emoji: string;
  animY: Animated.Value;
  animOpacity: Animated.Value;
  leftOffset: number;
}

const REACTION_ITEMS = [
  { id: 'heart', icon: 'heart', color: '#ff4757' },
  { id: 'happy', icon: 'happy', color: '#ffa502' },
  { id: 'flame', icon: 'flame', color: '#ff6348' },
  { id: 'alert', icon: 'alert-circle', color: '#eccc68' },
  { id: 'hand', icon: 'hand-left', color: '#7bed9f' },
  { id: 'star', icon: 'star', color: '#ffc21a' },
] as const;

function getReactionIcon(key: string): { icon: keyof typeof Ionicons.glyphMap; color: string } {
  switch (key) {
    case 'heart':
    case '\u2764\uFE0F':
    case '\u2764':
      return { icon: 'heart', color: '#ff4757' };
    case 'happy':
    case 'laugh':
    case '\uD83D\uDE02':
      return { icon: 'happy', color: '#ffa502' };
    case 'flame':
    case 'fire':
    case '\uD83D\uDD25':
      return { icon: 'flame', color: '#ff6348' };
    case 'alert':
    case 'shock':
    case '\uD83D\uDE31':
      return { icon: 'alert-circle', color: '#eccc68' };
    case 'hand':
    case 'clap':
    case '\uD83D\uDC4F':
      return { icon: 'hand-left', color: '#7bed9f' };
    case 'star':
    case 'party':
    case '\uD83C\uDF89':
    default:
      return { icon: 'star', color: '#ffc21a' };
  }
}

export default function PartyRoomScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, activeProfile } = useAppStore();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [hostOnly, setHostOnly] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const memberName = activeProfile?.name || 'Kinochi';
  const memberAvatar = activeProfile?.name?.charAt(0) || 'U';
  const memberId = user?.id || `user_${Math.random().toString(36).substring(2, 8)}`;

  // Default video player (use MP4 fallback on Web where Chrome lacks native HLS)
  const rawStreamUrl = movie?.streamUrl || 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const streamUrl =
    Platform.OS === 'web' && rawStreamUrl.endsWith('.m3u8')
      ? movie?.downloadUrl || 'https://www.w3schools.com/html/mov_bbb.mp4'
      : rawStreamUrl;
  const player = useVideoPlayer(streamUrl, p => {
    p.loop = false;
  });

  // Fetch party room metadata
  useEffect(() => {
    if (!code) return;
    client
      .get(`/party/${code}`)
      .then((res: any) => {
        if (res.party?.movieId) {
          client
            .get(`/movies/${res.party.movieId}`)
            .then((m: any) => {
              setMovie(MovieSchema.parse(m?.movie ?? m));
            })
            .catch(() => {});
        }
        if (res.party?.hostId === memberId) {
          setIsHost(true);
        }
        if (res.party?.hostOnlyControls !== undefined) {
          setHostOnly(res.party.hostOnlyControls);
        }
      })
      .catch(() => { });
  }, [code, memberId]);

  // Connect to WebSocket
  useEffect(() => {
    if (!code) return;

    const baseWs = getWsBaseUrl();
    const wsUrl = `${baseWs}/ws/party/${code}`;

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;
    } catch {
      return;
    }

    ws.onopen = () => {
      setIsConnected(true);
      // Send join
      ws.send(
        JSON.stringify({
          type: 'join',
          userId: memberId,
          userName: memberName,
          avatar: memberAvatar,
        })
      );
    };

    ws.onmessage = e => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'party_state') {
          if (msg.members) setMembers(msg.members);
          if (msg.hostId === memberId) setIsHost(true);
          if (msg.hostOnly !== undefined) setHostOnly(msg.hostOnly);

          // Sync video position if not host
          if (player && msg.playback && !isHost) {
            const sync = calculatePlaybackSync(
              player.currentTime,
              msg.playback.positionSec,
              msg.playback.serverTimestamp || Date.now(),
              msg.playback.isPlaying,
              Date.now(),
              0
            );

            if (sync.shouldHardSeek) {
              player.currentTime = sync.targetPosition;
            } else if (sync.speedNudge) {
              player.playbackRate = sync.speedNudge;
            } else {
              player.playbackRate = 1.0;
            }

            if (msg.playback.isPlaying && !player.playing) {
              player.play();
            } else if (!msg.playback.isPlaying && player.playing) {
              player.pause();
            }
          }
        } else if (msg.type === 'members_update') {
          if (msg.members) setMembers(msg.members);
        } else if (msg.type === 'chat') {
          setChatMessages(prev => [
            ...prev,
            {
              id: `${Date.now()}_${Math.random()}`,
              userId: msg.userId,
              userName: msg.userName,
              text: msg.text,
              timestamp: msg.timestamp || Date.now(),
            },
          ]);
        } else if (msg.type === 'reaction') {
          spawnReaction(msg.emoji);
        } else if (msg.type === 'control_mode') {
          setHostOnly(msg.hostOnly);
        }
      } catch {
        // Safe JSON parsing
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [code, memberId, memberName, memberAvatar, player]);

  // NTP Sync interval: Host broadcasts position every 2 seconds
  useEffect(() => {
    if (!isHost || !wsRef.current || !player) return;

    const interval = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'sync',
            positionSec: player.currentTime,
            isPlaying: player.playing,
            hostTime: Date.now(),
          })
        );
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isHost, player]);

  const spawnReaction = (emoji: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    const animY = new Animated.Value(0);
    const animOpacity = new Animated.Value(1);
    const leftOffset = Math.random() * (SCREEN_WIDTH - 80) + 20;

    const reactionItem: FloatingReaction = { id, emoji, animY, animOpacity, leftOffset };
    setReactions(prev => [...prev, reactionItem]);

    Animated.parallel([
      Animated.timing(animY, {
        toValue: -200,
        duration: 1800,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(animOpacity, {
        toValue: 0,
        duration: 1800,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    });
  };

  const sendReaction = (emoji: string) => {
    spawnReaction(emoji);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'reaction', emoji }));
    }
  };

  const sendChatMessage = () => {
    const trimmed = chatInput.trim();
    if (!trimmed || !wsRef.current) return;

    wsRef.current.send(
      JSON.stringify({
        type: 'chat',
        text: trimmed,
        userId: memberId,
        userName: memberName,
        timestamp: Date.now(),
      })
    );
    setChatInput('');
  };

  const handleCopyCode = async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const toggleControlMode = () => {
    if (!isHost || !wsRef.current) return;
    const nextMode = !hostOnly;
    setHostOnly(nextMode);
    wsRef.current.send(JSON.stringify({ type: 'control_mode', hostOnly: nextMode }));
  };

  const canControl = isHost || !hostOnly;

  return (
    <AppGradientBackground>
      <KeyboardAvoidingView
        style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/party'))}
            accessibilityLabel="Xonani tark etish"
          >
            <Ionicons name="arrow-back" size={24} color={tokens.colors.onHeaderTop} />
          </TouchableOpacity>

        <TouchableOpacity style={styles.codePill} onPress={handleCopyCode} activeOpacity={0.8}>
          <Text style={styles.codeText}>{code}</Text>
          <Ionicons
            name={copiedCode ? 'checkmark-circle' : 'copy-outline'}
            size={16}
            color={copiedCode ? tokens.colors.success : tokens.colors.gold}
          />
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <View style={styles.statusIndicator}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isConnected ? tokens.colors.success : tokens.colors.danger },
              ]}
            />
            <Text style={styles.membersCount}>{members.length} kishi</Text>
          </View>
        </View>
      </View>

      {/* Synchronized Video Area */}
      <View style={styles.videoSurface}>
        <VideoView
          player={player}
          style={styles.video}
          fullscreenOptions={{ enable: true }}
          nativeControls={canControl}
        />

        {/* Floating Reactions overlay */}
        {reactions.map(r => {
          const info = getReactionIcon(r.emoji);
          return (
            <Animated.View
              key={r.id}
              pointerEvents="none"
              style={[
                styles.floatingReaction,
                {
                  left: r.leftOffset,
                  opacity: r.animOpacity,
                  transform: [{ translateY: r.animY }],
                },
              ]}
            >
              <Ionicons name={info.icon} size={28} color={info.color} />
            </Animated.View>
          );
        })}
      </View>

      {/* Host Controls Toggle */}
      {isHost && (
        <View style={styles.hostBanner}>
          <Ionicons name="shield-checkmark" size={16} color={tokens.colors.gold} />
          <Text style={styles.hostBannerText}>Boshqaruv rejimi:</Text>
          <TouchableOpacity style={styles.modeToggle} onPress={toggleControlMode}>
            <Text style={styles.modeToggleText}>
              {hostOnly ? 'Faqat siz (Mezbon)' : 'Hamma ishtirokchilar'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Members Row */}
      <View style={styles.membersSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.membersScroll}>
          {members.map(m => (
            <View key={m.userId} style={styles.memberAvatarBox}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>
                  {(m.name || 'U').charAt(0).toUpperCase()}
                </Text>
                {m.isHost && (
                  <View style={styles.crownBadge}>
                    <Ionicons name="ribbon" size={10} color="#120308" />
                  </View>
                )}
              </View>
              <Text style={styles.memberName} numberOfLines={1}>
                {m.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Vector Reactions Bar */}
      <View style={styles.reactionBar}>
        {REACTION_ITEMS.map(item => (
          <TouchableOpacity
            key={item.id}
            style={styles.reactionButton}
            onPress={() => sendReaction(item.id)}
            activeOpacity={0.7}
          >
            <Ionicons name={item.icon as any} size={22} color={item.color} />
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.chatToggleButton, isChatOpen && styles.chatToggleActive]}
          onPress={() => setIsChatOpen(!isChatOpen)}
        >
          <Ionicons
            name="chatbubble-ellipses"
            size={20}
            color={isChatOpen ? tokens.colors.background : tokens.colors.gold}
          />
        </TouchableOpacity>
      </View>

      {/* Live Chat Panel */}
      {isChatOpen && (
        <View style={styles.chatContainer}>
          <ScrollView
            style={styles.chatList}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            {chatMessages.length === 0 ? (
              <Text style={styles.emptyChatText}>
                Hali xabarlar yo‘q. Birinchi bo‘lib yozing!
              </Text>
            ) : (
              chatMessages.map(msg => (
                <View
                  key={msg.id}
                  style={[
                    styles.chatBubble,
                    msg.userId === memberId ? styles.chatBubbleSelf : styles.chatBubbleOther,
                  ]}
                >
                  <Text style={styles.chatAuthor}>{msg.userName}</Text>
                  <Text style={styles.chatMessageText}>{msg.text}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              value={chatInput}
              onChangeText={setChatInput}
              placeholder="Xabar yozing..."
              placeholderTextColor={tokens.colors.textMuted}
              onSubmitEditing={sendChatMessage}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendChatMessage}>
              <Ionicons name="send" size={18} color={tokens.colors.background} />
            </TouchableOpacity>
          </View>
        </View>
      )}
      </KeyboardAvoidingView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
  },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.full,
    borderWidth: 1,
    borderColor: tokens.colors.gold,
  },
  codeText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '800',
    letterSpacing: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  membersCount: {
    color: tokens.colors.onHeaderTopSecondary,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  videoSurface: {
    width: '100%',
    height: 220,
    backgroundColor: '#000000',
    position: 'relative',
  },
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingReaction: {
    position: 'absolute',
    bottom: 20,
    zIndex: 99,
  },
  floatingEmoji: {
    fontSize: 32,
  },
  hostBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderBottomWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.xs,
  },
  hostBannerText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  modeToggle: {
    backgroundColor: 'rgba(255, 194, 26, 0.15)',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radii.sm,
  },
  modeToggleText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  membersSection: {
    paddingVertical: tokens.spacing.sm,
    borderBottomWidth: 1,
    borderColor: tokens.colors.border,
  },
  membersScroll: {
    paddingHorizontal: tokens.spacing.md,
    gap: tokens.spacing.md,
  },
  memberAvatarBox: {
    alignItems: 'center',
    width: 52,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
    position: 'relative',
  },
  avatarInitials: {
    color: tokens.colors.gold,
    fontSize: 16,
    fontWeight: '800',
  },
  crownBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: tokens.colors.gold,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberName: {
    color: tokens.colors.textPrimary,
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  reactionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    backgroundColor: tokens.colors.surface,
  },
  reactionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reactionEmoji: {
    fontSize: 22,
  },
  chatToggleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 194, 26, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatToggleActive: {
    backgroundColor: tokens.colors.gold,
  },
  chatContainer: {
    flex: 1,
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.sm,
  },
  chatList: {
    flex: 1,
  },
  chatContent: {
    paddingBottom: tokens.spacing.sm,
    gap: tokens.spacing.xs,
  },
  emptyChatText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    textAlign: 'center',
    marginTop: tokens.spacing.lg,
  },
  chatBubble: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.md,
    maxWidth: '80%',
    marginVertical: 2,
  },
  chatBubbleSelf: {
    backgroundColor: tokens.colors.gold,
    alignSelf: 'flex-end',
  },
  chatBubbleOther: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'flex-start',
  },
  chatAuthor: {
    fontSize: 10,
    fontWeight: '700',
    color: tokens.colors.textDark,
    marginBottom: 2,
  },
  chatMessageText: {
    fontSize: tokens.fontSizes.sm,
    color: tokens.colors.background,
  },
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingVertical: tokens.spacing.sm,
  },
  chatInput: {
    flex: 1,
    backgroundColor: tokens.colors.background,
    borderRadius: tokens.radii.full,
    paddingHorizontal: tokens.spacing.md,
    height: 40,
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: tokens.colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
