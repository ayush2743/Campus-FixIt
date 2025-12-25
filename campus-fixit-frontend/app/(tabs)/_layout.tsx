import { Tabs } from 'expo-router';
import { ListTodo, PlusCircle, User } from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';

export default function TabLayout() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#93c5fd',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e0e7ff',
          paddingTop: 10,
          paddingBottom: 20,
        },
      }}
    >
      <Tabs.Screen
        name="all-issues"
        options={{
          title: 'All Issues',
          tabBarIcon: ({ color, size }) => (
            <ListTodo size={size} color={color} />
          ),
        }}
      />
      
      {!isAdmin && (
        <Tabs.Screen
          name="create"
          options={{
            title: 'Create Issue',
            tabBarIcon: ({ color, size }) => (
              <PlusCircle size={size} color={color} />
            ),
          }}
        />
      )}

      {isAdmin && (
        <Tabs.Screen
          name="create"
          options={{
            href: null,
          }}
        />
      )}

      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <User size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}