import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import '../global.css';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const { login, register } = useAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (isRegister && !name) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    setIsLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-blue-50 justify-center px-6">
      <View className="mb-8">
        <Text className="text-4xl font-bold text-blue-600 mb-2">Campus FixIt</Text>
        <Text className="text-lg text-blue-400">Issue Reporting System</Text>
      </View>

      <View className="bg-white rounded-2xl p-6 shadow-lg">
        <Text className="text-2xl font-bold text-blue-700 mb-6 text-center">
          {isRegister ? 'Create Account' : 'Login'}
        </Text>

        {isRegister && (
          <View className="mb-4">
            <Text className="text-blue-700 font-medium mb-2">Name</Text>
            <TextInput
              className="border border-blue-200 rounded-lg px-4 py-3 bg-blue-50 text-blue-900"
              placeholder="Enter your name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>
        )}

        <View className="mb-4">
          <Text className="text-blue-700 font-medium mb-2">Email</Text>
          <TextInput
            className="border border-blue-200 rounded-lg px-4 py-3 bg-blue-50 text-blue-900"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View className="mb-6">
          <Text className="text-blue-700 font-medium mb-2">Password</Text>
          <TextInput
            className="border border-blue-200 rounded-lg px-4 py-3 bg-blue-50 text-blue-900"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity
          className="bg-blue-600 rounded-lg py-4 items-center mb-4"
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">
              {isRegister ? 'Register' : 'Login'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsRegister(!isRegister)}
          className="items-center"
        >
          <Text className="text-blue-600">
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}