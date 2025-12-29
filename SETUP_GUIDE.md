# LeaseLog Mobile App - Complete Setup Guide

Welcome to the LeaseLog mobile app! This guide will walk you through everything you need to know to set up, run, and understand the React Native/Expo mobile application.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Running the App](#running-the-app)
4. [Project Structure](#project-structure)
5. [Understanding the Code](#understanding-the-code)
6. [Connecting to Your Backend](#connecting-to-your-backend)
7. [Building for Production](#building-for-production)
8. [Troubleshooting](#troubleshooting)
9. [Next Steps](#next-steps)

---

## Prerequisites

Before you begin, make sure you have the following installed on your computer:

### 1. Node.js (v18 or higher)
Download and install from: https://nodejs.org/

To check if Node.js is installed:
```bash
node --version
# Should show v18.x.x or higher
```

### 2. npm or yarn
npm comes with Node.js. To check:
```bash
npm --version
# or
yarn --version
```

### 3. Expo CLI
Install globally:
```bash
npm install -g expo-cli
```

### 4. Expo Go App (for testing on physical device)
- **iOS**: Download "Expo Go" from the App Store
- **Android**: Download "Expo Go" from Google Play Store

### 5. (Optional) Android Studio or Xcode
- **Android Studio**: For Android emulator - https://developer.android.com/studio
- **Xcode**: For iOS simulator (Mac only) - Available on Mac App Store

---

## Installation

### Step 1: Navigate to the mobile app directory

Open your terminal/command prompt and navigate to the mobile folder:

```bash
cd C:\Users\User\Documents\leaselog\mobile
```

### Step 2: Install dependencies

```bash
npm install
```

This will install all the required packages defined in `package.json`. It may take a few minutes.

### Step 3: Configure the API URL

Open the file `src/api/client.ts` and update the `API_BASE_URL` to point to your backend:

```typescript
// For local development (if backend is running on your computer)
const API_BASE_URL = 'http://localhost:8000/api/v1';

// For testing on physical device (use your computer's IP address)
// Find your IP: Windows: ipconfig | Mac/Linux: ifconfig
const API_BASE_URL = 'http://192.168.1.XXX:8000/api/v1';

// For production
const API_BASE_URL = 'https://your-api-domain.com/api/v1';
```

**Important**: When testing on a physical device, you cannot use `localhost`. You must use your computer's IP address on the same WiFi network.

---

## Running the App

### Option 1: Start the development server

```bash
npm start
# or
npx expo start
```

This will start the Expo development server and show a QR code in your terminal.

### Option 2: Run on specific platforms

```bash
# Run on Android emulator
npm run android

# Run on iOS simulator (Mac only)
npm run ios

# Run in web browser
npm run web
```

### Testing on Your Phone

1. Make sure your phone and computer are on the **same WiFi network**
2. Open the **Expo Go** app on your phone
3. Scan the QR code shown in the terminal
4. The app will load on your phone!

### Testing on Emulator/Simulator

**Android (Windows/Mac/Linux):**
1. Open Android Studio
2. Go to Tools > Device Manager
3. Create or start a virtual device
4. In the terminal where Expo is running, press `a`

**iOS (Mac only):**
1. Make sure Xcode is installed
2. In the terminal where Expo is running, press `i`

---

## Project Structure

Here's what each folder and file does:

```
mobile/
├── App.tsx                 # Main entry point of the app
├── app.json               # Expo configuration (app name, icons, etc.)
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── babel.config.js        # Babel configuration for transpiling
│
├── assets/                # Images, fonts, and other static files
│   ├── icon.png          # App icon
│   ├── splash.png        # Splash screen image
│   └── adaptive-icon.png # Android adaptive icon
│
└── src/
    ├── api/
    │   ├── client.ts      # Axios HTTP client with auth handling
    │   └── endpoints.ts   # All API endpoint functions
    │
    ├── components/
    │   └── ui/            # Reusable UI components
    │       ├── Button.tsx
    │       ├── Card.tsx
    │       ├── Input.tsx
    │       ├── Badge.tsx
    │       ├── EmptyState.tsx
    │       ├── LoadingState.tsx
    │       └── index.ts
    │
    ├── hooks/             # Custom React hooks (add your own here)
    │
    ├── navigation/
    │   └── index.tsx      # All navigation configuration
    │
    ├── screens/           # All app screens organized by feature
    │   ├── auth/
    │   │   ├── LoginScreen.tsx
    │   │   └── RegisterScreen.tsx
    │   ├── dashboard/
    │   │   └── DashboardScreen.tsx
    │   ├── properties/
    │   │   ├── PropertiesListScreen.tsx
    │   │   ├── PropertyDetailScreen.tsx
    │   │   └── PropertyFormScreen.tsx
    │   ├── tenants/
    │   │   ├── TenantsListScreen.tsx
    │   │   ├── TenantDetailScreen.tsx
    │   │   └── TenantFormScreen.tsx
    │   ├── leases/
    │   │   ├── LeasesListScreen.tsx
    │   │   ├── LeaseDetailScreen.tsx
    │   │   └── LeaseFormScreen.tsx
    │   ├── payments/
    │   │   ├── PaymentsListScreen.tsx
    │   │   ├── PaymentDetailScreen.tsx
    │   │   └── RecordPaymentScreen.tsx
    │   ├── transactions/
    │   │   ├── TransactionsListScreen.tsx
    │   │   ├── TransactionDetailScreen.tsx
    │   │   └── TransactionFormScreen.tsx
    │   ├── maintenance/
    │   │   ├── MaintenanceListScreen.tsx
    │   │   ├── MaintenanceDetailScreen.tsx
    │   │   └── MaintenanceFormScreen.tsx
    │   └── settings/
    │       ├── MoreMenuScreen.tsx
    │       └── SettingsScreen.tsx
    │
    ├── stores/
    │   └── auth.ts        # Zustand store for authentication state
    │
    ├── types/
    │   └── index.ts       # TypeScript type definitions
    │
    └── utils/
        └── theme.ts       # Colors, spacing, typography constants
```

---

## Understanding the Code

### Key Concepts for React Native Beginners

#### 1. Components
React Native uses components (like building blocks) to create the UI. Instead of HTML elements, you use React Native components:

| Web (HTML)  | React Native    |
|-------------|-----------------|
| `<div>`     | `<View>`        |
| `<p>`       | `<Text>`        |
| `<img>`     | `<Image>`       |
| `<input>`   | `<TextInput>`   |
| `<button>`  | `<TouchableOpacity>` or `<Button>` |
| `<ul>/<li>` | `<FlatList>`    |
| `<scroll>`  | `<ScrollView>`  |

#### 2. Styling
React Native uses StyleSheet objects instead of CSS:

```typescript
// Instead of CSS
.container {
  display: flex;
  padding: 16px;
  background-color: white;
}

// React Native uses:
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: 'white',
  },
});
```

#### 3. Navigation
The app uses React Navigation for moving between screens:

- **Stack Navigator**: Screens stack on top of each other (like pages)
- **Tab Navigator**: Bottom tab bar for main sections
- **Navigation Props**: Each screen receives `navigation` and `route` props

```typescript
// Navigate to another screen
navigation.navigate('PropertyDetail', { id: 123 });

// Go back
navigation.goBack();

// Get route params
const { id } = route.params;
```

#### 4. State Management
The app uses two approaches:

**Zustand** (for global state like auth):
```typescript
import { useAuthStore } from '../stores/auth';

function MyComponent() {
  const { user, login, logout } = useAuthStore();
}
```

**React Query** (for server data):
```typescript
// Fetching and caching API data is handled in each screen
// See how screens fetch data in useEffect hooks
```

#### 5. API Calls
All API calls go through `src/api/endpoints.ts`:

```typescript
import { propertiesApi } from '../api/endpoints';

// Fetch all properties
const response = await propertiesApi.list();
const properties = response.data.results;

// Create a property
await propertiesApi.create({ name: 'New Property', ... });

// Update a property
await propertiesApi.update(id, { name: 'Updated Name' });

// Delete a property
await propertiesApi.delete(id);
```

---

## Connecting to Your Backend

### Development Setup

1. **Start your Django backend** (in the backend folder):
```bash
cd ../backend
python manage.py runserver
```

2. **Update the API URL** in `src/api/client.ts`:
```typescript
// For local development
const API_BASE_URL = 'http://localhost:8000/api/v1';

// For physical device testing, use your computer's local IP
// Windows: Open CMD and run 'ipconfig' - look for IPv4 Address
// Mac/Linux: Run 'ifconfig' - look for inet address
const API_BASE_URL = 'http://192.168.1.100:8000/api/v1';
```

3. **Configure Django CORS** (in backend/config/settings/development.py):
```python
CORS_ALLOW_ALL_ORIGINS = True  # For development only!
```

### Production Setup

1. Deploy your Django backend to a server
2. Update `API_BASE_URL` to your production API URL
3. Make sure HTTPS is enabled

---

## Building for Production

### Create a Production Build

#### For Expo Go (testing)
The development server is sufficient for testing.

#### For App Stores (EAS Build)

1. **Install EAS CLI**:
```bash
npm install -g eas-cli
```

2. **Login to Expo**:
```bash
eas login
```

3. **Configure your build**:
```bash
eas build:configure
```

4. **Build for Android**:
```bash
eas build --platform android
```

5. **Build for iOS**:
```bash
eas build --platform ios
```

### Adding App Icons and Splash Screen

1. Replace files in the `assets/` folder:
   - `icon.png` - 1024x1024px app icon
   - `splash.png` - 1284x2778px splash screen
   - `adaptive-icon.png` - 1024x1024px for Android

2. Update `app.json` if needed for colors and configuration

---

## Troubleshooting

### Common Issues

#### "Unable to resolve module" error
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start -c
```

#### "Network request failed" error
- Check if your backend is running
- Verify the API_BASE_URL is correct
- For physical device: ensure same WiFi network and use computer's IP

#### App is slow on development
This is normal! Development builds are slower. Production builds are much faster.

#### Expo Go won't connect
- Make sure phone and computer are on same WiFi
- Try switching to "Tunnel" connection mode (press `s` in terminal)
- Disable firewall temporarily to test

#### TypeScript errors
```bash
# Check for type errors
npx tsc --noEmit
```

#### Clear all caches
```bash
npx expo start -c
# or
rm -rf node_modules/.cache
rm -rf .expo
npm install
```

---

## Next Steps

Now that you have the app running, here are some things you can do:

### 1. Customize the Theme
Edit `src/utils/theme.ts` to change colors, spacing, and typography:
```typescript
export const colors = {
  primary: {
    600: '#YOUR_BRAND_COLOR',
    // ...
  },
};
```

### 2. Add New Features
To add a new screen:
1. Create the screen file in the appropriate folder
2. Add it to navigation in `src/navigation/index.tsx`
3. Add TypeScript types in `src/types/index.ts`

### 3. Add Push Notifications
```bash
npx expo install expo-notifications
```

### 4. Add Image Picker for Documents
The `expo-image-picker` package is already installed:
```typescript
import * as ImagePicker from 'expo-image-picker';
```

### 5. Improve Forms with Pickers
Consider adding date pickers and dropdown selects for better UX.

---

## App Features Summary

The mobile app includes all the core features from your web app:

| Feature | Screens | Description |
|---------|---------|-------------|
| **Authentication** | Login, Register | JWT-based login with secure token storage |
| **Dashboard** | Dashboard | Overview of properties, financials, alerts |
| **Properties** | List, Detail, Form | CRUD operations for rental properties |
| **Tenants** | List, Detail, Form | Manage tenant profiles |
| **Leases** | List, Detail, Form | Create and manage lease agreements |
| **Payments** | List, Detail, Record | Track and record rent payments |
| **Transactions** | List, Detail, Form | Income and expense tracking |
| **Maintenance** | List, Detail, Form | Maintenance request management |
| **Settings** | More Menu, Settings | App preferences and account |

---

## Need Help?

- **Expo Documentation**: https://docs.expo.dev/
- **React Native Documentation**: https://reactnative.dev/docs/getting-started
- **React Navigation**: https://reactnavigation.org/docs/getting-started

---

## Quick Reference Commands

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web

# Install a new package
npx expo install package-name

# Clear cache
npx expo start -c

# Check for updates
npx expo-doctor

# Build for production
eas build --platform all
```

---

Happy coding! Your LeaseLog mobile app is ready for development.
