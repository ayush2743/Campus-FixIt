import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { apiService } from '../../utils/api';
import { Camera, X } from 'lucide-react-native';
import '../../global.css';

const CATEGORIES = ['ELECTRICAL', 'WATER', 'INTERNET', 'INFRASTRUCTURE'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;

export default function CreateIssueScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('ELECTRICAL');
  const [priority, setPriority] = useState<typeof PRIORITIES[number]>('MEDIUM');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need camera roll permissions to add images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert('Error', 'Please fill in title and description');
      return;
    }

    setIsLoading(true);
    try {
      await apiService.createIssue({
        title,
        description,
        category,
        priority,
        image: image || undefined,
      });
      Alert.alert('Success', 'Issue created successfully', [
        { text: 'OK', onPress: () => router.push('/(tabs)') },
      ]);
      setTitle('');
      setDescription('');
      setImage(null);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create issue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-blue-50">
      <View className="bg-blue-600 pt-14 pb-5 px-5">
        <Text className="text-3xl font-bold text-white">Create Issue</Text>
      </View>

      <View className="p-5">
        <View className="mb-4">
          <Text className="text-blue-700 font-semibold mb-2">Title</Text>
          <TextInput
            className="bg-white border border-blue-200 rounded-lg px-4 py-3 text-blue-900"
            placeholder="Enter issue title"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View className="mb-4">
          <Text className="text-blue-700 font-semibold mb-2">Description</Text>
          <TextInput
            className="bg-white border border-blue-200 rounded-lg px-4 py-3 text-blue-900 h-32"
            placeholder="Describe the issue in detail"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View className="mb-4">
          <Text className="text-blue-700 font-semibold mb-2">Category</Text>
          <View className="flex-row flex-wrap">
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                className={`px-4 py-2 rounded-lg mr-2 mb-2 ${
                  category === cat ? 'bg-blue-600' : 'bg-white border border-blue-200'
                }`}
                onPress={() => setCategory(cat)}
              >
                <Text
                  className={`font-semibold ${
                    category === cat ? 'text-white' : 'text-blue-700'
                  }`}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-blue-700 font-semibold mb-2">Photo (Optional)</Text>
          {image ? (
            <View className="relative">
              <Image source={{ uri: image }} className="w-full h-48 rounded-lg mb-2" />
              <TouchableOpacity
                className="absolute top-2 right-2 bg-red-500 rounded-full p-2"
                onPress={() => setImage(null)}
              >
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              className="bg-white border-2 border-dashed border-blue-300 rounded-lg p-8 items-center"
              onPress={pickImage}
            >
              <Camera size={32} color="#3b82f6" />
              <Text className="text-blue-600 mt-2">Add Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          className="bg-blue-600 rounded-lg py-4 items-center"
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Submit Issue</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}