import api from './api';
import { Termo } from './types';

export const getTermos = async (query: string = '', period: string = 'brasil_colonial'): Promise<Termo[]> => {
  try {
    const response = await api.get('/search', {
        params: { 
            query: query, 
            period: period 
        }
    });
    
    return response.data.results || [];
  } catch (error) {
    console.error('Erro ao buscar termos:', error);
    throw error;
  }
};

export const getTermoById = async (id: string, period: string): Promise<Termo> => {
  try {
    // Envia o period como query param: /search/123?period=brasil_colonial
    const response = await api.get<Termo>(`/search/${id}`, {
        params: { period }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar termo:', error);
    throw error;
  }
};