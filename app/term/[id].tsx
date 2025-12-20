import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../AuthContext';
import { isTermoFavoritado, toggleFavoritoDB } from '../../mockDatabase';
import { getTermos } from '../../services/termos'; // Alterado: Importamos getTermos (busca) em vez de getTermoById

export default function TermDetailsScreen() {
  // Recuperamos o titulo dos parâmetros
  const { id, period, titulo } = useLocalSearchParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [termo, setTermo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    const loadTermo = async () => {
      try {
        setLoading(true);
        
        const query = (titulo as string) || '';
        const periodo = (period as string) || 'brasil_colonial';


        const resultados = await getTermos(query, periodo);
        
        const data = resultados.find((item: any) => String(item.id) === String(id));

        if (data) {
            const termoMapeado = {
                id: String(data.id),
                titulo: data.word || data.termo || data.titulo || 'Sem Título',
                definicao: data.definition || data.definicao || 'Sem Definição',
                contexto: data.period || data.contexto || '', 
                referencias: data.source ? [data.source] : (data.referencias || []),
                status: data.status || 'Verificado',
            };
            setTermo(termoMapeado);
        } else {
            console.warn('Termo encontrado na busca, mas ID não corresponde.');
            setTermo(null);
        }

      } catch (error) {
        console.error('Erro ao buscar detalhes do termo:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id && titulo) {
        loadTermo();
    }
  }, [id, period, titulo]); // 3. Adicionamos 'period' nas dependências do useEffect

  useFocusEffect(
    useCallback(() => {
        if (isAuthenticated && user && termo) {
            const favoritedStatus = isTermoFavoritado(user.id, termo.id);
            setIsFavorited(favoritedStatus);
        } else {
            setIsFavorited(false);
        }
    }, [user, isAuthenticated, termo]) 
  );

  // Função para simular a sugestão de edição (iria para um formulário de edição)
  const handleSuggestEdit = () => {
      if (!termo) return;
      Alert.alert('Simulação de Edição', `Iniciando sugestão de edição para "${termo.titulo}".`);
  };
  
  const handleToggleFavorite = () => {
    if (!termo) return;

    if (!isAuthenticated || !user) { 
        Alert.alert('Login Necessário', 'Você precisa estar logado para favoritar um termo.', [
            { text: 'Fazer Login', onPress: () => router.push('/modal') },
            { text: 'Cancelar', style: 'cancel' }
        ]);
        return;
    }
    
    const nextState = toggleFavoritoDB(user.id, termo.id);
    setIsFavorited(nextState);

    Alert.alert(
        nextState ? 'Favorito Adicionado' : 'Favorito Removido',
        `O termo "${termo.titulo}" foi ${nextState ? 'adicionado aos' : 'removido dos'} seus favoritos.`
    );
  };

  if (loading) {
      return (
          <View style={[styles.container, styles.center]}>
              <ActivityIndicator size="large" color="#007bff" />
          </View>
      );
  }

  if (!termo) {
      return (
          <View style={[styles.container, styles.center]}>
              <Text>Termo não encontrado ou erro ao carregar.</Text>
              <TouchableOpacity onPress={() => router.back()} style={{marginTop: 20}}>
                  <Text style={{color: '#007bff'}}>Voltar</Text>
              </TouchableOpacity>
          </View>
      );
  }

  const statusColor = termo.status === 'Verificado' ? '#28a745' : '#ffc107';

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen 
        options={{ 
            title: termo.titulo,
            headerRight: () => (
                <View style={styles.headerRightContainer}>
                    {/* Botão Favorito */}
                    <TouchableOpacity onPress={handleToggleFavorite} style={{ marginRight: 10 }}>
                        <Ionicons 
                            // Cor do ícone baseada no estado de favorito
                            name={isFavorited ? "bookmark" : "bookmark-outline"} 
                            size={26} 
                            color={isFavorited ? "#ffc107" : "#6c757d"} 
                        />
                    </TouchableOpacity>

                    {/* Status Badge */}
                    <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                        <Text style={styles.statusText}>{termo.status}</Text>
                    </View>
                </View>
            ),
        }} 
      />
      
      <View style={styles.content}>
        
        {/* Definição */}
        <Text style={styles.sectionTitle}>Definição</Text>
        <Text style={styles.definitionText}>
          {termo.definicao}
        </Text>

        {/* Contexto Histórico */}
        {termo.contexto ? (
             <View>
                <Text style={styles.sectionTitle}>Contexto Histórico</Text>
                <Text style={styles.definitionText}>
                    {termo.contexto}
                </Text>
             </View>
        ) : null}
        
        {/* Referências */}
        <Text style={styles.sectionTitle}>Referências</Text>
        {termo.referencias && termo.referencias.length > 0 ? (
            termo.referencias.map((ref: string, index: number) => (
              <View key={index} style={styles.referenceItem}>
                <Ionicons name="book-outline" size={16} color="#6c757d" />
                <Text style={styles.referenceText}>
                  {ref}
                </Text>
              </View>
            ))
        ) : (
            <Text style={styles.emptyReferenceText}>Nenhuma referência listada.</Text>
        )}

        {/* Ação do Usuário */}
        <TouchableOpacity 
            style={styles.editButton} 
            onPress={handleSuggestEdit}
        >
            <Ionicons name="pencil-outline" size={20} color="#fff" />
            <Text style={styles.editButtonText}>Sugerir Edição</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
      justifyContent: 'center',
      alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007bff',
    marginTop: 20,
    marginBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#eee',
    paddingBottom: 2,
  },
  definitionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 10,
  },
  referenceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
  },
  referenceText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flexShrink: 1, 
  },
  emptyReferenceText: {
      fontSize: 14,
      color: '#999',
      fontStyle: 'italic',
      textAlign: 'center',
      padding: 10
  },
  statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 15,
      marginRight: 10,
  },
  statusText: {
      color: 'white',
      fontSize: 12,
      fontWeight: 'bold',
  },
  editButton: {
    flexDirection: 'row',
    backgroundColor: '#ffc107',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    shadowColor: '#ffc107',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
}
});
