import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm } from '../src/context/FormContext';
import { ACCENTS, AccentKey, colors, CURRENCIES, radius } from '../src/theme';
import { Field } from '../src/components/Field';
import { Button, ChipRow, Label, Section } from '../src/components/ui';

export default function Branding() {
  const { state, setBranding } = useForm();
  const b = state.branding;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const acc = ACCENTS[b.accent];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}>
        <Text style={s.note}>These settings style the PDF. They live only in memory and reset when the app closes.</Text>

        <View style={[s.preview, { backgroundColor: '#0B1030', borderColor: acc.primary }]}>
          <View style={[s.orb, { backgroundColor: acc.primary }]} />
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{state.company.name || 'Your Company'}</Text>
          <Text style={{ color: acc.secondary, fontSize: 12, marginTop: 4 }}>{state.company.tagline || 'Your tagline'}</Text>
          <View style={[s.bar, { backgroundColor: acc.primary }]} />
        </View>

        <Section title="Accent Color" subtitle="Used for highlights in the PDF" icon="color-palette-outline">
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            {(Object.keys(ACCENTS) as AccentKey[]).map((k) => {
              const on = b.accent === k;
              return (
                <Pressable key={k} onPress={() => setBranding({ accent: k })} style={[s.swatch, on && { borderColor: colors.text }]}>
                  <View style={{ flexDirection: 'row' }}>
                    <View style={[s.half, { backgroundColor: ACCENTS[k].primary, borderTopLeftRadius: 14, borderBottomLeftRadius: 14 }]} />
                    <View style={[s.half, { backgroundColor: ACCENTS[k].secondary, borderTopRightRadius: 14, borderBottomRightRadius: 14 }]} />
                  </View>
                  <Text style={s.swatchText}>{ACCENTS[k].label}</Text>
                  {on ? <Ionicons name="checkmark-circle" size={16} color={colors.text} style={s.check} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Currency" icon="cash-outline">
          <ChipRow options={CURRENCIES} value={b.currency as (typeof CURRENCIES)[number]} onChange={(v) => setBranding({ currency: v })} />
        </Section>

        <Section title="Footer & Signature" icon="create-outline">
          <Field label="Thank You Message" multiline value={b.thankYou} onChangeText={(v) => setBranding({ thankYou: v })} />
          <View style={s.switchRow}>
            <View style={{ flex: 1 }}>
              <Label text="Show Authorized Signature Area" />
            </View>
            <Switch value={b.showSignature} onValueChange={(v) => setBranding({ showSignature: v })} trackColor={{ true: colors.primary, false: colors.border }} thumbColor="#fff" />
          </View>
          {b.showSignature ? (
            <Field label="Authorized Signatory Name" optional value={b.signatory} onChangeText={(v) => setBranding({ signatory: v })} placeholder="Name & designation" />
          ) : null}
        </Section>

        <Button title="Done" icon="checkmark" onPress={() => router.back()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  note: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 16 },
  preview: { borderRadius: radius.lg, borderWidth: 1, padding: 18, marginBottom: 16, overflow: 'hidden' },
  orb: { position: 'absolute', right: -30, top: -30, width: 110, height: 110, borderRadius: 55, opacity: 0.35 },
  bar: { height: 4, width: 60, borderRadius: 4, marginTop: 14 },
  swatch: { width: 96, borderWidth: 2, borderColor: 'transparent', borderRadius: 16, padding: 6, backgroundColor: colors.cardAlt },
  half: { flex: 1, height: 34 },
  swatchText: { color: colors.text, fontSize: 12, fontWeight: '600', textAlign: 'center', marginTop: 8, marginBottom: 2 },
  check: { position: 'absolute', top: -6, right: -6 },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
});
