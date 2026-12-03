import React from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

const MAX_BASE64 = 6_000_000; // ~4.5 MB image

export interface LogoValue {
  logoUri: string | null;
  logoBase64: string | null;
  logoMime: string;
}

const guessMime = (uri: string) => {
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'gif') return 'image/gif';
  return 'image/png';
};

export function LogoPicker({
  value,
  onChange,
  title = 'Logo',
  hint = 'Appears in the PDF.',
  quality = 0.8,
}: {
  value: LogoValue;
  onChange: (p: LogoValue) => void;
  title?: string;
  hint?: string;
  quality?: number;
}) {
  const pick = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality,
        base64: true,
      });
      if (res.canceled || !res.assets?.length) return;
      const a = res.assets[0];
      let b64 = a.base64 ?? null;
      if (!b64) b64 = await FileSystem.readAsStringAsync(a.uri, { encoding: FileSystem.EncodingType.Base64 });
      if (b64.length > MAX_BASE64) {
        Alert.alert('Image too large', 'Please choose a smaller image (under about 4 MB).');
        return;
      }
      const mime = !a.mimeType || a.mimeType === 'image/jpg' ? guessMime(a.uri) : a.mimeType;
      onChange({ logoUri: a.uri, logoBase64: b64, logoMime: mime });
    } catch {
      Alert.alert('Could not load image', 'Please try a different image.');
    }
  };

  return (
    <View style={s.wrap}>
      <Pressable onPress={pick} style={s.tile}>
        {value.logoUri ? (
          <Image source={{ uri: value.logoUri }} style={s.img} resizeMode="contain" />
        ) : (
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Ionicons name="image-outline" size={28} color={colors.primary} />
            <Text style={s.tileText}>Upload</Text>
          </View>
        )}
      </Pressable>
      <View style={{ flex: 1, gap: 10 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.hint}>{hint}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={pick} style={s.btn}>
            <Ionicons name="cloud-upload-outline" size={16} color={colors.text} />
            <Text style={s.btnText}>{value.logoUri ? 'Change' : 'Choose'}</Text>
          </Pressable>
          {value.logoUri ? (
            <Pressable
              onPress={() => onChange({ logoUri: null, logoBase64: null, logoMime: 'image/png' })}
              style={[s.btn, { borderColor: 'rgba(239,68,68,0.5)' }]}
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={[s.btnText, { color: colors.danger }]}>Remove</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 18 },
  tile: {
    width: 104,
    height: 104,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
  tileText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  btn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnText: { color: colors.text, fontSize: 13, fontWeight: '600' },
});
