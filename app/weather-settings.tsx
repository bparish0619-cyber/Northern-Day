import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon, weatherIconName } from '../components/Icons';
import { SegmentedControl, TextField } from '../components/controls';
import { Room } from '../components/Room';
import { useTheme } from '../theme';
import { TempUnit, useWeather } from '../lib/store/weather';
import {
  formatTemp,
  GeocodingHit,
  refreshGpsWeather,
  searchLocations,
  selectManualLocation,
} from '../lib/weather';
import { useToast } from '../components/Toast';

export default function WeatherSettingsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();

  const weather = useWeather();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<GeocodingHit[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (query.trim().length < 2) return;
    setSearching(true);
    weather.setError(null);
    try {
      const results = await searchLocations(query);
      setHits(results);
      if (results.length === 0) {
        weather.setError('No matching city found. Try a broader city or region name.');
      }
    } catch (err: any) {
      weather.setError(err instanceof Error ? err.message : 'Location search failed.');
    } finally {
      setSearching(false);
    }
  };

  const snap = weather.snapshot;

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Local Weather</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Powered by Open-Meteo (no API key required). Live conditions gently shape your Room window sky.
      </Text>

      {/* Preview Room */}
      <View style={{ marginTop: t.spacing.lg }}>
        <Room height={148} completion={0.5} />
      </View>

      {!!weather.error && (
        <Card
          accessibilityRole="alert"
          style={{ marginTop: t.spacing.md, backgroundColor: c.mustFill, borderColor: c.terra }}
        >
          <Text variant="bodyBold" color={c.mustText}>{weather.error}</Text>
        </Card>
      )}

      {/* Current Forecast */}
      {snap && (
        <Card variant="glass" style={{ marginTop: t.spacing.lg, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text variant="label" color={c.sub}>
                {snap.location.source === 'gps' ? 'GPS location' : 'Manual location'}
              </Text>
              <Text variant="headline">{snap.location.name}</Text>
              <Text variant="caption" color={c.sub}>
                {[snap.location.region, snap.location.country].filter(Boolean).join(', ')} · {snap.conditionLabel}
              </Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Icon name={weatherIconName(snap.condition, snap.isDay)} size={32} color={c.amber} />
              <Text variant="display">{formatTemp(snap.tempC, weather.tempUnit)}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: c.border }}>
            <Text variant="caption" color={c.sub}>Feels {formatTemp(snap.feelsLikeC, weather.tempUnit)}</Text>
            <Text variant="caption" color={c.sub}>Humidity {snap.humidity}%</Text>
            <Text variant="caption" color={c.sub}>Wind {Math.round(snap.windKph)} km/h</Text>
          </View>
          {snap.daily.length > 0 && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              {snap.daily.slice(0, 5).map((d) => (
                <View key={d.date} style={{ alignItems: 'center', gap: 3 }}>
                  <Text variant="caption" color={c.sub}>
                    {new Date(`${d.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Icon name={weatherIconName(d.condition, true)} size={18} color={c.ink} />
                  <Text variant="caption" style={{ fontFamily: 'Karla_700Bold' }}>
                    {formatTemp(d.maxC, weather.tempUnit)}
                  </Text>
                  <Text variant="caption" color={c.faint}>{formatTemp(d.minC, weather.tempUnit)}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      )}

      {/* Unit Toggle */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <Text variant="label" color={c.sub}>Temperature unit</Text>
        <SegmentedControl<TempUnit>
          options={[
            { key: 'F', label: 'Fahrenheit (°F)' },
            { key: 'C', label: 'Celsius (°C)' },
          ]}
          value={weather.tempUnit}
          onChange={weather.setUnit}
        />
      </Card>

      {/* GPS Mode */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <Text variant="cardTitle">Use GPS location</Text>
        <Text variant="caption" color={c.sub}>
          Uses foreground coarse location only while refreshing weather — never tracked in the background.
        </Text>
        <Button
          title={weather.loading ? 'Locating…' : 'Use current GPS location'}
          icon="location"
          disabled={weather.loading}
          onPress={async () => {
            try {
              const res = await refreshGpsWeather();
              toast.show({ message: `Weather updated for ${res.location.name}.` });
            } catch {
              // error is shown in alert banner above
            }
          }}
        />
      </Card>

      {/* Manual City Search */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <Text variant="cardTitle">Search city manually</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextField
            value={query}
            onChangeText={setQuery}
            placeholder="City name (e.g., Seattle, Denver)"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            style={{ flex: 1 }}
          />
          <Button title={searching ? '…' : 'Search'} kind="secondary" compact onPress={handleSearch} disabled={searching} />
        </View>
        {hits.map((h, i) => (
          <Pressable
            key={`${h.latitude}-${h.longitude}-${i}`}
            onPress={async () => {
              try {
                const res = await selectManualLocation(h);
                setHits([]);
                setQuery('');
                toast.show({ message: `Weather set to ${res.location.name}.` });
              } catch {
                // error banner shows details
              }
            }}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: t.radius.sm,
              backgroundColor: c.surfaceAlt,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View>
              <Text variant="taskTitle">{h.name}</Text>
              <Text variant="caption" color={c.sub}>{[h.region, h.country].filter(Boolean).join(', ')}</Text>
            </View>
            <Icon name="chevronRight" size={16} color={c.sub} />
          </Pressable>
        ))}

        {weather.mode !== 'off' && (
          <Button
            title="Turn off weather"
            kind="tertiary"
            compact
            onPress={() => {
              weather.setMode('off');
              weather.setSnapshot(null);
              weather.setLocation(null);
              toast.show({ message: 'Weather turned off.' });
            }}
          />
        )}
      </Card>
    </Screen>
  );
}
