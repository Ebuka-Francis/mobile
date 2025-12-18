import {
   View,
   Text,
   Alert,
   KeyboardAvoidingView,
   Platform,
   ScrollView,
   TextInput,
   TouchableOpacity,
   Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSignIn } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { authStyles } from '../../assets/styles/auth.styles';
import { COLORS } from '../../constants/colors';

const SignInScreen = () => {
   const router = useRouter();

   const { signIn, setActive, isLoaded } = useSignIn();

   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [loading, setLoading] = useState(false);

   const handleSignin = async () => {
      if (!email || !password) {
         Alert.alert('Error', 'Please fill in all fields ');
         return;
      }

      if (!isLoaded) return;

      setLoading(true);
      try {
         const signInAttempt = await signIn.create({
            identifier: email,
            password,
         });

         if (signInAttempt.status === 'complete') {
            await setActive({ session: signInAttempt.createdSessionId });
         } else {
            Alert.alert('Error', 'sign in failed please try again ');
            console.error(JSON.stringify(signInAttempt, null, 2));
         }
      } catch (err) {
         Alert.alert('Error', err.errors?.[0]?.message || 'Sign in failed');
         console.error(JSON.stringify(err, null, 2));
      } finally {
         setLoading(false);
      }
   };

   return (
      <View style={authStyles.container}>
         <KeyboardAvoidingView
            style={authStyles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
         >
            <ScrollView
               contentContainerStyle={authStyles.scrollContent}
               showsVerticalScrollIndicator={false}
            >
               <View style={authStyles.imageContainer}>
                  <Image
                     source={require('../../assets/images/i1.png')}
                     style={authStyles.image}
                     // contentFit="contain"
                     resizeMode="contain"
                  />
               </View>
               <Text style={authStyles.title}>Welcome Back</Text>

               {/* FROM CONTAINER  */}
               <View style={authStyles.formContainer}>
                  <View style={authStyles.inputContainer}>
                     <TextInput
                        style={authStyles.textInput}
                        placeholder="Enter Email"
                        placeholderTextColor={COLORS.textLight}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                     />
                  </View>
                  {/* PASSWORD INPUT  */}
                  <View style={authStyles.inputContainer}>
                     <TextInput
                        style={authStyles.textInput}
                        placeholder="Enter a Password"
                        placeholderTextColor={COLORS.textLight}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                     />
                     <TouchableOpacity
                        style={authStyles.eyeButton}
                        onPress={() => setShowPassword(!showPassword)}
                     >
                        <Ionicons
                           name={
                              showPassword ? 'eye-outline' : 'eye-off-outline'
                           }
                           size={20}
                           color={COLORS.textLight}
                        />
                     </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                     style={[
                        authStyles.authButton,
                        loading && authStyles.buttonDisabled,
                     ]}
                     onPress={handleSignin}
                     disabled={loading}
                     activeOpacity={0.8}
                  >
                     <Text style={authStyles.buttonText}>
                        {loading ? 'Signing in...' : 'Sign In'}
                     </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                     style={authStyles.linkContainer}
                     onPress={() => router.push('/(auth)/sign_up')}
                  >
                     <Text style={authStyles.linkText}>
                        {' '}
                        Don&apos;t have an account{' '}
                        <Text style={authStyles.link}>Sign Up</Text>{' '}
                     </Text>
                  </TouchableOpacity>
               </View>
            </ScrollView>
         </KeyboardAvoidingView>
      </View>
   );
};

export default SignInScreen;
