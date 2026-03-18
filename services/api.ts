import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {
    CreateEntryPayload,
    LoginResponse,
    Period,
    SearchResponse,
    Suggestion
} from './types';

//const API_URL = 'http://localhost:80/api';
const API_URL = 'http://glossarium-server-xt13x1-7ea21f-165-232-154-122.traefik.me/api/';
//const API_URL = 'http://10.0.2.2:80/api'; 

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('auth_token'); 
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    async login(name: string, password: string): Promise<LoginResponse> {
        const response = await api.post<LoginResponse>('/login', { name, password });
        
        if (response.data.access_token) {
            await AsyncStorage.setItem('auth_token', response.data.access_token);
        }
        return response.data;
    },

    async logout(): Promise<void> {
        await api.post('/logout');
        await AsyncStorage.removeItem('auth_token');
    },

    async getUser(): Promise<any> {
        const response = await api.get('/user');
        return response.data;
    }
};

export const searchService = {
    async search(query: string, period: Period): Promise<SearchResponse> {
        const response = await api.get<SearchResponse>('/search', {
            params: { query, period }
        });
        return response.data;
    }
};

export const suggestionService = {
    async create(data: CreateEntryPayload): Promise<Suggestion> {
        const response = await api.post<{ data: Suggestion }>('/suggestions', data);
        return response.data.data;
    },

    async getAll(status: 'pending' | 'approved' | 'rejected' = 'pending'): Promise<Suggestion[]> {
        const response = await api.get<Suggestion[]>('/admin/suggestions', {
            params: { status }
        });
        return response.data;
    },
    
    async approve(id: number): Promise<void> {
        await api.post(`/admin/suggestions/${id}/approve`);
    }
};

export const adminService = {
    async createEntry(data: CreateEntryPayload): Promise<void> {
        await api.post('/admin/entry', data);
    }
};

export default api;