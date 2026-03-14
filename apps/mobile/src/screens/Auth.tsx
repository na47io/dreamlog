import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native'
import { login, signup, getHandleDomain } from '../api'
import { Screen, Input, Button, fontSize, spacing, colors, fontFamily } from '../ui'

export function AuthScreen({ onLogin }: { onLogin: () => void }) {
  const [isSignup, setIsSignup] = useState(false)
  const [handle, setHandle] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [domain, setDomain] = useState('')

  useEffect(() => {
    getHandleDomain().then((d) => { if (d) setDomain(d) })
  }, [])

  const submit = async () => {
    if (!handle || !password) return
    setLoading(true)
    try {
      const fullHandle = handle.includes('.') ? handle : `${handle}${domain}`
      if (isSignup) {
        await signup(fullHandle, password, email || `${handle}@dreamlog.app`, inviteCode || undefined)
      } else {
        await login(fullHandle, password)
      }
      onLogin()
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>🕷️ DreamLog</Text>
        <View style={s.handleRow}>
          <Input
            placeholder="handle"
            value={handle}
            onChangeText={setHandle}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            style={s.handleInput}
          />
          {domain ? <Text style={s.domain}>{domain}</Text> : null}
        </View>
        {isSignup && (
          <>
            <Input
              placeholder="email"
              value={email}
              onChangeText={setEmail}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
              style={s.field}
            />
            <Input
              placeholder="invite code"
              value={inviteCode}
              onChangeText={setInviteCode}
              returnKeyType="next"
              style={s.field}
            />
          </>
        )}
        <Input
          placeholder="password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={submit}
          style={s.field}
        />
        <Button
          label={loading ? '...' : isSignup ? 'sign up' : 'log in'}
          onPress={submit}
          disabled={loading}
        />
        <Button
          label={isSignup ? 'have an account? log in' : 'no account? sign up'}
          onPress={() => setIsSignup(!isSignup)}
          variant="link"
        />
      </ScrollView>
    </Screen>
  )
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: fontSize.hero, fontFamily: fontFamily.bold, textAlign: 'center', marginBottom: spacing.xxl, color: colors.text },
  handleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  handleInput: { flex: 1 },
  domain: { fontSize: fontSize.sm, color: colors.textMuted, fontFamily: fontFamily.regular, marginLeft: spacing.sm },
  field: { marginBottom: spacing.md },
})
