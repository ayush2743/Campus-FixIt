import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { apiService, Issue } from '../../utils/api';
import { ListX, Filter } from 'lucide-react-native';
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

const priorityOrder: Record<string, number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export default function AllIssuesScreen() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const router = useRouter();

  useEffect(() => {
    loadIssues();
  }, [statusFilter, categoryFilter]);

  const loadIssues = async () => {
    try {
      const data = isAdmin ? await apiService.getAllIssues() : await apiService.getMyIssues();
      let filtered = data;
      
      if (statusFilter !== 'ALL') {
        filtered = filtered.filter((issue) => issue.status === statusFilter);
      }
      
      if (categoryFilter !== 'ALL') {
        filtered = filtered.filter((issue) => issue.category === categoryFilter);
      }
      
      // Sort by priority for admin (high to low)
      if (isAdmin) {
        filtered.sort((a, b) => {
          const priorityA = priorityOrder[a.priority || 'LOW'] || 0;
          const priorityB = priorityOrder[b.priority || 'LOW'] || 0;
          return priorityB - priorityA;
        });
      }
      
      setIssues(filtered);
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
      className="bg-white rounded-lg p-4 mb-3 mx-5 shadow-sm border border-blue-100"
      onPress={() => router.push(isAdmin ? `/admin-issue-detail/${item.id}` : `/issue-detail/${item.id}`)}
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
        <View className="flex-row items-center">
          <View className={`px-2 py-1 rounded ${categoryColors[item.category]}`}>
            <Text className="text-xs font-semibold">{item.category}</Text>
          </View>
          {isAdmin && item.priority && (
            <View className="px-2 py-1 rounded bg-blue-100 ml-2">
              <Text className="text-xs font-semibold text-blue-700">{item.priority}</Text>
            </View>
          )}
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
        <Text className="text-3xl font-bold text-white">All Issues</Text>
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
        <View className={isAdmin ? 'mb-3' : 'mb-0'}>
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

        {/* Sort by Priority info (Admin only) */}
        {isAdmin && (
          <View className="mt-4 pt-4 border-t border-blue-100 flex-row items-center bg-blue-50 px-3 py-2.5 rounded-lg">
            <Filter size={16} color="#2563eb" />
            <Text className="text-blue-700 text-sm font-medium ml-2">Sorted by Priority (High to Low)</Text>
          </View>
        )}
      </View>

      {/* Issues List */}
      {issues.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <ListX size={64} color="#93c5fd" />
          <Text className="text-blue-400 text-lg mt-4 text-center">No issues found</Text>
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