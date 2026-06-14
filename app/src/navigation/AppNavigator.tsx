import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../theme/theme';

import SplashScreen from '../screens/shared/SplashScreen';
import LoginScreen from '../screens/shared/LoginScreen';
import RegisterScreen from '../screens/shared/RegisterScreen';

// Client Screens
import ClientHomeScreen from '../screens/client/ClientHomeScreen';
import ClientBookingsScreen from '../screens/client/ClientBookingsScreen';
import ServiceProvidersScreen from '../screens/client/ServiceProvidersScreen';
import ClientProfileScreen from '../screens/client/ClientProfileScreen';
import BookingDetailScreen from '../screens/client/BookingDetailScreen';
import CreateBookingScreen from '../screens/client/CreateBookingScreen';

// Provider Screens
import ProviderDashboardScreen from '../screens/provider/ProviderDashboardScreen';
import ProviderJobsScreen from '../screens/provider/ProviderJobsScreen';
import ProviderEarningsScreen from '../screens/provider/ProviderEarningsScreen';
import ProviderProfileScreen from '../screens/provider/ProviderProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = ({ route }: any) => ({
  headerShown: true,
  headerStyle: { backgroundColor: theme.colors.primary },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: 'bold' as const },
  tabBarActiveTintColor: theme.colors.primary,
  tabBarInactiveTintColor: theme.colors.textLight,
  tabBarIcon: ({ focused, color, size }: any) => {
    let iconName: any = 'home';
    if (route.name === 'Home' || route.name === 'Dashboard') {
      iconName = focused ? 'home' : 'home-outline';
    } else if (route.name === 'Bookings' || route.name === 'Jobs') {
      iconName = focused ? 'list' : 'list-outline';
    } else if (route.name === 'Providers') {
      iconName = focused ? 'people' : 'people-outline';
    } else if (route.name === 'Earnings') {
      iconName = focused ? 'cash' : 'cash-outline';
    } else if (route.name === 'Profile') {
      iconName = focused ? 'person' : 'person-outline';
    }
    return <Ionicons name={iconName} size={size} color={color} />;
  },
});

function ClientTabs() {
  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="Home" component={ClientHomeScreen} />
      <Tab.Screen name="Bookings" component={ClientBookingsScreen} />
      <Tab.Screen name="Providers" component={ServiceProvidersScreen} />
      <Tab.Screen name="Profile" component={ClientProfileScreen} />
    </Tab.Navigator>
  );
}

function ProviderTabs() {
  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="Dashboard" component={ProviderDashboardScreen} />
      <Tab.Screen name="Jobs" component={ProviderJobsScreen} />
      <Tab.Screen name="Earnings" component={ProviderEarningsScreen} />
      <Tab.Screen name="Profile" component={ProviderProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { role, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!role ? (
        <>
          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
        </>
      ) : role === 'provider' ? (
        <>
          <Stack.Screen name="ProviderTabs" component={ProviderTabs} />
        </>
      ) : (
        <>
          <Stack.Screen name="ClientTabs" component={ClientTabs} />
          <Stack.Screen name="BookingDetailScreen" component={BookingDetailScreen} options={{ headerShown: true, title: 'Booking Details', headerStyle: { backgroundColor: theme.colors.primary }, headerTintColor: '#fff' }} />
          <Stack.Screen name="CreateBookingScreen" component={CreateBookingScreen} options={{ headerShown: true, title: 'Book Service', headerStyle: { backgroundColor: theme.colors.primary }, headerTintColor: '#fff' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
