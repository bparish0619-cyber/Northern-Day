import React, { useState } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { Card } from './Card';
import { Icon, IconName } from './Icons';
import { Text } from './Text';

interface Props {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: string;
  badge?: string;
  defaultOpen?: boolean;
  variant?: 'surface' | 'tonal' | 'outlined' | 'glass';
  style?: ViewStyle;
  children: React.ReactNode;
}

export function CollapsibleSection({
  title,
  subtitle,
  icon,
  iconColor,
  badge,
  defaultOpen = false,
  variant = 'glass',
  style,
  children,
}: Props) {
  const t = useTheme();
  const c = t.colors;
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card variant={variant} style={[{ paddingVertical: 0, overflow: 'hidden' }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 13,
          opacity: pressed ? 0.78 : 1,
        })}
      >
        {icon && (
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              backgroundColor: c.surfaceAlt,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={icon} size={18} color={iconColor ?? c.sageDeep} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text variant="cardTitle">{title}</Text>
            {!!badge && (
              <View
                style={{
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: t.radius.pill,
                  backgroundColor: c.primaryContainer,
                }}
              >
                <Text variant="caption" color={c.onPrimaryContainer} style={{ fontSize: 10, fontFamily: 'Karla_700Bold' }}>
                  {badge}
                </Text>
              </View>
            )}
          </View>
          {!!subtitle && (
            <Text variant="caption" color={c.sub} numberOfLines={1} style={{ marginTop: 1 }}>
              {subtitle}
            </Text>
          )}
        </View>
        <Icon name={open ? 'chevronDown' : 'chevronRight'} size={18} color={c.faint} />
      </Pressable>

      {open && (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: c.border,
            paddingTop: 12,
            paddingBottom: 14,
            gap: 12,
          }}
        >
          {children}
        </View>
      )}
    </Card>
  );
}
