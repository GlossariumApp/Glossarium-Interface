export type Period = 'brasil_colonial' | 'brasil_imperial';

export interface User {
    id: number;
    name: string;
    role: 'admin' | 'usuario';
    created_at?: string;
    updated_at?: string;
}

export interface LoginResponse {
    ok: boolean;
    access_token: string;
    token_type: string;
    user: User;
}

export interface Suggestion {
    id: number;
    user_id: number;
    word: string;
    definition: string;
    source: string;
    period: Period;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
    updated_at: string;
    user?: User; 
}

export interface SearchResult {
    id: number;
    word: string;
    definition: string;
    source: string;
    period: string;
}

export interface SearchResponse {
    query: string;
    period: string;
    results: SearchResult[];
}

export interface CreateEntryPayload {
    word: string;
    definition: string;
    source: string;
    period: Period;
}

export interface Termo {
    id: number | string;
    termo: string;
    definicao: string;
    exemplo?: string;
}