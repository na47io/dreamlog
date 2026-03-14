import 'react-native-gesture-handler'
import { enableScreens } from 'react-native-screens'
enableScreens(true)
import { useState, useEffect } from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider as JotaiProvider } from 'jotai'
import { NavigationContainer } from '@react-navigation/native'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useRealtime } from './src/useRealtime'
import { restoreSession } from './src/api'
import { AuthScreen } from './src/screens/Auth'
import { FeedScreen } from './src/screens/Feed'
import { ComposeScreen } from './src/screens/Compose'
import { DreamDetailScreen } from './src/screens/DreamDetail'
import { ProfileScreen } from './src/screens/Profile'
import { UserListScreen } from './src/screens/UserList'
import { SearchScreen } from './src/screens/Search'
import { EditProfileScreen } from './src/screens/EditProfile'
import { HeartOverlay } from './src/components/HeartShower'
import { DreamPostedOverlay } from './src/components/DreamPostedOverlay'
import { useAtomValue, useSetAtom } from 'jotai'
import { dreamPostedAtom } from './src/atoms'

const queryClient = new QueryClient()
const Stack = createNativeStackNavigator()

function AppNavigator() {
  useRealtime()

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#fff' },
        animation: 'slide_from_right',
        gestureEnabled: true,
        freezeOnBlur: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <Stack.Screen name="Feed" component={FeedScreen} />
      <Stack.Screen
        name="Compose"
        component={ComposeScreen}
        options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
      />
      <Stack.Screen name="DreamDetail" component={DreamDetailScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="UserList" component={UserListScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    </Stack.Navigator>
  )
}

function PostOverlay() {
  const visible = useAtomValue(dreamPostedAtom)
  const setVisible = useSetAtom(dreamPostedAtom)
  return <DreamPostedOverlay visible={visible} onDone={() => setVisible(false)} />
}

function AuthWrapper() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    restoreSession().then((ok) => {
      if (ok) setLoggedIn(true)
      setLoading(false)
    })
  }, [])

  if (loading) return null

  if (!loggedIn) {
    return <AuthScreen onLogin={() => setLoggedIn(true)} />
  }

  return <AppNavigator />
}

export default function App() {
  return (
    <JotaiProvider>
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <KeyboardProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <AuthWrapper />
          <HeartOverlay />
          <PostOverlay />
        </NavigationContainer>
        </KeyboardProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
    </JotaiProvider>
  )
}
