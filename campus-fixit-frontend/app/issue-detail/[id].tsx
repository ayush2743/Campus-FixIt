import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiService, Issue } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import '../../global.css';

const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  RESOLVED: 'bg-green-100 text-green-700',
};

const categoryColors: Record<string, string> = {
  ELECTRICAL: 'bg-orange-100 text-orange-700',
  WATER: 'bg-cyan-100 text-cyan-700',
  INTERNET: 'bg-purple-100 text-purple-700',
  INFRASTRUCTURE: 'bg-gray-100 text-gray-700',
};

export default function IssueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadIssue();
  }, [id]);

  const loadIssue = async () => {
    try {
      const issues = await apiService.getMyIssues();
      const foundIssue = issues.find((i) => i.id === id);
      setIssue(foundIssue || null);
    } catch (error) {
      console.error('Failed to load issue:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-blue-50 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!issue) {
    return (
      <View className="flex-1 bg-blue-50 justify-center items-center px-4">
        <Text className="text-blue-400 text-lg">Issue not found</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-blue-50">
      {/* Header */}
      <View className="bg-blue-600 pt-14 pb-5 px-5">
        <Text className="text-3xl font-bold text-white">Issue Detail</Text>
      </View>

      <View className="p-5">
        <View className="bg-white rounded-lg p-5 mb-4 shadow-sm">
          {/* Issue Title */}
          <Text className="text-2xl font-bold text-blue-900 mb-4">{issue.title}</Text>

          {/* Description */}
          <View className="mb-4">
            <Text className="text-blue-700 font-semibold text-base mb-2">Description</Text>
            <Text className="text-blue-900 text-base leading-6">{issue.description}</Text>
          </View>

          {/* Category and Status Row */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1 mr-2">
              <Text className="text-blue-700 font-semibold text-sm mb-2">Category</Text>
              <View className={`px-3 py-2 rounded-lg ${categoryColors[issue.category]} self-start`}>
                <Text className="text-sm font-semibold">{issue.category}</Text>
              </View>
            </View>
            <View className="flex-1 ml-2 items-end">
              <Text className="text-blue-700 font-semibold text-sm mb-2">Status</Text>
              <View className={`px-3 py-2 rounded-lg ${statusColors[issue.status]}`}>
                <Text className="text-sm font-semibold">{issue.status.replace('_', ' ')}</Text>
              </View>
            </View>
          </View>

          {/* Image if available */}
          {issue.image_url && (
            <View className="mb-4">
              <Text className="text-blue-700 font-semibold text-base mb-2">Photo</Text>
              <Image
                source={{ uri: issue.image_url }}
                className="w-full h-64 rounded-lg"
                resizeMode="cover"
              />
            </View>
          )}

          {/* Admin Remarks */}
          {issue.remarks && (
            <View className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <Text className="text-yellow-800 font-semibold text-base mb-2">Admin Remarks</Text>
              <Text className="text-yellow-900 text-base leading-6">{issue.remarks}</Text>
            </View>
          )}

          {/* Dates */}
          <View className="border-t border-blue-100 pt-4">
            <View className="flex-row justify-between mb-2">
              <Text className="text-blue-600 font-medium text-sm">Created</Text>
              <Text className="text-blue-900 text-sm">{formatDate(issue.created_at)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-blue-600 font-medium text-sm">Last Updated</Text>
              <Text className="text-blue-900 text-sm">{formatDate(issue.updated_at)}</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}