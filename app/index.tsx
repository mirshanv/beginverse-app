import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm } from '../src/context/FormContext';
import { colors, PAYMENT_METHODS, radius } from '../src/theme';
import { Field } from '../src/components/Field';
import { DateField } from '../src/components/DateField';
import { Image } from 'react-native';
import { LogoPicker } from '../src/components/LogoPicker';
import { Button, ChipRow, ErrorText, Label, Row, Section, StatTile, statusColor } from '../src/components/ui';
import { computePayment, computeProject } from '../src/utils/calc';
import { formatMoney, sanitizeDecimal, sanitizeInt } from '../src/utils/format';
import { Errors, SECTION_ORDER, sectionOf, validate } from '../src/utils/validation';

export default function Home() {
  const f = useForm();
  const { state } = f;
  const { company, client, project, deliveries, payment, branding } = state;
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const scrollRef = useRef<ScrollView>(null);
  const pos = useRef<Record<string, number>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  // After the first failed attempt, keep errors in sync while the user fixes them.
  useEffect(() => {
    if (submitted) setErrors(validate(state));
  }, [state, submitted]);

  const proj = computeProject(project);
  const pay = computePayment(payment);
  const cur = branding.currency;

  const track = (key: string) => (e: LayoutChangeEvent) => {
    pos.current[key] = e.nativeEvent.layout.y;
  };

  const onGenerate = () => {
    const errs = validate(state);
    setErrors(errs);
    setSubmitted(true);
    const keys = Object.keys(errs);
    if (keys.length) {
      const first = SECTION_ORDER.find((sec) => keys.some((k) => sectionOf(k) === sec));
      if (first) scrollRef.current?.scrollTo({ y: Math.max((pos.current[first] ?? 0) - 8, 0), animated: true });
      return;
    }
    router.push('/preview');
  };

  const onReset = () =>
    Alert.alert('Reset form?', 'All entered information, including the logo, will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          f.reset();
          setErrors({});
          setSubmitted(false);
          scrollRef.current?.scrollTo({ y: 0, animated: true });
        },
      },
    ]);

  const errCount = Object.keys(errors).length;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 18 }}>
              <Pressable hitSlop={10} onPress={() => router.push('/branding')}>
                <Ionicons name="color-palette-outline" size={22} color={colors.text} />
              </Pressable>
              <Pressable hitSlop={10} onPress={onReset}>
                <Ionicons name="refresh-outline" size={22} color={colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />

      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
      >
        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroTitle}>Delivery Report Generator</Text>
          <Text style={s.heroSub}>
            Fill in the details below and generate a premium PDF for your client. Nothing is saved on this device.
          </Text>
        </View>

        {submitted && errCount > 0 ? (
          <View style={s.banner}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={s.bannerText}>
              {errCount} {errCount === 1 ? 'field needs' : 'fields need'} your attention before the PDF can be generated.
            </Text>
          </View>
        ) : null}

        {/* Company */}
        <Section title="Company Details" subtitle="Your logo is fixed and added to every PDF" icon="business-outline" onLayout={track('company')}>
          <View style={s.logoBox}>
            <Image source={require('../assets/biginverse-logo.png')} style={s.logoImg} resizeMode="contain" />
          </View>
          <Field label="Company Name" icon="briefcase-outline" value={company.name} onChangeText={(v) => f.setCompany({ name: v })} placeholder="e.g. Frame Forge Studios Pvt Ltd" error={errors['company.name']} />
          <Field label="Tagline" optional icon="sparkles-outline" value={company.tagline} onChangeText={(v) => f.setCompany({ tagline: v })} placeholder="e.g. Stories in motion" />
          <Row>
            <Field label="Phone" icon="call-outline" keyboardType="phone-pad" value={company.phone} onChangeText={(v) => f.setCompany({ phone: v })} placeholder="+91 98765 43210" error={errors['company.phone']} />
          </Row>
          <Field label="Email" optional icon="mail-outline" keyboardType="email-address" autoCapitalize="none" value={company.email} onChangeText={(v) => f.setCompany({ email: v })} placeholder="hello@studio.com" error={errors['company.email']} />
          <Field label="Address" optional icon="location-outline" multiline value={company.address} onChangeText={(v) => f.setCompany({ address: v })} placeholder="Studio address, City, State, PIN" />
          <Field label="Website" optional icon="globe-outline" keyboardType="url" autoCapitalize="none" value={company.website} onChangeText={(v) => f.setCompany({ website: v })} placeholder="www.studio.com" />
          <Field label="Instagram URL" optional icon="logo-instagram" autoCapitalize="none" value={company.instagram} onChangeText={(v) => f.setCompany({ instagram: v })} placeholder="instagram.com/studio" />
        </Section>

        {/* Client */}
        <Section title="Client Details" subtitle="Client logo is optional and appears in the PDF" icon="person-outline" onLayout={track('client')}>
          <LogoPicker title="Client Logo" hint="Optional. Shown in the client section of the PDF." value={client} onChange={f.setClient} />
          <Field label="Client Name" icon="person-circle-outline" value={client.name} onChangeText={(v) => f.setClient({ name: v })} error={errors['client.name']} />
          <Field label="Client Phone Number" icon="call-outline" keyboardType="phone-pad" value={client.phone} onChangeText={(v) => f.setClient({ phone: v })} error={errors['client.phone']} />
          <Field label="Client Email" optional icon="mail-outline" keyboardType="email-address" autoCapitalize="none" value={client.email} onChangeText={(v) => f.setClient({ email: v })} error={errors['client.email']} />
        </Section>

        {/* Project */}
        <Section title="Project Details" icon="videocam-outline" onLayout={track('project')}>
          <Field label="Project Name" icon="film-outline" value={project.name} onChangeText={(v) => f.setProject({ name: v })} error={errors['project.name']} />
          <Field label="Project ID" optional icon="pricetag-outline" autoCapitalize="characters" value={project.projectId} onChangeText={(v) => f.setProject({ projectId: v })} placeholder="e.g. VF-2026-014" />
          <Field label="Project Description" multiline value={project.description} onChangeText={(v) => f.setProject({ description: v })} placeholder="Scope, style, format..." error={errors['project.description']} />
          <DateField label="Project Start Date" value={project.startDate} onChange={(d) => f.setProject({ startDate: d })} error={errors['project.startDate']} />
          <Row>
            <Field label="Total Videos" keyboardType="number-pad" value={project.totalVideos} onChangeText={(v) => f.setProject({ totalVideos: sanitizeInt(v) })} error={errors['project.totalVideos']} />
            <Field label="Videos Delivered" keyboardType="number-pad" value={project.deliveredVideos} onChangeText={(v) => f.setProject({ deliveredVideos: sanitizeInt(v) })} error={errors['project.deliveredVideos']} />
          </Row>
          <Row>
            <StatTile label="Total" value={proj.total} color={colors.text} />
            <StatTile label="Delivered" value={proj.delivered} color={colors.secondary} />
            <StatTile label="Pending" value={proj.pending} color={colors.primary} />
          </Row>
        </Section>

        {/* Delivery */}
        <Section title="Delivery Schedule" subtitle="Add every delivered and upcoming delivery" icon="calendar-outline" onLayout={track('delivery')}>
          {deliveries.map((d, i) => (
            <View key={d.id} style={s.entry}>
              <View style={s.entryHead}>
                <Text style={s.entryTitle}>Entry {i + 1}</Text>
                <Pressable hitSlop={10} onPress={() => f.removeDelivery(d.id)}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
              <Field label="Video Details" optional value={d.label} onChangeText={(v) => f.updateDelivery(d.id, { label: v })} placeholder="e.g. Brand film – Videos 1 to 3" />
              <Label text="Status" />
              <ChipRow
                options={['delivered', 'upcoming'] as const}
                value={d.status}
                labels={{ delivered: 'Delivered', upcoming: 'Upcoming' }}
                onChange={(v) => f.updateDelivery(d.id, { status: v })}
              />
              <Row>
                <DateField label="Date" value={d.date} onChange={(v) => f.updateDelivery(d.id, { date: v })} error={errors[`delivery.date:${d.id}`]} />
                <DateField label="Time" mode="time" optional value={d.time} onChange={(v) => f.updateDelivery(d.id, { time: v })} />
              </Row>
              <Field label="Note" optional value={d.note} onChangeText={(v) => f.updateDelivery(d.id, { note: v })} placeholder="Format, link, revisions..." />
            </View>
          ))}
          <ErrorText text={errors['delivery.list']} />
          <Button title="Add Delivery Entry" icon="add-circle-outline" variant="outline" onPress={f.addDelivery} style={{ marginBottom: 16, marginTop: 4 }} />
          <Field label="Delivery Notes" optional multiline value={state.deliveryNotes} onChangeText={f.setDeliveryNotes} placeholder="Anything else about delivery..." />
        </Section>

        {/* Payment */}
        <Section title="Payment Details" subtitle="All amounts in Indian Rupees (₹)" icon="card-outline" onLayout={track('payment')}>
          <Field label="Total Project Amount" prefix="₹" keyboardType="decimal-pad" value={payment.total} onChangeText={(v) => f.setPayment({ total: sanitizeDecimal(v) })} error={errors['payment.total']} />
          <Row>
            <Field label="Advance Payment" prefix="₹" keyboardType="decimal-pad" value={payment.advance} onChangeText={(v) => f.setPayment({ advance: sanitizeDecimal(v) })} error={errors['payment.advance']} />
            <DateField label="Advance Date" value={payment.advanceDate} onChange={(d) => f.setPayment({ advanceDate: d })} error={errors['payment.advanceDate']} />
          </Row>

          {payment.additional.map((a, i) => (
            <View key={a.id} style={s.entry}>
              <View style={s.entryHead}>
                <Text style={s.entryTitle}>Additional Payment {i + 1}</Text>
                <Pressable hitSlop={10} onPress={() => f.removePayment(a.id)}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
              <Row>
                <Field label="Amount" optional prefix="₹" keyboardType="decimal-pad" value={a.amount} onChangeText={(v) => f.updatePayment(a.id, { amount: sanitizeDecimal(v) })} error={errors[`payment.addAmount:${a.id}`]} />
                <DateField label="Date" optional value={a.date} onChange={(d) => f.updatePayment(a.id, { date: d })} error={errors[`payment.addDate:${a.id}`]} />
              </Row>
            </View>
          ))}
          <Button title="Add Additional Payment" icon="add-circle-outline" variant="outline" onPress={f.addPayment} style={{ marginBottom: 16 }} />

          <Label text="Payment Method" />
          <ChipRow options={PAYMENT_METHODS} value={payment.method as (typeof PAYMENT_METHODS)[number] | ''} onChange={(v) => f.setPayment({ method: v })} error={errors['payment.method']} />

          <View style={s.summary}>
            <SummaryLine label="Total Project Amount" value={formatMoney(pay.total, cur)} />
            <SummaryLine label="Total Paid" value={formatMoney(pay.paid, cur)} />
            <SummaryLine label="Remaining Balance" value={formatMoney(pay.remaining, cur)} strong color={pay.overpaid ? colors.danger : colors.text} />
            <View style={s.track}>
              <View style={[s.fill, { width: `${pay.percent}%` }]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <Text style={{ color: colors.muted, fontSize: 12 }}>{pay.percent}% received</Text>
              <View style={[s.pill, { backgroundColor: statusColor(pay.status) + '26' }]}>
                <View style={[s.dot, { backgroundColor: statusColor(pay.status) }]} />
                <Text style={{ color: statusColor(pay.status), fontWeight: '700', fontSize: 12 }}>{pay.status}</Text>
              </View>
            </View>
            <ErrorText text={errors['payment.sum']} />
          </View>
        </Section>

        <Button title="Reset Form" icon="refresh-outline" variant="ghost" onPress={onReset} />
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button title="Generate PDF" icon="document-text-outline" onPress={onGenerate} style={{ flex: 1 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

function SummaryLine({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color ?? colors.text, fontWeight: strong ? '800' : '600', fontSize: strong ? 16 : 14 }}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  logoBox: { backgroundColor: '#fff', borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 18, marginBottom: 18 },
  logoImg: { width: '100%', height: 56 },
  hero: { marginBottom: 18, paddingHorizontal: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '800' },
  heroSub: { color: colors.muted, fontSize: 13, marginTop: 6, lineHeight: 19 },
  banner: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderColor: 'rgba(239,68,68,0.4)',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 16,
  },
  bannerText: { color: colors.text, flex: 1, fontSize: 13 },
  entry: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 14,
  },
  entryHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  entryTitle: { color: colors.secondary, fontWeight: '700', fontSize: 13, letterSpacing: 0.4 },
  summary: { backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14 },
  track: { height: 8, borderRadius: 99, backgroundColor: colors.cardAlt, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 99 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(16,17,20,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
  },
});
