import { useState } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import * as Speech from 'expo-speech';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const activities = [
  {
    id: '1',
    title: 'Activity 1: Parachute Drop Challenge',
    instruction: 'Drop things with and without a parachute. Record video and write what you see.',
  },
  {
    id: '2',
    title: 'Activity 2: Sound Pollution Hunter',
    instruction: 'Find loud and quiet spots. Record sounds and write what you hear.',
  },
  {
    id: '3',
    title: 'Activity 3: Hand Fan Challenge',
    instruction: 'See how far the fan is and how much the paper bends.',
  },
];

export default function ActivitiesScreen() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  async function handleSpeak(activity: typeof activities[0]) {
    // If already speaking this one, stop it
    if (speakingId === activity.id) {
      await Speech.stop();
      setSpeakingId(null);
      return;
    }

    // Stop any current speech first
    await Speech.stop();

    setSpeakingId(activity.id);

    Speech.speak(activity.instruction, {
      language: 'en',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  }

  async function handleStop() {
    await Speech.stop();
    setSpeakingId(null);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">STEMMLab Activities</ThemedText>
        <ThemedText style={styles.subtitle}>
          Tap "Read Aloud" to hear the instructions spoken out loud.
        </ThemedText>
      </ThemedView>

      {activities.map((activity) => (
        <ThemedView key={activity.id} style={styles.card}>
          <ThemedText type="subtitle">{activity.title}</ThemedText>
          <ThemedText style={styles.instruction}>{activity.instruction}</ThemedText>

          <TouchableOpacity
            style={[
              styles.button,
              speakingId === activity.id && styles.buttonActive,
            ]}
            onPress={() => handleSpeak(activity)}
          >
            <ThemedText style={styles.buttonText}>
              {speakingId === activity.id ? '⏹ Stop' : '🔊 Read Aloud'}
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      ))}

      {/* Global stop button */}
      {speakingId && (
        <TouchableOpacity style={styles.stopAll} onPress={handleStop}>
          <ThemedText style={styles.buttonText}>Stop All Speech</ThemedText>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  titleContainer: {
    marginBottom: 8,
    gap: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
  },
  card: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 16,
    gap: 10,
    backgroundColor: '#1a1a1a',
  },
  instruction: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#2e86de',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonActive: {
    backgroundColor: '#c0392b',
  },
  stopAll: {
    backgroundColor: '#555',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});