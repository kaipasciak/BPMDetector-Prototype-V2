import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
} from 'expo-audio';

type PermissionGate = 'loading' | 'undetermined' | 'granted' | 'denied';

export default function App() {
  const [gate, setGate] = useState<PermissionGate>('loading');

  useEffect(() => {
    getRecordingPermissionsAsync().then((res) => {
      if (res.granted) setGate('granted');
      else if (res.canAskAgain) setGate('undetermined');
      else setGate('denied');
    });
  }, []);

  const onRequest = async () => {
    const res = await requestRecordingPermissionsAsync();
    setGate(res.granted ? 'granted' : 'denied');
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {gate === 'undetermined' && <Explainer onContinue={onRequest} />}
      {gate === 'denied' && <Denied />}
      {gate === 'granted' && <MainPlaceholder />}
    </View>
  );
}

function Explainer({ onContinue }: { onContinue: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>TempoLive needs your microphone</Text>
      <Text style={styles.body}>
        TempoLive analyzes live audio from the microphone to detect the tempo
        of music being played. No audio is recorded or transmitted.
      </Text>
      <Pressable onPress={onContinue} style={styles.button}>
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </View>
  );
}

function Denied() {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>Microphone access is required</Text>
      <Text style={styles.body}>
        TempoLive cannot detect tempo without the microphone. Open Settings to
        grant access, then return to the app.
      </Text>
      <Pressable onPress={() => Linking.openSettings()} style={styles.button}>
        <Text style={styles.buttonText}>Open Settings</Text>
      </Pressable>
    </View>
  );
}

function MainPlaceholder() {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>Monitor</Text>
      <Text style={styles.body}>UI shell arrives in step 3.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 64,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  body: {
    color: '#bbb',
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 560,
  },
  button: {
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 8,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});
