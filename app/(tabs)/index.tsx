import { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList } from 'react-native';
import { Profanity } from '@2toad/profanity';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Image } from 'expo-image';

const profanity = new Profanity({
  languages: ['en', 'de'],
});

const API_URL = 'http://169.254.122.231:3000';

export default function CreateTeamScreen() {
  const [teamName, setTeamName] = useState('');
  const [memberInput, setMemberInput] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleTeamNameChange(text: string) {
    setTeamName(text);
    setError('');
  }

  function handleMemberInputChange(text: string) {
    setMemberInput(text);
    setMemberError('');
  }

  function handleAddMember() {
    const trimmed = memberInput.trim();

    if (trimmed.length === 0) {
      setMemberError('Member name cannot be empty.');
      return;
    }
    if (trimmed.length < 2) {
      setMemberError('Member name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 30) {
      setMemberError('Member name must be 30 characters or less.');
      return;
    }
    if (members.includes(trimmed)) {
      setMemberError('This member is already added.');
      return;
    }
    if (members.length >= 6) {
      setMemberError('Maximum 6 members per team.');
      return;
    }
    if (profanity.exists(trimmed)) {
      setMemberError('Member name contains inappropriate language.');
      return;
    }

    setMembers([...members, trimmed]);
    setMemberInput('');
  }

  function handleRemoveMember(name: string) {
    setMembers(members.filter((m) => m !== name));
  }

  async function handleSubmit() {
    const trimmed = teamName.trim();

    // --- Team name validation ---
    if (trimmed.length === 0) {
      setError('Team name cannot be empty.');
      return;
    }
    if (trimmed.length < 3) {
      setError('Team name must be at least 3 characters.');
      return;
    }
    if (trimmed.length > 30) {
      setError('Team name must be 30 characters or less.');
      return;
    }
    if (profanity.exists(trimmed)) {
      setError('Team name contains inappropriate language. Please choose another.');
      return;
    }
    if (members.length === 0) {
      setError('Please add at least one team member.');
      return;
    }

    // --- Save to MongoDB via backend ---
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/teams`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamName: trimmed, members }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }

      Alert.alert(
        'Team Created! 🎉',
        `Team "${data.teamName}" is ready!\nMembers: ${data.members.join(', ')}\nTeam ID: ${data._id}`,
      );

      // Reset everything
      setTeamName('');
      setMembers([]);
      setMemberInput('');

    } catch (err) {
      setError('Could not connect to server. Make sure your backend is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.logo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Create Your Team</ThemedText>
      </ThemedView>

      {/* ── Team Name ── */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Team Name</ThemedText>
        <ThemedText>Choose a name that represents your team. Keep it clean and creative!</ThemedText>

        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          placeholder="e.g. The Rocket Scientists"
          placeholderTextColor="#888"
          value={teamName}
          onChangeText={handleTeamNameChange}
          maxLength={30}
          autoCapitalize="words"
          returnKeyType="done"
          editable={!loading}
        />

        <ThemedText style={styles.counter}>{teamName.length}/30</ThemedText>
        {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}
      </ThemedView>

      {/* ── Team Members ── */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Team Members</ThemedText>
        <ThemedText>Add up to 6 members. Type a name and press Add.</ThemedText>

        <ThemedView style={styles.memberInputRow}>
          <TextInput
            style={[styles.memberInput, memberError ? styles.inputError : null]}
            placeholder="e.g. Alice"
            placeholderTextColor="#888"
            value={memberInput}
            onChangeText={handleMemberInputChange}
            maxLength={30}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={handleAddMember}
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.addButton, members.length >= 6 && styles.buttonDisabled]}
            onPress={handleAddMember}
            disabled={members.length >= 6 || loading}
          >
            <ThemedText style={styles.buttonText}>Add</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {memberError ? <ThemedText style={styles.error}>{memberError}</ThemedText> : null}

        {/* Members list */}
        {members.length > 0 && (
          <ThemedView style={styles.membersList}>
            {members.map((member, index) => (
              <ThemedView key={index} style={styles.memberChip}>
                <ThemedText style={styles.memberChipText}>
                  {index + 1}. {member}
                </ThemedText>
                <TouchableOpacity onPress={() => handleRemoveMember(member)}>
                  <ThemedText style={styles.removeText}>✕</ThemedText>
                </TouchableOpacity>
              </ThemedView>
            ))}
          </ThemedView>
        )}

        <ThemedText style={styles.counter}>{members.length}/6 members</ThemedText>
      </ThemedView>

      {/* ── Submit ── */}
      <ThemedView style={styles.section}>
        <TouchableOpacity
          style={[styles.button, (!teamName.trim() || loading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!teamName.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.buttonText}>Create Team</ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  logo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  section: {
    gap: 10,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#fff',
    backgroundColor: '#1a1a1a',
    marginTop: 8,
  },
  inputError: {
    borderColor: '#ff4d4d',
  },
  counter: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  error: {
    color: '#ff4d4d',
    fontSize: 13,
  },
  button: {
    backgroundColor: '#2e86de',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#555',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  memberInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  memberInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#fff',
    backgroundColor: '#1a1a1a',
  },
  addButton: {
    backgroundColor: '#27ae60',
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  membersList: {
    gap: 8,
    marginTop: 4,
  },
  memberChip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  memberChipText: {
    fontSize: 15,
    color: '#fff',
  },
  removeText: {
    color: '#ff4d4d',
    fontSize: 16,
    fontWeight: '600',
  },
});