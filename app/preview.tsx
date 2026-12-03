import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm } from '../src/context/FormContext';
import { colors } from '../src/theme';
import { Button } from '../src/components/ui';
import { buildReportHtml } from '../src/utils/pdfTemplate';
import { createPdf, savePdf, sharePdf } from '../src/utils/pdfActions';
import { slugify } from '../src/utils/format';
import { validate } from '../src/utils/validation';

export default function Preview() {
  const { state } = useForm();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const baseName = `${slugify(state.project.name)}-Delivery-Report`;
  const previewHtml = useMemo(() => buildReportHtml(state, { preview: true }), [state]);

  const generate = useCallback(async () => {
    setError(null);
    setPdfUri(null);
    try {
      setPdfUri(await createPdf(buildReportHtml(state), baseName));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not generate the PDF.');
    }
  }, [state, baseName]);

  useEffect(() => {
    // Never generate from invalid data (e.g. if the screen is opened directly).
    if (Object.keys(validate(state)).length) {
      router.replace('/');
      return;
    }
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = async (kind: 'share' | 'save') => {
    if (!pdfUri) return;
    setBusy(kind);
    try {
      if (kind === 'share') await sharePdf(pdfUri);
      else {
        const msg = await savePdf(pdfUri, baseName);
        if (msg) Alert.alert('Save PDF', msg);
      }
    } catch (e) {
      Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: '#D9DAE4' }}>
        <WebView
          originWhitelist={['*']}
          source={{ html: previewHtml }}
          style={{ backgroundColor: '#D9DAE4' }}
          scalesPageToFit
          setBuiltInZoomControls
          startInLoadingState
          renderLoading={() => (
            <View style={s.center}>
              <ActivityIndicator color={colors.primary} />
            </View>
          )}
        />
      </View>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {error ? (
          <View style={{ gap: 10 }}>
            <Text style={s.err}>{error}</Text>
            <Button title="Try Again" icon="refresh-outline" onPress={generate} />
          </View>
        ) : (
          <>
            <Text style={s.status}>
              {pdfUri ? `${baseName}.pdf is ready` : 'Generating your PDF…'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Button title="Share PDF" icon="share-outline" onPress={() => run('share')} disabled={!pdfUri} loading={busy === 'share'} style={{ flex: 1 }} />
              <Button title="Save PDF" icon="download-outline" variant="secondary" onPress={() => run('save')} disabled={!pdfUri} loading={busy === 'save'} style={{ flex: 1 }} />
            </View>
            <Button title="Back to Edit" icon="create-outline" variant="ghost" onPress={() => router.back()} style={{ marginTop: 4 }} />
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 10,
  },
  status: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  err: { color: colors.danger, fontSize: 13, textAlign: 'center' },
});
