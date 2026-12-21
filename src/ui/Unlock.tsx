import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Field, Header, s } from './widgets';

/** Desktop only: offer an optional passphrase on first run, ask for it afterwards if one was set. */
export function Unlock(props: { creating: boolean; onSubmit: (passphrase: string) => Promise<void> }) {
  const [passphrase, setPassphrase] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (props.creating && passphrase && passphrase.length < 8) return setError('Use at least 8 characters.');
    if (props.creating && passphrase !== repeat) return setError('The two passphrases do not match.');
    setError('');
    setBusy(true);
    try {
      await props.onSubmit(passphrase);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <View>
      <Header title="Iron2FA" />
      <Text style={s.body}>
        {props.creating
          ? 'A passphrase is optional. Without one the app opens straight to your codes, and anyone who can read your files on this computer can read your accounts. With one, it is asked for every time the app opens and cannot be recovered, so keep an export somewhere safe.'
          : 'Enter your passphrase to unlock your accounts.'}
      </Text>
      <Field label={props.creating ? 'Passphrase (optional)' : 'Passphrase'} value={passphrase} onChangeText={setPassphrase} secureTextEntry autoFocus
        onSubmitEditing={props.creating ? undefined : submit} />
      {props.creating && passphrase ? (
        <Field label="Repeat passphrase" value={repeat} onChangeText={setRepeat} secureTextEntry onSubmitEditing={submit} />
      ) : null}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Button
        title={busy ? 'Working…' : !props.creating ? 'Unlock' : passphrase ? 'Create vault' : 'Continue without passphrase'}
        disabled={busy || (!props.creating && !passphrase)}
        onPress={submit}
      />
    </View>
  );
}
