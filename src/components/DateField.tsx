import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { formatDate, formatTime } from '../utils/format';
import { ErrorText, Label } from './ui';

export function DateField({
  label,
  value,
  onChange,
  mode = 'date',
  error,
  optional,
}: {
  label: string;
  value: Date | null;
  onChange: (d: Date | null) => void;
  mode?: 'date' | 'time';
  error?: string;
  optional?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<Date>(value ?? new Date());

  const show = () => {
    setTemp(value ?? new Date());
    setOpen(true);
  };

  const onAndroid = (e: DateTimePickerEvent, d?: Date) => {
    setOpen(false);
    if (e.type === 'set' && d) onChange(d);
  };

  const text = value ? (mode === 'date' ? formatDate(value) : formatTime(value)) : '';

  return (
    <View style={{ marginBottom: 14, flex: 1 }}>
      <Label text={label} optional={optional} />
      <Pressable
        onPress={show}
        style={[s.box, !!error && { borderColor: colors.danger }, open && { borderColor: colors.primary }]}
      >
        <Ionicons name={mode === 'date' ? 'calendar-outline' : 'time-outline'} size={17} color={colors.muted} />
        <Text style={[s.text, !text && { color: '#5E5F6B' }]} numberOfLines={1}>
          {text || (mode === 'date' ? 'Select date' : 'Select time')}
        </Text>
        {value && optional ? (
          <Pressable hitSlop={10} onPress={() => onChange(null)}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </Pressable>
      <ErrorText text={error} />

      {open && Platform.OS === 'android' ? (
        <DateTimePicker value={value ?? new Date()} mode={mode} is24Hour={false} onChange={onAndroid} />
      ) : null}

      {Platform.OS === 'ios' ? (
        <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <Pressable style={s.backdrop} onPress={() => setOpen(false)} />
          <View style={s.sheet}>
            <View style={s.sheetBar}>
              <Pressable onPress={() => setOpen(false)}>
                <Text style={[s.sheetBtn, { color: colors.muted }]}>Cancel</Text>
              </Pressable>
              <Text style={s.sheetTitle}>{label}</Text>
              <Pressable
                onPress={() => {
                  onChange(temp);
                  setOpen(false);
                }}
              >
                <Text style={s.sheetBtn}>Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={temp}
              mode={mode}
              display="spinner"
              themeVariant="dark"
              textColor="#FFFFFF"
              onChange={(_e, d) => d && setTemp(d)}
            />
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  text: { flex: 1, color: colors.text, fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: colors.card, paddingBottom: 28, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  sheetBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  sheetBtn: { color: colors.primary, fontWeight: '700', fontSize: 15 },
});
