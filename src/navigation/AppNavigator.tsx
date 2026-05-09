import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/contexts/AuthContext';
import { RootStackParamList } from '@/types';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import PendingScreen from '@/screens/PendingScreen';
import MentorScreen from '@/screens/MentorScreen';
import AdminScreen from '@/screens/AdminScreen';
import Spinner from '@/components/ui/Spinner';
import { View } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F3FF' }}>
        <Spinner size="lg" />
      </View>
    );
  }

  function getInitialRoute(): keyof RootStackParamList {
    if (!user) return 'Login';
    if (user.role === 'ADMIN') return 'Admin';
    if (user.role === 'MENTOR') return 'Mentor';
    return 'Pending';
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={getInitialRoute()}
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Pending" component={PendingScreen} />
        <Stack.Screen name="Mentor" component={MentorScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
