import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Modal,
  ActivityIndicator,
  Animated,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ScreenOrientation from 'expo-screen-orientation';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { tokens } from '../../src/theme/tokens';
import { client } from '../../src/api/client';
import { MovieSchema, Movie } from '../../src/api/schemas';
import { parseWebVTT, getActiveCueText, VttCue } from '../../src/features/player/vttParser';
import { useAppStore } from '../../src/store';
import { ErrorState } from '../../src/components/ErrorState';
import { VideoControlsBar } from '../../src/ui/VideoControlsBar';

const SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
const QUALITIES = ['Avto', '1080p', '720p', '480p'];
const SLEEP_TIMERS = [
  { label: "O'chirilgan", minutes: 0 },
  { label: '15 daqiqa', minutes: 15 },
  { label: '30 daqiqa', minutes: 30 },
  { label: '45 daqiqa', minutes: 45 },
  { label: '60 daqiqa', minutes: 60 },
  { label: 'Qism oxirida', minutes: -1 },
];

export default function WatchScreen() {
  const { id, t, episodeId, party } = useLocalSearchParams<{
    id: string;
    t?: string;
    episodeId?: string;
    party?: string;
  }>();

  const router = useRouter();
  const { settings, watchProgress, saveLocalProgress } = useAppStore();

  // Overlay state
  const [controlsVisible, setControlsVisible] = useState(true);
  const controlsOpacity = useRef(new Animated.Value(1)).current;
  const hideTimerRef = useRef<any>(null);

  // Playback state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const currentTimeRef = useRef(0);
  const durationRef = useRef(0);
  const hasCheckedResumeRef = useRef(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [selectedQuality, setSelectedQuality] = useState(settings.dataSaver ? '720p' : '1080p');
  const [selectedAudio, setSelectedAudio] = useState<'uz' | 'ru' | 'en'>('uz');
  const [selectedSubtitle, setSelectedSubtitle] = useState<'off' | 'uz' | 'ru' | 'en'>(
    settings.defaultSubtitleLang
  );

  // Subtitles & Cues
  const [subtitles, setSubtitles] = useState<VttCue[]>([]);
  const [activeSubtitleText, setActiveSubtitleText] = useState<string | null>(null);

  // Sleep Timer
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number>(0);
  const [sleepTimerEndTime, setSleepTimerEndTime] = useState<number | null>(null);

  // Modals
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<'audio' | 'subs' | 'speed' | 'quality' | 'sleep'>('subs');
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [savedPositionToResume, setSavedPositionToResume] = useState<number | null>(null);

  // Fullscreen / Orientation
  const [isLandscape, setIsLandscape] = useState(false);

  // Fetch movie data
  const {
    data: movie,
    isLoading,
    isError,
    refetch,
  } = useQuery<Movie>({
    queryKey: ['movie', id],
    queryFn: async () => {
      const res: any = await client.get(`/movies/${id}`);
      return MovieSchema.parse(res?.movie ?? res);
    },
    enabled: !!id,
  });

  // Calculate stream source (use native MP4 fallback on Web where Chrome lacks native HLS)
  const rawStreamUrl = movie?.streamUrl || 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const webFallbackMp4 =
    movie?.downloadUrl || 'https://www.w3schools.com/html/mov_bbb.mp4';
  const streamUrl =
    Platform.OS === 'web' && rawStreamUrl.endsWith('.m3u8')
      ? webFallbackMp4
      : rawStreamUrl;

  // Initialize expo-video player
  const player = useVideoPlayer(streamUrl, p => {
    p.loop = false;
    p.playbackRate = playbackSpeed;
    if (t) {
      const parsedT = parseFloat(t);
      if (!isNaN(parsedT) && parsedT > 0) {
        p.currentTime = parsedT;
      }
    }
    try {
      p.play();
    } catch {
      // Autoplay may be blocked on web until user interaction
    }
  });

  // Keep screen awake while player is mounted & monitor orientation (native only)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    activateKeepAwakeAsync().catch(() => { });
    const sub = ScreenOrientation.addOrientationChangeListener(evt => {
      const isLand =
        evt.orientationInfo.orientation === ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
        evt.orientationInfo.orientation === ScreenOrientation.Orientation.LANDSCAPE_RIGHT;
      setIsLandscape(isLand);
    });
    return () => {
      deactivateKeepAwake().catch(() => { });
      ScreenOrientation.removeOrientationChangeListener(sub);
      ScreenOrientation.unlockAsync().catch(() => { });
    };
  }, []);

  // Check saved progress once on initial load
  useEffect(() => {
    hasCheckedResumeRef.current = false;
  }, [id]);

  useEffect(() => {
    if (!id || t || hasCheckedResumeRef.current) return;
    hasCheckedResumeRef.current = true;
    const local = watchProgress[id];
    if (local && local.positionSeconds > 15 && !local.isCompleted) {
      setSavedPositionToResume(local.positionSeconds);
      setShowResumePrompt(true);
    }
  }, [id, t, watchProgress]);

  // Load subtitles when language changes
  useEffect(() => {
    if (selectedSubtitle === 'off' || !id) {
      setSubtitles([]);
      setActiveSubtitleText(null);
      return;
    }

    let isMounted = true;
    client
      .get(`/movies/${id}/subtitles/${selectedSubtitle}.vtt`)
      .then((rawVtt: unknown) => {
        if (!isMounted) return;
        const text = typeof rawVtt === 'string' ? rawVtt : '';
        const parsed = parseWebVTT(text);
        setSubtitles(parsed);
      })
      .catch(() => {
        if (isMounted) setSubtitles([]);
      });

    return () => {
      isMounted = false;
    };
  }, [id, selectedSubtitle]);

  // Player state synchronizer loop
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        if (player) {
          const current = player.currentTime || 0;
          const dur = player.duration || 0;
          const playing = player.playing;

          currentTimeRef.current = current;
          durationRef.current = dur;
          setCurrentTime(current);
          setDuration(dur);
          setIsPlaying(playing);

          // Subtitle lookup
          if (subtitles.length > 0) {
            const cue = getActiveCueText(subtitles, current);
            setActiveSubtitleText(cue);
          } else {
            setActiveSubtitleText(null);
          }

          // Sleep timer check
          if (sleepTimerEndTime && Date.now() >= sleepTimerEndTime) {
            player.pause();
            setSleepTimerEndTime(null);
            setSleepTimerMinutes(0);
          }
        }
      } catch {
        // Safe check on player detach
      }
    }, 250);

    return () => clearInterval(interval);
  }, [player, subtitles, sleepTimerEndTime]);

  // Local progress save (every 5 seconds + on unmount)
  useEffect(() => {
    if (!id) return;
    const persistCurrentProgress = () => {
      const pos = currentTimeRef.current;
      const dur = durationRef.current || (movie?.runtime ? movie.runtime * 60 : 0);
      if (pos > 0) {
        saveLocalProgress(id, pos, dur);
      }
    };

    const saveTimer = setInterval(persistCurrentProgress, 5000);

    return () => {
      clearInterval(saveTimer);
      persistCurrentProgress();
    };
  }, [id, movie?.runtime, saveLocalProgress]);

  // Backend progress sync (every 30 seconds)
  useEffect(() => {
    if (!id) return;
    const syncTimer = setInterval(() => {
      const pos = currentTimeRef.current;
      const dur = durationRef.current;
      if (pos > 0 && dur > 0) {
        const isCompleted = pos / dur >= 0.92;
        client
          .put(`/me/progress/${id}`, {
            positionSeconds: pos,
            durationSeconds: dur,
            isCompleted,
          })
          .catch(() => { });
      }
    }, 30000);

    return () => clearInterval(syncTimer);
  }, [id]);

  // Controls auto-hide timer
  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (!isPlaying) {
      // Don't auto-hide when paused
      return;
    }
    hideTimerRef.current = setTimeout(() => {
      Animated.timing(controlsOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => setControlsVisible(false));
    }, 3500);
  }, [controlsOpacity, isPlaying]);

  const toggleControls = () => {
    if (controlsVisible) {
      Animated.timing(controlsOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => setControlsVisible(false));
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    } else {
      setControlsVisible(true);
      Animated.timing(controlsOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => resetHideTimer());
    }
  };

  const handlePlayPause = () => {
    if (!player) return;
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    resetHideTimer();
  };

  const handleSeekBy = (seconds: number) => {
    if (!player) return;
    player.seekBy(seconds);
    resetHideTimer();
  };

  const handleSeekTo = (targetSeconds: number) => {
    if (!player) return;
    const clamped = Math.max(0, Math.min(duration || 0, targetSeconds));
    player.currentTime = clamped;
    setCurrentTime(clamped);
    resetHideTimer();
  };

  const [isMuted, setIsMuted] = useState(false);
  const handleToggleMute = () => {
    if (!player) return;
    const next = !isMuted;
    player.muted = next;
    setIsMuted(next);
    resetHideTimer();
  };

  const handleTogglePiP = () => {
    try {
      if (player && typeof (player as any).startPictureInPicture === 'function') {
        (player as any).startPictureInPicture();
      }
    } catch {
      // ignore
    }
    resetHideTimer();
  };

  const handleToggleSpeed = () => {
    const SPEEDS_ORDER = [1.0, 1.25, 1.5, 2.0, 0.5, 0.75];
    const currIdx = SPEEDS_ORDER.indexOf(playbackSpeed);
    const nextSpeed = SPEEDS_ORDER[(currIdx + 1) % SPEEDS_ORDER.length] ?? 1.0;
    setPlaybackSpeed(nextSpeed);
    if (player) {
      player.playbackRate = nextSpeed;
    }
    resetHideTimer();
  };

  const handleToggleQuality = () => {
    setActiveSettingsTab('quality');
    setSettingsModalVisible(true);
    resetHideTimer();
  };

  const handleSkipIntro = () => {
    if (!player || !movie?.introRange) return;
    const target = movie.introRange.end;
    player.currentTime = target;
    resetHideTimer();
  };

  const toggleOrientation = async () => {
    try {
      if (Platform.OS === 'web') {
        const doc = typeof document !== 'undefined' ? document : null;
        if (doc) {
          if (!doc.fullscreenElement) {
            await doc.documentElement.requestFullscreen?.();
            try {
              await (screen.orientation as any)?.lock?.('landscape');
            } catch {}
            setIsLandscape(true);
          } else {
            await doc.exitFullscreen?.();
            try {
              await (screen.orientation as any)?.lock?.('portrait');
            } catch {}
            setIsLandscape(false);
          }
          return;
        }
      }

      if (isLandscape) {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        setIsLandscape(false);
      } else {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        setIsLandscape(true);
      }
    } catch {
      setIsLandscape(prev => !prev);
    }
  };

  const handleBack = async () => {
    if (isLandscape) {
      if (Platform.OS !== 'web') {
        try {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        } catch {}
      } else if (typeof document !== 'undefined' && document.fullscreenElement) {
        try {
          await document.exitFullscreen?.();
        } catch {}
      }
      setIsLandscape(false);
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const setSpeed = (spd: number) => {
    if (player) {
      player.playbackRate = spd;
      setPlaybackSpeed(spd);
    }
  };

  const activateSleepTimer = (minutes: number) => {
    setSleepTimerMinutes(minutes);
    if (minutes === 0) {
      setSleepTimerEndTime(null);
    } else if (minutes === -1) {
      // At episode end
      const remainingSec = Math.max(0, duration - currentTime);
      setSleepTimerEndTime(Date.now() + remainingSec * 1000);
    } else {
      setSleepTimerEndTime(Date.now() + minutes * 60 * 1000);
    }
    setSettingsModalVisible(false);
  };

  // Format time helpers
  const formatTime = (seconds: number) => {
    const totalSec = Math.floor(Math.max(0, seconds));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.gold} />
        <Text style={styles.loadingText}>Film yuklanmoqda...</Text>
      </View>
    );
  }

  if (isError || !movie) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState
          message="Film topilmadi yoki yuklab bo'lmadi. Iltimos, internet aloqangizni tekshiring va qayta urinib ko'ring."
          onRetry={() => {
            void refetch();
          }}
        />
      </View>
    );
  }

  const isIntroActive =
    movie.introRange &&
    currentTime >= movie.introRange.start &&
    currentTime <= movie.introRange.end;


  return (
    <View style={styles.container}>
      {/* Video Surface */}
      <VideoView
        player={player}
        style={styles.video}
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
        nativeControls={false}
      />

      {/* Screen touch detector to toggle controls */}
      <Pressable style={StyleSheet.absoluteFill} onPress={toggleControls}>
        {/* Double-tap zones (Left -10s, Right +10s) */}
        <View style={styles.gestureContainer}>
          <TouchableOpacity
            style={styles.doubleTapZone}
            activeOpacity={0.8}
            onPress={() => handleSeekBy(-10)}
            accessibilityLabel="10 soniya orqaga"
          />
          <View style={styles.doubleTapMiddle} pointerEvents="none" />
          <TouchableOpacity
            style={styles.doubleTapZone}
            activeOpacity={0.8}
            onPress={() => handleSeekBy(10)}
            accessibilityLabel="10 soniya oldinga"
          />
        </View>
      </Pressable>

      {/* Subtitles Overlay */}
      {activeSubtitleText && (
        <View style={styles.subtitlesContainer} pointerEvents="none">
          <View style={styles.subtitlePill}>
            <Text style={styles.subtitleText}>{activeSubtitleText}</Text>
          </View>
        </View>
      )}

      {/* Skip Intro Button */}
      {isIntroActive && (
        <TouchableOpacity
          style={styles.skipIntroButton}
          onPress={handleSkipIntro}
          activeOpacity={0.8}
          accessibilityLabel="Intro o'tkazish"
        >
          <Text style={styles.skipIntroText}>Intro o'tkazish</Text>
          <Ionicons name="play-forward" size={16} color={tokens.colors.textPrimary} />
        </TouchableOpacity>
      )}

      {/* Resume Prompt Toast */}
      {showResumePrompt && savedPositionToResume !== null && (
        <View style={styles.resumeToast}>
          <Text style={styles.resumeText}>
            Avvalgi ko'rish: {formatTime(savedPositionToResume)}
          </Text>
          <View style={styles.resumeActions}>
            <TouchableOpacity
              style={styles.resumeButtonSecondary}
              onPress={() => setShowResumePrompt(false)}
            >
              <Text style={styles.resumeButtonTextSecondary}>Boshidan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.resumeButtonPrimary}
              onPress={() => {
                if (player) player.currentTime = savedPositionToResume;
                setShowResumePrompt(false);
              }}
            >
              <Text style={styles.resumeButtonTextPrimary}>Davom ettirish</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Custom Controls Overlay */}
      {controlsVisible && (
        <Animated.View
          style={[styles.controlsOverlay, { opacity: controlsOpacity }]}
          pointerEvents="box-none"
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={handleBack}
              accessibilityLabel="Orqaga"
            >
              <Ionicons name="arrow-back" size={24} color={tokens.colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.titleContainer}>
              <Text style={styles.movieTitle} numberOfLines={1}>
                {movie.title}
              </Text>
              {movie.type === 'series' && (
                <Text style={styles.movieSubtitle} numberOfLines={1}>
                  {episodeId ? `Qism: ${episodeId}` : '1-mavsum 1-qism'}
                </Text>
              )}
            </View>

            <View style={styles.topRightActions}>
              {party && (
                <View style={styles.partyBadge}>
                  <Ionicons name="people" size={14} color={tokens.colors.gold} />
                  <Text style={styles.partyBadgeText}>{party}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setSettingsModalVisible(true)}
                accessibilityLabel="Pleyer sozlamalari"
              >
                <Ionicons name="settings-outline" size={22} color={tokens.colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* KinoMedia Eco Toast */}
          {(settings.dataSaver || selectedQuality === '720p') && (
            <View style={styles.ecoPill}>
              <Ionicons name="flash" size={16} color="#1AD2F3" style={{ marginRight: 6 }} />
              <View>
                <Text style={styles.ecoTitle}>KinoMedia Eco faollashdi</Text>
                <Text style={styles.ecoSubtitle}>
                  Internet sustlashgani sabab kesh va sifat muvozanatlandi (720p Eco)
                </Text>
              </View>
            </View>
          )}

          {/* Spacer */}
          <View style={{ flex: 1 }} />

          {/* Transparent Liquid Glass Bottom Controls Bar */}
          <VideoControlsBar
            isPlaying={isPlaying}
            onPlayPause={handlePlayPause}
            onSeekBy={handleSeekBy}
            currentTime={currentTime}
            duration={duration}
            onSeekTo={handleSeekTo}
            playbackSpeed={playbackSpeed}
            onToggleSpeed={handleToggleSpeed}
            selectedQuality={selectedQuality}
            onToggleQuality={handleToggleQuality}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onTogglePiP={handleTogglePiP}
            isLandscape={isLandscape}
            onToggleOrientation={toggleOrientation}
            style={styles.playerBarFloating}
          />
        </Animated.View>
      )}

      {/* Settings Modal (Audio, Subtitles, Quality, Speed, Sleep Timer) */}
      <Modal
        visible={settingsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSettingsModalVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pleyer sozlamalari</Text>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                <Ionicons name="close" size={24} color={tokens.colors.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Tab Selector */}
            <View style={styles.modalTabs}>
              <TouchableOpacity
                style={[styles.modalTab, activeSettingsTab === 'subs' && styles.modalTabActive]}
                onPress={() => setActiveSettingsTab('subs')}
              >
                <Text
                  style={[
                    styles.modalTabText,
                    activeSettingsTab === 'subs' && styles.modalTabTextActive,
                  ]}
                >
                  Subtitrlar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalTab, activeSettingsTab === 'audio' && styles.modalTabActive]}
                onPress={() => setActiveSettingsTab('audio')}
              >
                <Text
                  style={[
                    styles.modalTabText,
                    activeSettingsTab === 'audio' && styles.modalTabTextActive,
                  ]}
                >
                  Ovoz / Dublyaj
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalTab, activeSettingsTab === 'speed' && styles.modalTabActive]}
                onPress={() => setActiveSettingsTab('speed')}
              >
                <Text
                  style={[
                    styles.modalTabText,
                    activeSettingsTab === 'speed' && styles.modalTabTextActive,
                  ]}
                >
                  Tezlik
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalTab, activeSettingsTab === 'quality' && styles.modalTabActive]}
                onPress={() => setActiveSettingsTab('quality')}
              >
                <Text
                  style={[
                    styles.modalTabText,
                    activeSettingsTab === 'quality' && styles.modalTabTextActive,
                  ]}
                >
                  Sifat
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalTab, activeSettingsTab === 'sleep' && styles.modalTabActive]}
                onPress={() => setActiveSettingsTab('sleep')}
              >
                <Text
                  style={[
                    styles.modalTabText,
                    activeSettingsTab === 'sleep' && styles.modalTabTextActive,
                  ]}
                >
                  Uyqu
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tab Content */}
            <View style={styles.modalContent}>
              {/* Subtitles Tab */}
              {activeSettingsTab === 'subs' && (
                <View>
                  {(['off', 'uz', 'ru', 'en'] as const).map(lang => (
                    <TouchableOpacity
                      key={lang}
                      style={styles.optionRow}
                      onPress={() => {
                        setSelectedSubtitle(lang);
                        setSettingsModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionLabel}>
                        {lang === 'off'
                          ? "O'chirilgan"
                          : lang === 'uz'
                            ? "O'zbekcha"
                            : lang === 'ru'
                              ? 'Ruscha'
                              : 'Inglizcha'}
                      </Text>
                      {selectedSubtitle === lang && (
                        <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Audio Tab */}
              {activeSettingsTab === 'audio' && (
                <View>
                  {(['uz', 'ru', 'en'] as const).map(lang => (
                    <TouchableOpacity
                      key={lang}
                      style={styles.optionRow}
                      onPress={() => {
                        setSelectedAudio(lang);
                        setSettingsModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionLabel}>
                        {lang === 'uz'
                          ? "O'zbekcha dublyaj (KinoMedia Tv AI)"
                          : lang === 'ru'
                            ? 'Ruscha professional ko\'p ovozli'
                            : 'Inglizcha (Asl ovoz)'}
                      </Text>
                      {selectedAudio === lang && (
                        <Ionicons name="checkmark" size={20} color="#1AD2F3" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Speed Tab */}
              {activeSettingsTab === 'speed' && (
                <View>
                  {SPEEDS.map(spd => (
                    <TouchableOpacity
                      key={spd}
                      style={styles.optionRow}
                      onPress={() => {
                        setSpeed(spd);
                        setSettingsModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionLabel}>{spd === 1.0 ? 'Oddiy (1.0x)' : `${spd}x`}</Text>
                      {playbackSpeed === spd && (
                        <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Quality Tab */}
              {activeSettingsTab === 'quality' && (
                <View>
                  {QUALITIES.map(q => (
                    <TouchableOpacity
                      key={q}
                      style={styles.optionRow}
                      onPress={() => {
                        setSelectedQuality(q);
                        setSettingsModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionLabel}>{q}</Text>
                      {selectedQuality === q && (
                        <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Sleep Timer Tab */}
              {activeSettingsTab === 'sleep' && (
                <View>
                  {SLEEP_TIMERS.map(item => (
                    <TouchableOpacity
                      key={item.label}
                      style={styles.optionRow}
                      onPress={() => activateSleepTimer(item.minutes)}
                    >
                      <Text style={styles.optionLabel}>{item.label}</Text>
                      {sleepTimerMinutes === item.minutes && (
                        <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: tokens.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    marginTop: tokens.spacing.md,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  gestureContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  doubleTapZone: {
    flex: 1,
    height: '100%',
  },
  doubleTapMiddle: {
    width: 100,
    height: '100%',
  },
  subtitlesContainer: {
    position: 'absolute',
    bottom: 90,
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitlePill: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.sm,
    maxWidth: '90%',
  },
  subtitleText: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '600',
    textAlign: 'center',
  },
  skipIntroButton: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    backgroundColor: 'rgba(21, 5, 9, 0.9)',
    borderWidth: 1,
    borderColor: tokens.colors.gold,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.full,
    zIndex: 10,
  },
  skipIntroText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  resumeToast: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    alignItems: 'center',
    zIndex: 20,
  },
  resumeText: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    marginBottom: tokens.spacing.sm,
  },
  resumeActions: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
  },
  resumeButtonSecondary: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.sm,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  resumeButtonTextSecondary: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  resumeButtonPrimary: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.gold,
  },
  resumeButtonTextPrimary: {
    color: tokens.colors.background,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'space-between',
    paddingVertical: Platform.OS === 'ios' ? 44 : 20,
    paddingHorizontal: 12,
  },
  playerBarFloating: {
    marginBottom: Platform.OS === 'ios' ? 14 : 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ecoPill: {
    backgroundColor: 'rgba(255, 194, 26, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 26, 0.3)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  ecoEmoji: {
    fontSize: 14,
  },
  ecoTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: tokens.colors.gold,
  },
  ecoSubtitle: {
    fontSize: 10,
    color: tokens.colors.textMuted,
  },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    marginHorizontal: tokens.spacing.md,
  },
  movieTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  movieSubtitle: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    marginTop: 2,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  partyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radii.full,
    gap: 4,
    borderWidth: 1,
    borderColor: tokens.colors.gold,
  },
  partyBadgeText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing['2xl'],
  },
  centerIconButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seekSecondsText: {
    color: tokens.colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: -4,
  },
  playPauseButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: tokens.colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    gap: tokens.spacing.sm,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  timeLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xs,
    fontVariant: ['tabular-nums'],
    width: 45,
    textAlign: 'center',
  },
  progressBarBackground: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
  },
  bottomToolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  toolPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 6,
    borderRadius: tokens.radii.sm,
  },
  toolPillActive: {
    backgroundColor: tokens.colors.gold,
  },
  toolPillText: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  toolPillTextActive: {
    color: tokens.colors.background,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: tokens.colors.surface,
    borderTopLeftRadius: tokens.radii.xl,
    borderTopRightRadius: tokens.radii.xl,
    padding: tokens.spacing.lg,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing.md,
  },
  modalTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.lg,
    fontWeight: '700',
  },
  modalTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: tokens.colors.border,
    marginBottom: tokens.spacing.md,
  },
  modalTab: {
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
    marginRight: tokens.spacing.sm,
  },
  modalTabActive: {
    borderBottomWidth: 2,
    borderColor: tokens.colors.gold,
  },
  modalTabText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  modalTabTextActive: {
    color: tokens.colors.gold,
  },
  modalContent: {
    paddingBottom: tokens.spacing.xl,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: tokens.spacing.md,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  optionLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '500',
  },
});
