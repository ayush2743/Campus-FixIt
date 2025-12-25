import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { apiService, Issue } from '../../utils/api';
import { FileText } from 'lucide-react-native';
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

export default function MyIssuesScreen() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const router = useRouter();

  useEffect(() => {
    loadIssues();
  }, [statusFilter, categoryFilter]);

  const loadIssues = async () => {
    try {
      const filters: any = {};
      if (statusFilter !== 'ALL') filters.status = statusFilter;
      if (categoryFilter !== 'ALL') filters.category = categoryFilter;
      const data = await apiService.getMyIssues(filters);
      setIssues(data);
    } catch (error: any) {
      console.error('Failed to load issues:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadIssues();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const renderIssue = ({ item }: { item: Issue }) => (
    <TouchableOpacity
      className="bg-white rounded-lg p-4 mb-3 mx-4 shadow-sm border border-blue-100"
      onPress={() => router.push(`/issue-detail/${item.id}`)}
    >
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-lg font-bold text-blue-900 flex-1" numberOfLines={1}>
          {item.title}
        </Text>
        <View className={`px-2 py-1 rounded ${statusColors[item.status]}`}>
          <Text className="text-xs font-semibold">{item.status}</Text>
        </View>
      </View>
      <Text className="text-blue-600 text-sm mb-3" numberOfLines={2}>
        {item.description}
      </Text>
      <View className="flex-row justify-between items-center">
        <View className={`px-2 py-1 rounded ${categoryColors[item.category]}`}>
          <Text className="text-xs font-semibold">{item.category}</Text>
        </View>
        <Text className="text-blue-400 text-xs">{formatDate(item.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && !refreshing) {
    return (
      <View className="flex-1 bg-blue-50 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-blue-50">
      {/* Header */}
      <View className="bg-blue-600 pt-14 pb-6 px-6">
        <Text className="text-3xl font-bold text-white">My Issues</Text>
      </View>

      {/* Filters Section */}
      <View className="bg-white px-6 py-5 border-b border-blue-100">
        {/* Status Filter */}
        <View className="mb-5">
          <Text className="text-blue-900 font-semibold text-sm mb-3">Status</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => (
              <TouchableOpacity
                key={status}
                className={`px-4 py-2.5 rounded-full mr-3 ${
                  statusFilter === status ? 'bg-blue-600' : 'bg-blue-50 border border-blue-200'
                }`}
                onPress={() => setStatusFilter(status)}
              >
                <Text
                  className={`text-sm font-semibold ${
                    statusFilter === status ? 'text-white' : 'text-blue-700'
                  }`}
                >
                  {status.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Category Filter */}
        <View className="mb-0">
          <Text className="text-blue-900 font-semibold text-sm mb-3">Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['ALL', 'ELECTRICAL', 'WATER', 'INTERNET', 'INFRASTRUCTURE'].map((category) => (
              <TouchableOpacity
                key={category}
                className={`px-4 py-2.5 rounded-full mr-3 ${
                  categoryFilter === category ? 'bg-blue-600' : 'bg-blue-50 border border-blue-200'
                }`}
                onPress={() => setCategoryFilter(category)}
              >
                <Text
                  className={`text-sm font-semibold ${
                    categoryFilter === category ? 'text-white' : 'text-blue-700'
                  }`}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Issues List */}
      {issues.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <FileText size={64} color="#93c5fd" />
          <Text className="text-blue-400 text-lg mt-4 text-center">
            No issues found
          </Text>
        </View>
      ) : (
        <FlatList
          data={issues}
          renderItem={renderIssue}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 16, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />
          }
        />
      )}
    </View>
  );
}