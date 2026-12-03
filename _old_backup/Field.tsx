import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { ErrorText, IconName, Label } from './ui';

type Props = TextInputProps & {
  label: string;
  optional?: boolean;
  error?: string;
  icon?: IconName;
  prefix?: string;
};

export function Field({ label, optional, error, icon, prefix, style, multiline, ...rest }: Props) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 14, flex: 1 }}>
      <Label text={label} optional={optional} />
      <View
        style={[
          s.box,
          focus && { borderColor: colors.primary },
          !!error && { borderColor: colors.danger },
          multiline && { alignItems: 'flex-start' },
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={17} color={colors.muted} style={multiline ? { marginTop: 14 } : undefined} />
        ) : null}
        {prefix ? <Text style={s.prefix}>{prefix}</Text> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          placeholderTextColor="#5E5F6B"
          selectionColor={colors.primary}
          onFocus={(e) => {
            setFocus(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            rest.onBlur?.(e);
          }}
          style={[s.input, multiline && { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 }, style]}
        />
      </View>
      <ErrorText text={error} />
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  prefix: { color: colors.secondary, fontWeight: '700', fontSize: 13 },
  input: { flex: 1, color: colors.text, fontSize: 15, minHeight: 48, paddingVertical: 10 },
});
