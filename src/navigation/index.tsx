import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '../stores/auth';
import { colors } from '../utils/theme';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens
import DashboardScreen from '../screens/dashboard/DashboardScreen';

// Properties Screens
import PropertiesListScreen from '../screens/properties/PropertiesListScreen';
import PropertyDetailScreen from '../screens/properties/PropertyDetailScreen';
import PropertyFormScreen from '../screens/properties/PropertyFormScreen';

// Tenants Screens
import TenantsListScreen from '../screens/tenants/TenantsListScreen';
import TenantDetailScreen from '../screens/tenants/TenantDetailScreen';
import TenantFormScreen from '../screens/tenants/TenantFormScreen';

// Payments Screens
import PaymentsListScreen from '../screens/payments/PaymentsListScreen';
import PaymentDetailScreen from '../screens/payments/PaymentDetailScreen';
import RecordPaymentScreen from '../screens/payments/RecordPaymentScreen';

// More Screens
import MoreMenuScreen from '../screens/settings/MoreMenuScreen';
import LeasesListScreen from '../screens/leases/LeasesListScreen';
import LeaseDetailScreen from '../screens/leases/LeaseDetailScreen';
import LeaseFormScreen from '../screens/leases/LeaseFormScreen';
import TransactionsListScreen from '../screens/transactions/TransactionsListScreen';
import TransactionDetailScreen from '../screens/transactions/TransactionDetailScreen';
import TransactionFormScreen from '../screens/transactions/TransactionFormScreen';
import MaintenanceListScreen from '../screens/maintenance/MaintenanceListScreen';
import MaintenanceDetailScreen from '../screens/maintenance/MaintenanceDetailScreen';
import MaintenanceFormScreen from '../screens/maintenance/MaintenanceFormScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';

// Type definitions
import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  PropertiesStackParamList,
  TenantsStackParamList,
  PaymentsStackParamList,
  MoreStackParamList,
} from '../types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const PropertiesStack = createNativeStackNavigator<PropertiesStackParamList>();
const TenantsStack = createNativeStackNavigator<TenantsStackParamList>();
const PaymentsStack = createNativeStackNavigator<PaymentsStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();

// Auth Navigator
function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// Properties Navigator
function PropertiesNavigator() {
  return (
    <PropertiesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary[600] },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <PropertiesStack.Screen
        name="PropertiesList"
        component={PropertiesListScreen}
        options={{ title: 'Properties' }}
      />
      <PropertiesStack.Screen
        name="PropertyDetail"
        component={PropertyDetailScreen}
        options={{ title: 'Property Details' }}
      />
      <PropertiesStack.Screen
        name="PropertyForm"
        component={PropertyFormScreen}
        options={({ route }) => ({
          title: route.params?.id ? 'Edit Property' : 'Add Property',
        })}
      />
    </PropertiesStack.Navigator>
  );
}

// Tenants Navigator
function TenantsNavigator() {
  return (
    <TenantsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary[600] },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <TenantsStack.Screen
        name="TenantsList"
        component={TenantsListScreen}
        options={{ title: 'Tenants' }}
      />
      <TenantsStack.Screen
        name="TenantDetail"
        component={TenantDetailScreen}
        options={{ title: 'Tenant Details' }}
      />
      <TenantsStack.Screen
        name="TenantForm"
        component={TenantFormScreen}
        options={({ route }) => ({
          title: route.params?.id ? 'Edit Tenant' : 'Add Tenant',
        })}
      />
    </TenantsStack.Navigator>
  );
}

// Payments Navigator
function PaymentsNavigator() {
  return (
    <PaymentsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary[600] },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <PaymentsStack.Screen
        name="PaymentsList"
        component={PaymentsListScreen}
        options={{ title: 'Rent Payments' }}
      />
      <PaymentsStack.Screen
        name="PaymentDetail"
        component={PaymentDetailScreen}
        options={{ title: 'Payment Details' }}
      />
      <PaymentsStack.Screen
        name="RecordPayment"
        component={RecordPaymentScreen}
        options={{ title: 'Record Payment' }}
      />
    </PaymentsStack.Navigator>
  );
}

// More Navigator (contains Leases, Transactions, Maintenance, Settings)
function MoreNavigator() {
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary[600] },
        headerTintColor: colors.text.inverse,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <MoreStack.Screen
        name="MoreMenu"
        component={MoreMenuScreen}
        options={{ title: 'More' }}
      />
      <MoreStack.Screen
        name="Leases"
        component={LeasesListScreen}
        options={{ title: 'Leases' }}
      />
      <MoreStack.Screen
        name="LeaseDetail"
        component={LeaseDetailScreen}
        options={{ title: 'Lease Details' }}
      />
      <MoreStack.Screen
        name="LeaseForm"
        component={LeaseFormScreen}
        options={{ title: 'Create Lease' }}
      />
      <MoreStack.Screen
        name="Transactions"
        component={TransactionsListScreen}
        options={{ title: 'Transactions' }}
      />
      <MoreStack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ title: 'Transaction Details' }}
      />
      <MoreStack.Screen
        name="TransactionForm"
        component={TransactionFormScreen}
        options={({ route }) => ({
          title: route.params?.id ? 'Edit Transaction' : 'Add Transaction',
        })}
      />
      <MoreStack.Screen
        name="Maintenance"
        component={MaintenanceListScreen}
        options={{ title: 'Maintenance' }}
      />
      <MoreStack.Screen
        name="MaintenanceDetail"
        component={MaintenanceDetailScreen}
        options={{ title: 'Request Details' }}
      />
      <MoreStack.Screen
        name="MaintenanceForm"
        component={MaintenanceFormScreen}
        options={({ route }) => ({
          title: route.params?.id ? 'Edit Request' : 'New Request',
        })}
      />
      <MoreStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </MoreStack.Navigator>
  );
}

// Main Tab Navigator
function MainNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Properties':
              iconName = focused ? 'business' : 'business-outline';
              break;
            case 'Tenants':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Payments':
              iconName = focused ? 'cash' : 'cash-outline';
              break;
            case 'More':
              iconName = focused ? 'menu' : 'menu-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary[600],
        tabBarInactiveTintColor: colors.gray[400],
        tabBarStyle: {
          backgroundColor: colors.background.paper,
          borderTopColor: colors.border.light,
        },
        headerShown: false,
      })}
    >
      <MainTab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: colors.primary[600] },
          headerTintColor: colors.text.inverse,
          headerTitleStyle: { fontWeight: '600' },
        }}
      />
      <MainTab.Screen name="Properties" component={PropertiesNavigator} />
      <MainTab.Screen name="Tenants" component={TenantsNavigator} />
      <MainTab.Screen name="Payments" component={PaymentsNavigator} />
      <MainTab.Screen name="More" component={MoreNavigator} />
    </MainTab.Navigator>
  );
}

// Root Navigator
export default function Navigation() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

  React.useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background.default }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <RootStack.Screen name="Main" component={MainNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
