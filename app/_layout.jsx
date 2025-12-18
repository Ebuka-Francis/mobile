import { Slot } from 'expo-router';
import { ClerkProvider } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import SafeScreen from '../components/SafeScreen';

export default function RootLayout() {
   return (
      <ClerkProvider tokenCache={tokenCache}>
         <SafeScreen>
            {/* <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}> */}
            {/* <Stack screenOptions={{ headerShown: false }} />  */}
            {/* <StatusBar style="auto" /> */}
            <Slot />
            {/* </SafeAreaView> */}
         </SafeScreen>
      </ClerkProvider>
   );
}
