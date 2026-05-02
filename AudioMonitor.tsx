import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AudioManager, AudioRecorder } from 'react-native-audio-api';

const SAMPLE_RATE = 44100;
const BUFFER_LENGTH = 2048;

export default function AudioMonitor() {
  useEffect(() => {
    AudioManager.setAudioSessionOptions({
      iosCategory: 'playAndRecord',
      iosMode: 'measurement',
      iosOptions: ['allowBluetoothHFP'],
    });

    const recorder = new AudioRecorder();

    recorder.onAudioReady(
      {
        sampleRate: SAMPLE_RATE,
        bufferLength: BUFFER_LENGTH,
        channelCount: 1,
      },
      ({ buffer, numFrames }) => {
        const pcm = buffer.getChannelData(0);
        let sumSq = 0;
        for (let i = 0; i < numFrames; i++) {
          const s = pcm[i];
          sumSq += s * s;
        }
        const rms = Math.sqrt(sumSq / numFrames);
        console.log(`[audio] rms=${rms.toFixed(4)}`);
      },
    );

    recorder.start();

    return () => {
      recorder.stop();
    };
  }, []);

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Monitor</Text>
      <Text style={styles.body}>
        Listening — RMS values are streaming to the console. Clap or speak to verify.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
    maxWidth: 560,
  },
});
