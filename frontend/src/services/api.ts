import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
  Document,
  Video,
  Playbook,
  User,
  LoginCredentials,
  Risk,
  VideoIssue
} from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post<{ user: User; token: string }>('/auth/login', credentials);
    return response.data;
  },

  register: async (data: { email: string; password: string; name: string }) => {
    const response = await api.post<{ user: User; token: string }>('/auth/register', data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },
};

// Documents API
export const documentsAPI = {
  getAll: async (filters?: { status?: string; playbookId?: string }) => {
    const response = await api.get<Document[]>('/documents', { params: filters });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Document>(`/documents/${id}`);
    return response.data;
  },

  upload: async (file: File, playbookId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('playbookId', playbookId);

    const response = await api.post<Document>('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/documents/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Document>(`/documents/${id}/status`, { status });
    return response.data;
  },
};

// Risks API
export const risksAPI = {
  getByDocumentId: async (documentId: string) => {
    const response = await api.get<Risk[]>(`/documents/${documentId}/risks`);
    return response.data;
  },

  submitFeedback: async (riskId: string, feedback: 'approved' | 'rejected') => {
    const response = await api.post<Risk>(`/risks/${riskId}/feedback`, { feedback });
    return response.data;
  },
};

// Videos API
export const videosAPI = {
  getAll: async () => {
    const response = await api.get<Video[]>('/videos');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Video>(`/videos/${id}`);
    return response.data;
  },

  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<Video>('/videos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/videos/${id}`);
  },
};

// Video Issues API
export const videoIssuesAPI = {
  getByVideoId: async (videoId: string) => {
    const response = await api.get<VideoIssue[]>(`/videos/${videoId}/issues`);
    return response.data;
  },
};

// Playbooks API
export const playbooksAPI = {
  getAll: async () => {
    const response = await api.get<Playbook[]>('/playbooks');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Playbook>(`/playbooks/${id}`);
    return response.data;
  },

  create: async (data: Partial<Playbook>) => {
    const response = await api.post<Playbook>('/playbooks', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Playbook>) => {
    const response = await api.patch<Playbook>(`/playbooks/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/playbooks/${id}`);
  },
};

export default api;
