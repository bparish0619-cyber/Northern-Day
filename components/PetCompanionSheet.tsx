import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { PetType, WeatherCondition } from '../lib/types';
import {
  derivePetMood,
  petBondProgress,
  petWeatherNote,
  usePet,
} from '../lib/store/pet';
import { BottomSheet } from './BottomSheet';
import { Icon, IconName } from './Icons';
import { PET_OPTIONS, RoomPet } from './RoomPet';
import { Text } from './Text';

interface Props {
  visible: boolean;
  onClose: () => void;
  pet: PetType;
  weatherCondition?: WeatherCondition | null;
  completion?: number;
  reduceMotion?: boolean;
}

export function PetCompanionSheet({
  visible,
  onClose,
  pet,
  weatherCondition = null,
  completion = 0,
  reduceMotion = false,
}: Props) {
  const t = useTheme();
  const c = t.colors;
  const petCare = usePet();
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(petCare.petName);

  useEffect(() => {
    if (visible) {
      setDraftName(petCare.petName);
      setEditingName(false);
    }
  }, [visible, petCare.petName]);

  const petMeta = PET_OPTIONS.find((o) => o.id === pet) ?? PET_OPTIONS[2];
  const displayName = petCare.petName.trim() || petMeta.label;
  const bond = petBondProgress(petCare.bondXp);
  const mood = derivePetMood({
    hunger: petCare.hunger,
    happiness: petCare.happiness,
    energy: petCare.energy,
    sleeping: petCare.sleeping,
    completion,
    weatherCondition,
  });

  const saveName = () => {
    petCare.setPetName(draftName.trim());
    setEditingName(false);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ gap: t.spacing.md }}>
        {/* Companion hero header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View
            style={{
              width: 82,
              height: 82,
              borderRadius: 41,
              backgroundColor: t.dark ? 'rgba(255,248,236,0.08)' : 'rgba(79,110,76,0.09)',
              borderWidth: 1,
              borderColor: c.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RoomPet
              pet={pet}
              size={72}
              completion={completion}
              animate={visible}
              reduceMotion={reduceMotion}
              sleeping={petCare.sleeping}
              hunger={petCare.hunger}
              happiness={petCare.happiness}
              energy={petCare.energy}
              reaction={petCare.lastAction}
              reactionKey={petCare.lastActionAt}
              weatherCondition={weatherCondition}
              bondLevel={bond.level}
              petName={petCare.petName}
            />
          </View>

          <View style={{ flex: 1, gap: 4 }}>
            {editingName ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder={petMeta.label}
                  placeholderTextColor={c.faint}
                  maxLength={22}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveName}
                  style={{
                    flex: 1,
                    height: 36,
                    paddingHorizontal: 10,
                    borderRadius: t.radius.sm,
                    backgroundColor: c.surfaceAlt,
                    borderWidth: 1,
                    borderColor: c.sage,
                    color: c.ink,
                    fontFamily: 'Karla_700Bold',
                    fontSize: 15,
                  }}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Save pet name"
                  onPress={saveName}
                  style={{
                    height: 36,
                    paddingHorizontal: 12,
                    borderRadius: t.radius.sm,
                    backgroundColor: c.sage,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text variant="caption" color={c.onSage} style={{ fontFamily: 'Karla_700Bold' }}>
                    Save
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text variant="title" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {displayName}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Rename companion"
                  onPress={() => setEditingName(true)}
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: t.radius.pill,
                    backgroundColor: c.surfaceAlt,
                    borderWidth: 1,
                    borderColor: c.border,
                  }}
                >
                  <Text variant="caption" color={c.sub} style={{ fontSize: 11 }}>
                    Rename
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: t.radius.pill,
                  backgroundColor: c.primaryContainer,
                }}
              >
                <Text variant="caption" color={c.onPrimaryContainer} style={{ fontFamily: 'Karla_700Bold', fontSize: 11 }}>
                  Mood: {mood.label}
                </Text>
              </View>
              <Text variant="caption" color={c.sub}>
                {petMeta.label} · {petCare.careStreakDays || 1}d streak
              </Text>
            </View>

            <Text variant="caption" color={c.sub} style={{ lineHeight: 16 }}>
              {mood.note} {petWeatherNote(pet, weatherCondition)}
            </Text>
          </View>
        </View>

        {/* Clear full-word Tamagotchi meters */}
        <View
          style={{
            padding: 12,
            borderRadius: t.radius.md,
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: c.border,
            gap: 10,
          }}
        >
          <StatBar icon="bowl" label="Fullness" value={petCare.hunger} color="#E8B86A" track={c.trackFill} textColor={c.ink} subColor={c.sub} />
          <StatBar icon="heart" label="Happiness" value={petCare.happiness} color="#E39270" track={c.trackFill} textColor={c.ink} subColor={c.sub} />
          <StatBar icon="moon" label="Rest" value={petCare.energy} color="#82AED8" track={c.trackFill} textColor={c.ink} subColor={c.sub} />
        </View>

        {/* Bond level & milestone perks */}
        <View
          style={{
            padding: 12,
            borderRadius: t.radius.md,
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: c.border,
            gap: 6,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="bodyBold">
              Lv.{bond.level} · {bond.title}
            </Text>
            <Text variant="caption" color={c.sub}>
              {bond.currentXp} / {bond.nextLevelXp} XP
            </Text>
          </View>
          <View style={{ height: 6, borderRadius: 4, backgroundColor: c.trackFill, overflow: 'hidden' }}>
            <View style={{ width: `${Math.max(4, Math.round(bond.ratio * 100))}%`, height: 6, borderRadius: 4, backgroundColor: c.sage }} />
          </View>
          <Text variant="caption" color={c.sub}>
            {bond.perk}{bond.nextPerk ? ` · ${bond.nextPerk}` : ''}
          </Text>
        </View>

        {/* Care action buttons */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <CareActionButton icon="bowl" label="Feed" color={c.amber} onPress={() => petCare.feed()} />
          <CareActionButton icon="heart" label="Pet" color={c.terra} onPress={() => petCare.pet()} />
          <CareActionButton icon="sparkles" label="Play" color={c.sageDeep} onPress={() => petCare.play()} />
          <CareActionButton
            icon="moon"
            label={petCare.sleeping ? 'Wake' : 'Nap'}
            color={c.blueText}
            active={petCare.sleeping}
            onPress={() => petCare.toggleSleep()}
          />
        </View>
      </View>
    </BottomSheet>
  );
}

function StatBar({
  icon,
  label,
  value,
  color,
  track,
  textColor,
  subColor,
}: {
  icon: IconName;
  label: string;
  value: number;
  color: string;
  track: string;
  textColor: string;
  subColor: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name={icon} size={14} color={color} />
          <Text variant="caption" color={textColor} style={{ fontFamily: 'Karla_700Bold' }}>
            {label}
          </Text>
        </View>
        <Text variant="caption" color={subColor} style={{ fontFamily: 'Karla_700Bold' }}>
          {pct}%
        </Text>
      </View>
      <View style={{ height: 6, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(5, pct)}%`, height: 6, borderRadius: 4, backgroundColor: color }} />
      </View>
    </View>
  );
}

function CareActionButton({
  icon,
  label,
  color,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  color: string;
  active?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const c = t.colors;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        paddingVertical: 10,
        borderRadius: t.radius.md,
        backgroundColor: active ? c.primaryContainer : c.surfaceAlt,
        borderWidth: 1.5,
        borderColor: active ? color : c.border,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        opacity: pressed ? 0.78 : 1,
      })}
    >
      <Icon name={icon} size={16} color={color} />
      <Text variant="caption" color={active ? c.onPrimaryContainer : c.ink} style={{ fontFamily: 'Karla_700Bold' }}>
        {label}
      </Text>
    </Pressable>
  );
}
