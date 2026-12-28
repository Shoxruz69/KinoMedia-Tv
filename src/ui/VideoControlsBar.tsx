import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatPlayerTime, calculateScrubTime } from './videoPlayerMath';
import { getActiveCueText, VttCue } from '../features/player/vttParser';

export interface PlaybackClockSource {
  currentTime: number;
  duration: number;
  playing: boolean;
  status?: 'idle' | 'loading' | 'readyToPlay' | 'error';
  addListener?: (eventName: any, listener: (payload: any) => void) => { remove: () => void };
}

export interface VideoControlsBarProps {
  /**
   * Optional expo-video player handle. When provided, VideoControlsBar isolates
   * its own playback timer state so ticking every second does NOT re-render the
   * parent WatchScreen.
   */
  player?: PlaybackClockSource | null;
  isPlaying?: boolean;
  onPlayPause: () => void;
  onSeekBy: (seconds: number) => void;
  currentTime?: number;
  duration?: number;
  onSeekTo: (seconds: number) => void;
  playbackSpeed: number;
  onToggleSpeed: () => void;
  selectedQuality: string;
  onToggleQuality: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onTogglePiP?: () => void;
  isLandscape: boolean;
  onToggleOrientation: () => void;
  style?: StyleProp<ViewStyle>;
}

export { formatPlayerTime, calculateScrubTime };

/**
 * Two-Row Solid Obsidian Dark Video Player Controls (#111822, borderRadius: 20, padding: 12)
 * - Row 1 (Top): Full-width interactive seekbar flanked cleanly by current time & duration
 * - Row 2 (Bottom): Left playback controls (Play/Pause cyan circle, -10s, +10s) & right utility pills
 * - Solid Obsidian Dark surfaces (no blur/glass overlays)
 * - Polls playback clock locally inside this component so WatchScreen never re-renders on timer ticks.
 */
export const VideoControlsBar = React.memo(function VideoControlsBar({
  player,
  isPlaying: controlledIsPlaying,
  onPlayPause,
  onSeekBy,
  currentTime: controlledCurrentTime,
  duration: controlledDuration,
  onSeekTo,
  playbackSpeed,
  onToggleSpeed,
  selectedQuality,
  onToggleQuality,
  isMuted = false,
  onToggleMute,
  onTogglePiP,
  isLandscape,
  onToggleOrientation,
  style,
}: VideoControlsBarProps) {
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const trackWidthRef = useRef<number>(0);
  const isScrubbingRef = useRef<boolean>(false);

  const [localTime, setLocalTime] = useState<number>(
    controlledCurrentTime ?? player?.currentTime ?? 0
  );
  const [localDuration, setLocalDuration] = useState<number>(
    controlledDuration ?? player?.duration ?? 0
  );
  const [localPlaying, setLocalPlaying] = useState<boolean>(
    controlledIsPlaying ?? player?.playing ?? true
  );

  useEffect(() => {
    if (!player) return;

    const syncClock = () => {
      if (isScrubbingRef.current) return;
      try {
        const cur = Number.isFinite(player.currentTime) ? player.currentTime : 0;
        const dur = Number.isFinite(player.duration) ? player.duration : 0;
        const playing = Boolean(player.playing);

        setLocalTime(prev => (Math.abs(prev - cur) >= 0.25 ? cur : prev));
        setLocalDuration(prev => (Math.abs(prev - dur) >= 0.5 ? dur : prev));
        setLocalPlaying(prev => (prev !== playing ? playing : prev));
      } catch {
        // Safe guard during player teardown
      }
    };

    syncClock();
    const timer = setInterval(syncClock, 500);
    return () => clearInterval(timer);
  }, [player]);

  const currentTime = player ? localTime : (controlledCurrentTime ?? 0);
  const duration = player ? localDuration : (controlledDuration ?? 0);
  const isPlaying = player ? localPlaying : (controlledIsPlaying ?? true);

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handlePlayPausePress = () => {
    if (player) {
      setLocalPlaying(prev => !prev);
    }
    onPlayPause();
  };

  const handleSeekByPress = (seconds: number) => {
    if (player) {
      const next = Math.max(
        0,
        Math.min(duration || Number.MAX_SAFE_INTEGER, currentTime + seconds)
      );
      setLocalTime(next);
    }
    onSeekBy(seconds);
  };

  const commitScrubFromEvent = (event: GestureResponderEvent, commitToPlayer: boolean) => {
    const width = trackWidthRef.current || trackWidth;
    if (width <= 0 || duration <= 0) return;
    const targetTime = calculateScrubTime(event.nativeEvent.locationX, width, duration);
    if (player) {
      setLocalTime(targetTime);
    }
    if (commitToPlayer) {
      onSeekTo(targetTime);
    }
  };

  return (
    <View style={[styles.outerWrapper, isLandscape && styles.outerWrapperLandscape, style]}>
      <View style={styles.controlsCard}>
        {/* ROW 1 (TOP): Full-Width Interactive Seekbar flanked by 00:00 and 10:34 */}
        <View style={styles.seekbarRow}>
          <Text style={styles.timeText}>{formatPlayerTime(currentTime)}</Text>

          <Pressable
            onPress={e => commitScrubFromEvent(e, true)}
            onTouchStart={e => {
              isScrubbingRef.current = true;
              commitScrubFromEvent(e, false);
            }}
            onTouchMove={e => {
              commitScrubFromEvent(e, false);
            }}
            onTouchEnd={e => {
              commitScrubFromEvent(e, true);
              isScrubbingRef.current = false;
            }}
            onTouchCancel={() => {
              isScrubbingRef.current = false;
            }}
            onLayout={e => {
              const w = e.nativeEvent.layout.width;
              trackWidthRef.current = w;
              setTrackWidth(w);
            }}
            style={styles.scrubberTouchArea}
            accessibilityLabel="Videoni oldinga/orqaga surish"
          >
            <View style={styles.scrubberTrack}>
              <View style={[styles.scrubberFill, { width: `${progressPercent}%` }]} />
              <View
                style={[
                  styles.scrubberThumb,
                  {
                    left: `${progressPercent}%`,
                  },
                ]}
              />
            </View>
          </Pressable>

          <Text style={[styles.timeText, styles.durationText]}>
            {formatPlayerTime(duration)}
          </Text>
        </View>

        {/* ROW 2 (BOTTOM): Left Playback Controls + Right Utility Pills */}
        <View style={styles.actionsRow}>
          {/* Left: Play/Pause Cyan Circle, -10s, +10s */}
          <View style={styles.playbackGroup}>
            <TouchableOpacity
              onPress={handlePlayPausePress}
              style={styles.playPauseOrb}
              activeOpacity={0.8}
              accessibilityLabel={isPlaying ? "To'xtatish" : 'Ijro etish'}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={19}
                color="#080C12"
                style={!isPlaying ? { marginLeft: 2 } : undefined}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSeekByPress(-10)}
              style={styles.skipPillBtn}
              activeOpacity={0.75}
              accessibilityLabel="10 soniya orqaga"
            >
              <Ionicons name="play-back" size={15} color="#E2E8F0" />
              <Text style={styles.skipLabel}>10s</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSeekByPress(10)}
              style={styles.skipPillBtn}
              activeOpacity={0.75}
              accessibilityLabel="10 soniya oldinga"
            >
              <Text style={styles.skipLabel}>10s</Text>
              <Ionicons name="play-forward" size={15} color="#E2E8F0" />
            </TouchableOpacity>
          </View>

          {/* Right: Speed (1x), Quality (1080p), Mute/Unmute, PiP, Fullscreen */}
          <View style={styles.utilityGroup}>
            <TouchableOpacity
              onPress={onToggleSpeed}
              style={styles.utilityPill}
              activeOpacity={0.75}
              accessibilityLabel="Tezlik"
            >
              <Text style={styles.utilityLabel}>{playbackSpeed}x</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onToggleQuality}
              style={styles.utilityPill}
              activeOpacity={0.75}
              accessibilityLabel="Sifat"
            >
              <Text style={styles.utilityLabel}>{selectedQuality || 'Avto'}</Text>
            </TouchableOpacity>

            {onToggleMute && (
              <TouchableOpacity
                onPress={onToggleMute}
                style={styles.utilityIconBtn}
                activeOpacity={0.75}
                accessibilityLabel={isMuted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
              >
                <Ionicons
                  name={isMuted ? 'volume-mute' : 'volume-high'}
                  size={18}
                  color={isMuted ? '#1AD2F3' : '#FFFFFF'}
                />
              </TouchableOpacity>
            )}

            {onTogglePiP && isLandscape && (
              <TouchableOpacity
                onPress={onTogglePiP}
                style={styles.utilityIconBtn}
                activeOpacity={0.75}
                accessibilityLabel="Kichik oyna (PiP)"
              >
                <Ionicons name="albums-outline" size={17} color="#FFFFFF" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={onToggleOrientation}
              style={styles.utilityIconBtn}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={
                isLandscape ? 'Kichraytirish' : 'Gorizontal qilish (to‘liq ekran)'
              }
            >
              <Ionicons
                name={isLandscape ? 'contract' : 'scan-outline'}
                size={18}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
});

interface PlayerLiveOverlayProps {
  player: PlaybackClockSource | null;
  subtitles: VttCue[];
  introRange?: { start: number; end: number };
  onSkipIntro: () => void;
}

/**
 * Isolated overlay for Buffering Spinner, Subtitle Cues & Skip Intro button.
 * Only re-renders when buffering status, active cue text, or intro visibility changes.
 */
export const PlayerLiveOverlay = React.memo(function PlayerLiveOverlay({
  player,
  subtitles,
  introRange,
  onSkipIntro,
}: PlayerLiveOverlayProps) {
  const [activeSubtitleText, setActiveSubtitleText] = useState<string | null>(null);
  const [isIntroActive, setIsIntroActive] = useState(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(() => {
    if (!player) return true;
    return player.status !== 'readyToPlay' && player.status !== 'error';
  });

  // Instant buffering/loading detection via expo-video statusChange listener + fallback poll
  useEffect(() => {
    if (!player) {
      setIsBuffering(true);
      return;
    }

    const updateStatus = (status?: string) => {
      const loading = status === 'loading' || status === 'idle';
      setIsBuffering(prev => (prev !== loading ? loading : prev));
    };

    updateStatus(player.status);

    let sub: { remove: () => void } | undefined;
    try {
      sub = player.addListener?.('statusChange', payload => {
        updateStatus(payload?.status ?? player.status);
      });
    } catch {
      // ignore if listener unsupported
    }

    return () => {
      sub?.remove?.();
    };
  }, [player]);

  useEffect(() => {
    if (!player) {
      setActiveSubtitleText(null);
      setIsIntroActive(false);
      return;
    }

    const timer = setInterval(() => {
      try {
        const cur = Number.isFinite(player.currentTime) ? player.currentTime : 0;

        // Sync buffering state as a safety net alongside statusChange
        if (player.status) {
          const loading = player.status === 'loading' || player.status === 'idle';
          setIsBuffering(prev => (prev !== loading ? loading : prev));
        }

        if (subtitles.length > 0) {
          const cue = getActiveCueText(subtitles, cur);
          setActiveSubtitleText(prev => (prev !== cue ? cue : prev));
        } else {
          setActiveSubtitleText(prev => (prev !== null ? null : prev));
        }

        if (introRange && introRange.end > introRange.start) {
          const inIntro = cur >= introRange.start && cur <= introRange.end;
          setIsIntroActive(prev => (prev !== inIntro ? inIntro : prev));
        } else {
          setIsIntroActive(prev => (prev ? false : prev));
        }
      } catch {
        // Safe guard on detach
      }
    }, 500);

    return () => clearInterval(timer);
  }, [player, subtitles, introRange]);

  return (
    <>
      {/* Centered Electric Cyan Buffering Spinner */}
      {isBuffering && (
        <View style={overlayStyles.bufferingWrap} pointerEvents="none">
          <View style={overlayStyles.bufferingBadge}>
            <ActivityIndicator size="large" color="#1AD2F3" />
          </View>
        </View>
      )}

      {activeSubtitleText && (
        <View style={overlayStyles.subtitlesContainer} pointerEvents="none">
          <View style={overlayStyles.subtitlePill}>
            <Text style={overlayStyles.subtitleText}>{activeSubtitleText}</Text>
          </View>
        </View>
      )}

      {isIntroActive && (
        <TouchableOpacity
          style={overlayStyles.skipIntroButton}
          onPress={onSkipIntro}
          activeOpacity={0.8}
          accessibilityLabel="Intro o'tkazish"
        >
          <Text style={overlayStyles.skipIntroText}>Intro o'tkazish</Text>
          <Ionicons name="play-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </>
  );
});

const overlayStyles = StyleSheet.create({
  bufferingWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 14,
  },
  bufferingBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(8, 12, 18, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitlesContainer: {
    position: 'absolute',
    bottom: 128,
    left: 24,
    right: 24,
    alignItems: 'center',
    zIndex: 12,
  },
  subtitlePill: {
    backgroundColor: '#080C12',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  subtitleText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  skipIntroButton: {
    position: 'absolute',
    right: 18,
    bottom: 132,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#111822',
    borderWidth: 1,
    borderColor: '#1AD2F3',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9999,
    zIndex: 15,
  },
  skipIntroText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

const styles = StyleSheet.create({
  outerWrapper: {
    width: '100%',
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerWrapperLandscape: {
    paddingHorizontal: 20,
  },
  controlsCard: {
    width: '100%',
    borderRadius: 20,
    padding: 12,
    backgroundColor: '#111822',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.78,
    shadowRadius: 20,
    elevation: 16,
    gap: 10,
  },

  /* Row 1: Full-Width Seekbar */
  seekbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    minWidth: 42,
    textAlign: 'center',
  },
  durationText: {
    color: '#94A3B8',
  },
  scrubberTouchArea: {
    flex: 1,
    height: 30,
    justifyContent: 'center',
  },
  scrubberTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#1AD2F3',
  },
  scrubberThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1AD2F3',
    marginLeft: -7,
  },

  /* Row 2: Playback & Utility Controls */
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  playbackGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playPauseOrb: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 34,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  skipLabel: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  utilityGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  utilityPill: {
    height: 34,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityLabel: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  utilityIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VideoControlsBar;
