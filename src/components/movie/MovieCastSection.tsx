import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { CastMember } from '../../data/kadrCatalog';

interface MovieCastSectionProps {
  leadActor: CastMember;
  supportingActors: CastMember[];
  director: string;
  directorAvatar: string;
  totalPeopleCount?: number;
  onOpenActor: (actor: CastMember) => void;
  onOpenDirector: () => void;
}

/**
 * Two-Tier "Bosh rollarda" Section (Transparent over Monochrome Slate Gradient)
 * 1. Top Tier: Centered teardrop lead actor frame (excluded from bottom list)
 * 2. Bottom Tier: Pinned stationary "Rejissyor:" left column + horizontally scrollable
 *    "Rollarda:" track that clips cleanly behind the pinned Director border.
 */
export const MovieCastSection = React.memo(function MovieCastSection({
  leadActor,
  supportingActors,
  director,
  directorAvatar,
  totalPeopleCount = 14,
  onOpenActor,
  onOpenDirector,
}: MovieCastSectionProps) {
  return (
    <View style={styles.castSection}>
      {/* Header */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionHeaderLeft}>
          <View style={styles.verticalCyanBar} />
          <Text style={styles.sectionTitle}>Bosh rollarda</Text>
        </View>
        <Text style={styles.sectionCountText}>{`${totalPeopleCount} ijodkor`}</Text>
      </View>

      {/* 1. Top Tier: Main Lead Actor Spotlight (Teardrop Portrait — NOT repeated below) */}
      <View style={styles.featuredActorSpotlight}>
        <Pressable
          onPress={() => onOpenActor(leadActor)}
          style={({ pressed }) => [
            styles.leadTeardropFrame,
            pressed && styles.leadTeardropPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${leadActor.name} filmlari`}
        >
          <Image
            source={{ uri: leadActor.imageUrl }}
            style={styles.leadTeardropImage}
            contentFit="cover"
            priority="high"
            cachePolicy="memory-disk"
            transition={200}
          />
        </Pressable>

        <Text style={styles.leadActorNameText}>{leadActor.name}</Text>
        <Text style={styles.leadActorRoleText}>{leadActor.role}</Text>
      </View>

      {/* 2. Bottom Tier: Pinned "Rejissyor:" Left + Horizontally Scrollable "Rollarda:" Right */}
      <View style={styles.castTwoTierRow}>
        <View style={styles.directorFixedCol}>
          <Text style={styles.subTierLabel}>Rejissyor:</Text>
          <Pressable
            onPress={onOpenDirector}
            style={({ pressed }) => [
              styles.personPressable,
              pressed && styles.personPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${director} filmlari`}
          >
            <View style={styles.circleAvatarRing}>
              <Image
                source={{ uri: directorAvatar }}
                style={styles.circleAvatarImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
              />
            </View>
            <Text style={styles.directorNameText} numberOfLines={1}>
              {director}
            </Text>
            <Text style={styles.directorRoleText} numberOfLines={1}>
              Rejissyor
            </Text>
          </Pressable>
        </View>

        <View style={styles.castScrollContainer}>
          <Text style={styles.subTierLabel}>Rollarda:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={styles.castScrollRail}
          >
            {supportingActors.map(actor => (
              <Pressable
                key={actor.id}
                onPress={() => onOpenActor(actor)}
                style={({ pressed }) => [
                  styles.personPressable,
                  pressed && styles.personPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${actor.name} filmlari`}
              >
                <View style={styles.circleAvatarRing}>
                  <Image
                    source={{ uri: actor.imageUrl }}
                    style={styles.circleAvatarImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={200}
                  />
                </View>
                <Text style={styles.supportingActorName} numberOfLines={1}>
                  {actor.name}
                </Text>
                <Text style={styles.supportingActorRole} numberOfLines={1}>
                  {actor.role}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  castSection: {
    marginTop: 24,
    backgroundColor: 'transparent',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalCyanBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  sectionCountText: {
    fontSize: 13,
    color: '#D8D4CC',
  },
  featuredActorSpotlight: {
    alignItems: 'center',
    marginTop: 4,
  },
  leadTeardropFrame: {
    width: 184,
    height: 184,
    borderTopLeftRadius: 92,
    borderTopRightRadius: 92,
    borderBottomLeftRadius: 92,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderColor: '#85CED1',
    backgroundColor: '#6B1F2E',
    overflow: 'hidden',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  leadTeardropPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  leadTeardropImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    borderBottomLeftRadius: 90,
    borderBottomRightRadius: 6,
  },
  leadActorNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F1EFEA',
    marginTop: 12,
    textAlign: 'center',
  },
  leadActorRoleText: {
    fontSize: 13,
    color: '#D8D4CC',
    marginTop: 2,
    textAlign: 'center',
  },
  castTwoTierRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    marginTop: 24,
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  directorFixedCol: {
    flexShrink: 0,
    paddingRight: 14,
    borderRightWidth: 1,
    borderRightColor: 'rgba(216, 212, 204, 0.22)',
    backgroundColor: 'transparent',
    zIndex: 10,
    alignItems: 'center',
  },
  subTierLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F1EFEA',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  castScrollContainer: {
    flex: 1,
    minWidth: 0,
    paddingLeft: 14,
    overflow: 'hidden',
  },
  castScrollRail: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 4,
    paddingRight: 16,
  },
  personPressable: {
    alignItems: 'center',
    width: 72,
  },
  personPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.85,
  },
  circleAvatarRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
  },
  circleAvatarImage: {
    width: '100%',
    height: '100%',
  },
  directorNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F1EFEA',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 72,
  },
  directorRoleText: {
    fontSize: 10,
    color: '#D8D4CC',
    textAlign: 'center',
    marginTop: 2,
    maxWidth: 72,
  },
  supportingActorName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F1EFEA',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 70,
  },
  supportingActorRole: {
    fontSize: 10,
    color: '#D8D4CC',
    textAlign: 'center',
    marginTop: 2,
    maxWidth: 70,
  },
});
