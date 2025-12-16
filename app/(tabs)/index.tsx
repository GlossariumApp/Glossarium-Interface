import { Text, View, TextInput, FlatList, TouchableOpacity, StyleSheet, Platform, ScrollView } from 'react-native';
import React, { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Lista de contextos (dicionários)
const CONTEXTOS = [ 
    { id: '1', nome: 'Todos' },
    { id: '2', nome: 'Antiguidade' },
    { id: '3', nome: 'Idade Média' },
    { id: '4', nome: 'Era Colonial' },
    { id: '5', nome: 'Contemporânea' },
];

// Dados mockados para simular a base de termos
const termosMock = [
  { id: 'renascenca-carolingia', titulo: 'Renascença Carolíngia', definicao: 'Período cultural e intelectual no reinado de Carlos Magno.', status: 'Verificado', data: '2023-10-15', contextoId: '2' },
  { id: 'guerras-punicas', titulo: 'Guerras Púnicas', definicao: 'Série de conflitos entre Roma e Cartago (séc. III a.C.).', status: 'Verificado', data: '2023-11-01', contextoId: '3' },
  { id: 'iluminismo-portugues', titulo: 'Iluminismo Português', definicao: 'Movimento de reformas no Reino de Portugal no séc. XVIII.', status: 'Pendente', data: '2023-12-10', contextoId: '5' },
  { id: 'minuscila-carolingia', titulo: 'Minúscula Carolíngia', definicao: 'Tipo de escrita padronizada criada no período Carolíngio.', status: 'Verificado', data: '2024-01-20', contextoId: '4' },
];

export default function HomeScreen() {
  const [busca, setBusca] = useState('');
  const [contextoSelecionado, setContextoSelecionado] = useState('1');
  const router = useRouter();
  
  // Filtra os termos baseados na busca (titulo ou definicao)
  const termosFiltrados = termosMock.filter(t => {
    const correspondeBusca = t.titulo.toLowerCase().includes(busca.toLowerCase()) ||
                            t.definicao.toLowerCase().includes(busca.toLowerCase());
    const correspondeContexto = contextoSelecionado === '1' || t.contextoId === contextoSelecionado;
    return correspondeBusca && correspondeContexto;
});

  // Função de navegação para a tela de detalhes
  const navegarParaDetalhes = (termoId: string) => {
    router.push({
      pathname: '/term/[id]' as any, 
      params: { id: termoId }, 
    });
  };

  const renderItem = ({ item }: { item: typeof termosMock[0] }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      onPress={() => navegarParaDetalhes(item.id)}
    >
      <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{item.titulo}</Text>
          {/* Indicador de Status */}
          <View style={[
              styles.statusBadge,
              { backgroundColor: item.status === 'Verificado' ? '#28a745' : '#ffc107' }
          ]}>
             <Text style={styles.statusText}>{item.status === 'Verificado' ? 'VERIFICADO' : 'PENDENTE'}</Text>
          </View>
      </View>
      <Text style={styles.itemDefinition} numberOfLines={2}>
          {item.definicao}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ 
        title: 'Glossarium', 
        headerShown: true,
        headerStyle: { backgroundColor: '#007bff' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' }
      }} />
      
      <View style={styles.searchBarWrapper}>
        <Ionicons name="search" size={20} color="#6c757d" style={styles.searchIcon} />
        <TextInput
          placeholder="Pesquisar termo ou conceito..."
          value={busca}
          onChangeText={setBusca}
          style={styles.searchInput}
          placeholderTextColor="#6c757d"
        />
      </View>

      <View style={styles.contextFilterContainer}>
        <Text style={styles.contextLabel}>Dicionário:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.contextList}>
            {CONTEXTOS.map((contexto) => (
                <TouchableOpacity
                    key={contexto.id}
                    style={[
                        styles.contextButton,
                        contexto.id === contextoSelecionado && styles.contextButtonActive,
                    ]}
                    onPress={() => setContextoSelecionado(contexto.id)}
                >
                    <Text style={[
                        styles.contextButtonText,
                        contexto.id === contextoSelecionado && styles.contextButtonTextActive,
                    ]}>
                        {contexto.nome}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      {busca === '' ? (
      <View style={styles.historicoContainer}>
          <Text style={styles.historicoTitle}>Últimas Pesquisas</Text>
          <FlatList
              data={termosMock}
              keyExtractor={item => item.titulo.toString()}
              renderItem={({ item }: { item: typeof termosMock[0] }) => (
                  <TouchableOpacity 
                      style={styles.historicoItem}
                      onPress={() => setBusca(item.titulo)}
                  >
                      <Ionicons name="time-outline" size={16} color="#6c757d" style={{ marginRight: 5 }}/>
                      <Text style={styles.historicoText}>{item.titulo} </Text>
                      <Text style={styles.historicoContexto}>({item.contextoId})</Text>
                  </TouchableOpacity>
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 5 }}
          />
      </View>
      ) : (
          <View style={{ height: 10 }} /> 
      )}
      <FlatList
        data={termosFiltrados}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
            <Text style={styles.emptyListText}>Nenhum termo encontrado. Tente refinar sua busca.</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    listContent: { padding: 20 },
    searchBarWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 20,
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ced4da',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    searchIcon: {
        paddingLeft: 10,
    },
    searchInput: {
        flex: 1,
        padding: Platform.OS === 'ios' ? 12 : 10,
        fontSize: 16,
        color: '#333',
    },
    itemContainer: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        borderLeftWidth: 5,
        borderLeftColor: '#007bff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2, 
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    itemTitle: { fontWeight: 'bold', fontSize: 18, color: '#333' },
    itemDefinition: { color: '#6c757d', fontSize: 14 },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 5,
    },
    statusText: { 
        fontSize: 10, 
        fontWeight: 'bold', 
        color: 'white' 
    },
    emptyListText: { textAlign: 'center', marginTop: 50, color: '#999' },
    contextFilterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    contextLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginRight: 10,
    },
    contextList: {
        alignItems: 'center',
    },
    contextButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#007bff',
        marginRight: 8,
        backgroundColor: 'white',
    },
    contextButtonActive: {
        backgroundColor: '#007bff',
        borderColor: '#007bff',
    },
    contextButtonText: {
        color: '#007bff',
        fontSize: 14,
    },
    contextButtonTextActive: {
        color: 'white',
        fontWeight: 'bold',
    },
    
    // --- Estilos do Histórico (RF06) ---
    historicoContainer: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#f8f9fa'
    },
    historicoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    historicoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#eee',
    },
    historicoText: {
        fontSize: 14,
        color: '#333',
    },
    historicoContexto: {
        fontSize: 12,
        color: '#6c757d',
    },
    
    // ... e certifique-se de que a FlatList principal use 'resultsList' e 'listContent'
    resultsList: { flex: 1, paddingHorizontal: 20 },
});
