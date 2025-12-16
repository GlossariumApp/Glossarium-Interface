import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import React, { useState, useCallback } from 'react';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../AuthContext'; 

// Simula a tabela 'favoritos'
const favoritosDB: { [userId: string]: string[] } = {
    'user-id-456': ['guerras-punicas'], 
    'admin-id-123': ['renascenca-carolingia', 'iluminismo-portugues'],
};

// Simula o termo, pois só temos o ID (baseado no MOCK do index.tsx)
const TERMOS_MOCK_ALL = [
    { id: 'renascenca-carolingia', titulo: 'Renascença Carolíngia', definicao: 'Período cultural e intelectual no reinado de Carlos Magno.', status: 'Verificado' },
    { id: 'guerras-punicas', titulo: 'Guerras Púnicas', definicao: 'Série de conflitos entre Roma e Cartago (séc. III a.C.).', status: 'Verificado' },
    { id: 'iluminismo-portugues', titulo: 'Iluminismo Português', definicao: 'Movimento de reformas no Reino de Portugal no séc. XVIII.', status: 'Pendente' },
    { id: 'minuscila-carolingia', titulo: 'Minúscula Carolíngia', definicao: 'Tipo de escrita padronizada.', status: 'Verificado' },
];

export default function ProfileScreen() {
  // Simulação de autenticação com useState
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  // Mock de contribuições pendentes para o supervisor
  const termosPendentes = [
      { id: 'iluminismo-portugues', titulo: 'Iluminismo Português', contributor: 'Maria S.' },
      { id: 'guerra-dos-cem-anos', titulo: 'Guerra dos Cem Anos', contributor: 'João P.' },
  ];
  
  // Mock de edições sugeridas
  const edicoesPendentes = 5;
 
  const [favoriteTerms, setFavoriteTerms] = useState<typeof TERMOS_MOCK_ALL>([]);

  useFocusEffect(
        useCallback(() => {
            // Verifica se o usuário está logado
            if (isAuthenticated && user) {
                // Pega os IDs dos favoritos do DB mockado
                const idsFavoritados = favoritosDB[user.id] || [];
                // Filtra a lista completa de termos
                const terms = TERMOS_MOCK_ALL.filter(termo => idsFavoritados.includes(termo.id));
                // Atualiza o estado local
                setFavoriteTerms(terms);
            } else {
                // Se o usuário deslogou, limpa a lista
                setFavoriteTerms([]);
            }
        }, [user, isAuthenticated]) // Roda de novo se o usuário mudar
    );

  const handleLogout = () => {
    logout(); 
    Alert.alert('Deslogado', 'Sua sessão foi encerrada.');
  };

  const handleReviewPress = (id: string) => {
      // Navega para a tela de revisão
      router.push(`/review/${id}`);
  };


// --- Renderização de Componentes ---
if (!isAuthenticated) {
    return (
        <View style={[styles.container, styles.centerScreen]}>
            <Stack.Screen options={{ title: 'Login Necessário' }} />
            <Text style={styles.title}>Bem-vindo ao Glossarium</Text>
            <Text style={styles.subtitle}>
                Faça login para gerenciar suas contribuições e favoritos.
            </Text>
            {/* Chama a navegação (router.push) diretamente */}
            <TouchableOpacity 
                // Chamada direta para abrir o modal de Login/Cadastro
                onPress={() => router.push('/modal')} 
                style={styles.loginButton}
            >
                <Text style={styles.loginButtonText}>Login / Cadastro</Text>
            </TouchableOpacity>
        </View>
    );
}

return (
    <ScrollView style={styles.container}>
        <Stack.Screen options={{ title: 'Seu Perfil' }} />

        {/* Cartão de Perfil */}
        <View style={styles.profileCard}>
            <Ionicons name="person-circle" size={80} color="#007bff" />
            {/* Dados vindos do user do contexto */}
            <Text style={styles.profileName}>{user!.nome}</Text> 
            <Text style={styles.profileEmail}>{user!.email}</Text>
            {/* Usando a chave 'ranking' do objeto user */}
            <View style={styles.rankingBadge}>
                <Text style={styles.rankingText}>Ranking: {user!.ranking} pts</Text>
            </View>
            <TouchableOpacity onPress={logout} style={styles.logoutButton}>
              {/* Adicione um estilo in-line para dar espaço ao ícone */}
              <Ionicons name="log-out-outline" size={20} color="white" style={{ marginRight: 8 }} /> 
              <Text style={styles.logoutButtonText}>Sair</Text>
            </TouchableOpacity>
        </View>

        {/* Opções de Administrador (Visível apenas se user.isAdmin for verdadeiro, ou seja, ele é admin) */}
        {user!.isAdmin && (
            <View style={styles.adminPanel}>
                <Text style={styles.adminTitle}>Painel do Supervisor</Text>
                <TouchableOpacity 
                    style={styles.adminButton} 
                    onPress={() => handleReviewPress(termosPendentes[0].id)} // Linka para o primeiro termo pendente
                >
                    <Ionicons name="git-pull-request-outline" size={20} color="#007bff" />
                    <Text style={styles.adminButtonText}>Revisar Contribuições ({termosPendentes.length} Pendentes)</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.adminButton} onPress={() => Alert.alert('Simulação', 'Gerenciamento de Termos (UC-011/UC-012)')}>
                    <Ionicons name="add-circle-outline" size={20} color="#28a745" />
                    <Text style={styles.adminButtonText}>Inserir/Modificar Termos</Text>
                </TouchableOpacity>
            </View>
        )}

        {/* Seção de Favoritos */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Meus Termos Favoritos</Text>
            {favoriteTerms.length > 0 ? ( 
                favoriteTerms.map(termo => ( 
                    <TouchableOpacity 
                        key={termo.id} 
                        style={styles.favoriteItem}
                        onPress={() => router.push({ pathname: '/term/[id]' as any, params: { id: termo.id } })}
                    >
                        <Ionicons name="bookmark" size={18} color="#ffc107" />
                        <Text style={styles.favoriteText}>{termo.titulo}</Text>
                        <Ionicons name="chevron-forward" size={16} color="#ccc" />
                    </TouchableOpacity>
                ))
            ) : (
                <Text style={styles.emptyText}>Nenhum termo favoritado ainda. Marque um na tela de detalhes!</Text>
            )}
        </View>
        
        {/* Histórico de Contribuições */}
         <View style={styles.section}>
            <Text style={styles.sectionTitle}>Minhas Contribuições</Text>
            <Text style={styles.emptyText}>Você pode ver o status dos termos que submeteu aqui.</Text>
            <Text style={styles.emptyText}>Status do seu ranking: {user!.ranking} pts</Text>
        </View>

    </ScrollView>
);
  
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f4f4' },
    centerScreen: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, flex: 1 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
    subtitle: { fontSize: 16, color: '#6c757d', textAlign: 'center', marginVertical: 15 },
    
    // Botão de Login (Quando deslogado)
    loginButton: {
        backgroundColor: '#007bff',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
    },
    loginButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },

    // --- Estilos do Perfil Logado ---
    profileCard: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        marginBottom: 20,
    },
    profileName: { fontSize: 22, fontWeight: 'bold', marginTop: 10, color: '#333' },
    profileEmail: { fontSize: 14, color: '#6c757d', marginBottom: 10 },
    
    // Ranking 
    rankingBadge: {
        backgroundColor: '#28a745',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 20,
        marginTop: 10,
    },
    rankingText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center', 
        justifyContent: 'center', 
        marginTop: 25,
        paddingVertical: 12, 
        paddingHorizontal: 25, 
        backgroundColor: '#dc3545', 
        borderRadius: 8,
        shadowColor: '#dc3545',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 3,
    },
    logoutButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16, },

    // --- Estilos do Painel Admin ---
    adminPanel: {
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 15,
        backgroundColor: '#fff',
        borderRadius: 10,
        borderLeftWidth: 5,
        borderLeftColor: '#ffc107',
    },
    adminTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#ffc107' },
    adminButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    adminButtonText: { marginLeft: 10, fontSize: 16, color: '#333' },

    // --- Estilos da Seção Favoritos ---
    section: {
        marginHorizontal: 20,
        marginBottom: 30,
    },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
    favoriteItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        borderLeftWidth: 3,
        borderLeftColor: '#ffc107', 
    },
    favoriteText: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },
    emptyText: { color: '#6c757d', fontStyle: 'italic', textAlign: 'center', padding: 10 }
});
