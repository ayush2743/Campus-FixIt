import { Platform } from 'react-native';
import { storage } from './storage';

const getDefaultApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    console.log('Using custom API URL:', process.env.EXPO_PUBLIC_API_URL);
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  console.log('Using IP address for Expo Go: 192.168.0.103:3000');
  return 'http://192.168.0.103:3000';
};

const API_BASE_URL = getDefaultApiUrl();
console.log('API Base URL:', API_BASE_URL);

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: 'ELECTRICAL' | 'WATER' | 'INTERNET' | 'INFRASTRUCTURE';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  image_url?: string;
  remarks?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateIssueRequest {
  title: string;
  description: string;
  category: 'ELECTRICAL' | 'WATER' | 'INTERNET' | 'INFRASTRUCTURE';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  image?: any;
}

export interface UpdateIssueRequest {
  status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  remarks?: string;
}

export interface ProfileData {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  issueCount: number;
}

class ApiService {
  async setAuthToken(token: string) {
    await storage.setToken(token);
  }

  async getStoredToken(): Promise<string | null> {
    return await storage.getToken();
  }

  async clearToken() {
    await storage.clearToken();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await this.getStoredToken();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const isFormData = options.body instanceof FormData;
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const url = `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers: headers as HeadersInit,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      if (error.message && !error.message.includes('Network')) {
        throw error;
      }
      if (error.name === 'TypeError' || error.message?.includes('Network request failed')) {
        const platformTip = Platform.OS === 'android' 
          ? ' Android emulator: use 10.0.2.2:3000. Physical device: use your computer IP address (e.g., 192.168.x.x:3000).'
          : Platform.OS === 'ios'
          ? ' iOS physical device: use your computer IP address instead of localhost.'
          : ' Make sure to use the correct IP address if on a physical device.';
        throw new Error(`Cannot connect to ${API_BASE_URL}.${platformTip} Ensure backend is running.`);
      }
      throw new Error(error.message || 'Network request failed');
    }
  }

  async register(data: RegisterRequest) {
    return this.request<{ message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: LoginRequest) {
    const response = await this.request<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response.token) {
      await this.setAuthToken(response.token);
    }
    return response;
  }

  async createIssue(data: CreateIssueRequest) {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    if (data.priority) {
      formData.append('priority', data.priority);
    }
    if (data.image) {
      const fileUri = typeof data.image === 'string' ? data.image : (data.image.uri || data.image);
      const fileName = fileUri.split('/').pop() || 'photo.jpg';
      const fileType = 'image/jpeg';
      formData.append('image', {
        uri: fileUri,
        type: fileType,
        name: fileName,
      } as any);
    }

    return this.request<{ id: string; status: string }>('/issues', {
      method: 'POST',
      body: formData,
    });
  }

  async getMyIssues(filters?: { status?: string; category?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<Issue[]>(`/issues/my${query}`);
  }

  async getAllIssues() {
    return this.request<Issue[]>('/admin/issues');
  }

  async updateIssue(issueId: string, data: UpdateIssueRequest) {
    return this.request<{ message: string }>(`/admin/issues/${issueId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getProfile() {
    return this.request<ProfileData>('/auth/profile');
  }
}

export const apiService = new ApiService();