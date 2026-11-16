import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Platform,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { formatPlayerTime, calculateScrubTime } from './videoPlayerMath';

export interface VideoControlsBarProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeekBy: (seconds: number) => void;
  currentTime: number;
  duration: number;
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
 * Crystal-Clear Transparent Liquid Glass Video Player Bottom Controls
 * Active in both Portrait and Landscape Fullscreen modes
 * Reference: image_c59522.jpg
 */
export function VideoControlsBar({
  isPlaying,
  onPlayPause,
  onSeekBy,
  currentTime,
  duration,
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

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handleScrubberPress = (event: GestureResponderEvent) => {
    const { locationX } = event.nativeEvent;
    if (trackWidth > 0 && duration > 0) {
      const targetTime = calculateScrubTime(locationX, trackWidth, duration);
      onSeekTo(targetTime);
    }
  };

  return (
    <View style={[styles.outerWrapper, isLandscape && styles.outerWrapperLandscape, style]}>
      <View style={[styles.capsuleCard, isLandscape && styles.capsuleCardLandscape]}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 45 : 30}
          tint="dark"
          style={styles.blurContainer}
        >
          {/* Top Inner Specular Highlight */}
          <View style={styles.topSpecularLine} />

          <View style={styles.contentRow}>
            {/* 1. Play / Pause Circular Glass Button */}
            <TouchableOpacity
              onPress={onPlayPause}
              style={styles.playPauseGlassOrb}
              activeOpacity={0.8}
              accessibilityLabel={isPlaying ? "To'xtatish" : 'Ijro etish'}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={18}
                color="#FFFFFF"
                style={!isPlaying ? { marginLeft: 2 } : undefined}
              />
            </TouchableOpacity>

            {/* 2. -10s Skip Button */}
            <TouchableOpacity
              onPress={() => onSeekBy(-10)}
              style={styles.skipBtn}
              activeOpacity={0.75}
              accessibilityLabel="10 soniya orqaga"
            >
              <Ionicons name="play-back" size={17} color="rgba(255, 255, 255, 0.88)" />
            </TouchableOpacity>

            {/* 3. +10s Skip Button */}
            <TouchableOpacity
              onPress={() => onSeekBy(10)}
              style={styles.skipBtn}
              activeOpacity={0.75}
              accessibilityLabel="10 soniya oldinga"
            >
              <Ionicons name="play-forward" size={17} color="rgba(255, 255, 255, 0.88)" />
            </TouchableOpacity>

            {/* 4. Current Timestamp */}
            <Text style={styles.timeText}>{formatPlayerTime(currentTime)}</Text>

            {/* 5. Interactive Progress Scrubber Track */}
            <Pressable
              onPress={handleScrubberPress}
              onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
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

            {/* 6. Total Duration */}
            <Text style={[styles.timeText, styles.durationText]}>
              {formatPlayerTime(duration)}
            </Text>

            {/* 7. Playback Speed */}
            <TouchableOpacity
              onPress={onToggleSpeed}
              style={styles.textToolBtn}
              activeOpacity={0.75}
              accessibilityLabel="Tezlik"
            >
              <Text style={styles.textToolLabel}>{playbackSpeed}x</Text>
            </TouchableOpacity>

            {/* 8. Quality */}
            <TouchableOpacity
              onPress={onToggleQuality}
              style={styles.textToolBtn}
              activeOpacity={0.75}
              accessibilityLabel="Sifat"
            >
              <Text style={styles.textToolLabel}>{selectedQuality || 'Auto'}</Text>
            </TouchableOpacity>

            {/* 9. Volume / Mute */}
            {onToggleMute && (
              <TouchableOpacity
                onPress={onToggleMute}
                style={styles.iconToolBtn}
                activeOpacity={0.75}
                accessibilityLabel={isMuted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
              >
                <Ionicons
                  name={isMuted ? 'volume-mute' : 'volume-high'}
                  size={18}
                  color="rgba(255, 255, 255, 0.9)"
                />
              </TouchableOpacity>
            )}

            {/* 10. Picture-in-Picture (Available in Landscape) */}
            {onTogglePiP && isLandscape && (
              <TouchableOpacity
                onPress={onTogglePiP}
                style={styles.iconToolBtn}
                activeOpacity={0.75}
                accessibilityLabel="Kichik oyna (PiP)"
              >
                <Ionicons
                  name="albums-outline"
                  size={17}
                  color="rgba(255, 255, 255, 0.88)"
                />
              </TouchableOpacity>
            )}

            {/* 11. Landscape Fullscreen Rotation Toggle (Far Right next to Volume) */}
            <TouchableOpacity
              onPress={onToggleOrientation}
              style={[styles.iconToolBtn, styles.fullscreenBtn]}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={isLandscape ? 'Kichraytirish' : 'Gorizontal qilish (to‘liq ekran)'}
            >
              <Ionicons
                name={isLandscape ? 'contract' : 'scan-outline'}
                size={18}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    width: '100%',
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerWrapperLandscape: {
    paddingHorizontal: 28,
  },
  capsuleCard: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.65,
    shadowRadius: 28,
    elevation: 16,
  },
  capsuleCardLandscape: {
    borderRadius: 9999,
  },
  blurContainer: {
    width: '100%',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 1,
    opacity: 0.85,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  playPauseGlassOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  skipBtn: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    minWidth: 32,
    textAlign: 'center',
  },
  durationText: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  scrubberTouchArea: {
    flex: 1,
    height: 30,
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  scrubberTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#1AD2F3',
  },
  scrubberThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    marginLeft: -6,
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 5,
  },
  textToolBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  textToolLabel: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 11,
    fontWeight: '700',
  },
  iconToolBtn: {
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreenBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginLeft: 2,
  },
});
export default VideoControlsBar;
