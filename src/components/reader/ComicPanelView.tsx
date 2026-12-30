import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ComicPagePanel,
  ComicSpeechBubble,
  getLibraryCoverSource,
} from '../../data/libraryCatalog';

interface ComicPanelViewProps {
  page: ComicPagePanel;
  isManga: boolean;
  height: number;
  seamless?: boolean;
}

function getBubblePositionStyle(pos: ComicSpeechBubble['position']) {
  switch (pos) {
    case 'top-left':
      return { top: 54, left: 14, maxWidth: '76%' as const };
    case 'top-right':
      return { top: 54, right: 14, maxWidth: '76%' as const };
    case 'bottom-left':
      return { bottom: 22, left: 14, maxWidth: '78%' as const };
    case 'bottom-right':
      return { bottom: 22, right: 14, maxWidth: '78%' as const };
    case 'center':
    default:
      return { top: '42%' as const, left: 22, right: 22 };
  }
}

export const ComicPanelView = React.memo(function ComicPanelView({
  page,
  isManga,
  height,
  seamless = false,
}: ComicPanelViewProps) {
  const isSplit = page.layout === 'cinematic-split';
  const isAction = page.layout === 'action-focus';

  return (
    <View
      style={[
        styles.pageFrame,
        { height },
        seamless ? styles.pageFrameSeamless : styles.pageFrameCard,
        isManga ? styles.mangaBorder : styles.comicBorder,
      ]}
    >
      {/* Background Panel Artwork */}
      <Image
        source={getLibraryCoverSource(page.artKey)}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="memory-disk"
      />

      {/* Atmospheric Grade (Monochrome ink feel for Manga vs Cinema contrast for Comic) */}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isManga
              ? 'rgba(14, 14, 18, 0.48)'
              : page.tintOverlay,
          },
        ]}
      />

      {/* Top & Bottom Dramatic Vignette */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(8, 8, 12, 0.65)',
          'transparent',
          'transparent',
          'rgba(8, 8, 12, 0.78)',
        ]}
        locations={[0, 0.25, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Graphic Novel Gutter Lines for split/action layouts */}
      {isSplit && <View pointerEvents="none" style={styles.splitGutterLine} />}
      {isAction && <View pointerEvents="none" style={styles.actionInnerFrame} />}

      {/* Narrator Caption Box */}
      {page.caption && (
        <View
          style={[
            styles.captionBox,
            isManga ? styles.captionBoxManga : styles.captionBoxComic,
          ]}
        >
          <Text
            style={[
              styles.captionText,
              isManga ? styles.captionTextManga : styles.captionTextComic,
            ]}
          >
            {page.caption}
          </Text>
        </View>
      )}

      {/* Stylized SFX Sound Stamp */}
      {page.sfx && (
        <View style={styles.sfxWrap} pointerEvents="none">
          <Text
            style={[
              styles.sfxText,
              {
                color: isManga ? '#F6EFE4' : page.sfxColor || '#F5B041',
              },
            ]}
          >
            {page.sfx}
          </Text>
        </View>
      )}

      {/* Speech / Thought / Shout Bubbles */}
      {page.bubbles.map((bubble, idx) => {
        const isShout = bubble.style === 'shout';
        const isThought = bubble.style === 'thought';
        return (
          <View
            key={`${page.id}-b-${idx}`}
            style={[
              styles.bubbleBase,
              getBubblePositionStyle(bubble.position),
              isShout && styles.bubbleShout,
              isThought && styles.bubbleThought,
            ]}
          >
            {bubble.speaker && (
              <Text
                style={[
                  styles.bubbleSpeaker,
                  isShout && styles.bubbleSpeakerShout,
                ]}
              >
                {bubble.speaker}
              </Text>
            )}
            <Text
              style={[
                styles.bubbleText,
                isShout && styles.bubbleTextShout,
                isThought && styles.bubbleTextThought,
              ]}
            >
              {bubble.text}
            </Text>
          </View>
        );
      })}

      {/* Subtle Corner Page Number */}
      <View style={styles.pageNumPill} pointerEvents="none">
        <Text style={styles.pageNumText}>
          {String(page.pageNumber).padStart(2, '0')}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  pageFrame: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0E0D12',
  },
  pageFrameCard: {
    borderRadius: 14,
    borderWidth: 2,
  },
  pageFrameSeamless: {
    borderRadius: 0,
    borderBottomWidth: 3,
    borderBottomColor: '#060608',
  },
  mangaBorder: {
    borderColor: 'rgba(246, 239, 228, 0.35)',
  },
  comicBorder: {
    borderColor: 'rgba(245, 176, 65, 0.45)',
  },
  splitGutterLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 4,
    backgroundColor: '#09080C',
    transform: [{ rotate: '-3deg' }],
  },
  actionInnerFrame: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    bottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(246, 239, 228, 0.28)',
    borderRadius: 6,
  },

  // Caption Box
  captionBox: {
    position: 'absolute',
    top: 12,
    left: 12,
    maxWidth: '82%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1.5,
  },
  captionBoxManga: {
    backgroundColor: '#F6EFE4',
    borderColor: '#121015',
  },
  captionBoxComic: {
    backgroundColor: '#F5B041',
    borderColor: '#240B11',
  },
  captionText: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  captionTextManga: {
    color: '#121015',
  },
  captionTextComic: {
    color: '#240B11',
  },

  // SFX Stamp
  sfxWrap: {
    position: 'absolute',
    right: 14,
    top: '44%',
    transform: [{ rotate: '-10deg' }],
  },
  sfxText: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5,
    textShadowColor: '#000000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },

  // Speech Bubbles
  bubbleBase: {
    position: 'absolute',
    backgroundColor: '#FBF7F0',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#1A0B10',
  },
  bubbleShout: {
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: '#6B1F2E',
    backgroundColor: '#FFFDF8',
  },
  bubbleThought: {
    borderRadius: 24,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(246, 239, 228, 0.94)',
  },
  bubbleSpeaker: {
    color: '#6B1F2E',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  bubbleSpeakerShout: {
    color: '#B91C1C',
  },
  bubbleText: {
    color: '#1A0B10',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  bubbleTextShout: {
    fontWeight: '900',
  },
  bubbleTextThought: {
    fontStyle: 'italic',
    fontWeight: '600',
  },

  // Page Num
  pageNumPill: {
    position: 'absolute',
    bottom: 8,
    right: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(9, 8, 12, 0.72)',
  },
  pageNumText: {
    color: '#E6DCCB',
    fontSize: 10,
    fontWeight: '800',
  },
});
