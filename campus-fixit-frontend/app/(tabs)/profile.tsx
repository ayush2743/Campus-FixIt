import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, ProfileData } from '../../utils/api';
import { Mail, Shield, CheckCheck, FileText, LogOut } from 'lucide-react-native';
import '../../global.css';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await apiService.getProfile();
      setProfileData(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const getFirstLetter = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-blue-50 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const isAdmin = user?.role === 'admin';
  const displayName = profileData?.name || user?.name || 'User';
  const displayEmail = profileData?.email || user?.email || 'No email';

  return (
    <View className="flex-1 bg-blue-50">
      {/* Header */}
      <View className="bg-blue-600 pt-14 pb-6 px-6">
        <Text className="text-3xl font-bold text-white">Profile</Text>
      </View>

      <View className="p-6">
        {/* Profile Card */}
        <View className="bg-white rounded-lg p-6 mb-5 shadow-sm">
          {/* Logo and Name */}
          <View className="items-center mb-6">
            {/* First Letter Logo */}
            <View className="bg-blue-600 rounded-full w-24 h-24 items-center justify-center mb-4 shadow-md">
              <Text className="text-white font-bold text-4xl">
                {getFirstLetter(displayName)}
              </Text>
            </View>
            
            {/* User Name */}
            <Text className="text-2xl font-bold text-blue-900 mb-1">
              {displayName}
            </Text>
          </View>

          {/* User Details */}
          <View className="border-t border-blue-100 pt-5">
            {/* Email */}
            <View className="flex-row items-center mb-4 bg-blue-50 p-4 rounded-lg">
              <Mail size={20} color="#2563eb" />
              <View className="ml-3 flex-1">
                <Text className="text-blue-500 text-xs mb-1">Email</Text>
                <Text className="text-blue-900 font-medium">
                  {displayEmail}
                </Text>
              </View>
            </View>

            {/* Role */}
            <View className="flex-row items-center mb-4 bg-blue-50 p-4 rounded-lg">
              <Shield size={20} color="#2563eb" />
              <View className="ml-3 flex-1">
                <Text className="text-blue-500 text-xs mb-1">Role</Text>
                <Text className="text-blue-900 font-medium capitalize">
                  {user?.role || 'Unknown'}
                </Text>
              </View>
            </View>

            {/* Issue Stats */}
            <View className="flex-row items-center bg-blue-50 p-4 rounded-lg">
              {isAdmin ? (
                <CheckCheck size={20} color="#2563eb" />
              ) : (
                <FileText size={20} color="#2563eb" />
              )}
              <View className="ml-3 flex-1">
                <Text className="text-blue-500 text-xs mb-1">
                  {isAdmin ? 'Total Issues Resolved' : 'Total Issues Created'}
                </Text>
                <Text className="text-blue-900 font-bold text-xl">
                  {profileData?.issueCount || 0}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          className="bg-red-500 rounded-lg py-4 items-center shadow-sm mb-6"
          onPress={handleLogout}
        >
          <View className="flex-row items-center">
            <LogOut size={20} color="white" />
            <Text className="text-white font-bold text-lg ml-2">Logout</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}