import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAuth} from '../../AuthContext';
import { getTermoById, isTermoFavoritado, toggleFavoritoDB } from '../../mockDatabase';

export default function TermDetailsScreen() {
  const { id } = useLocalSearchParams();
  const termo = getTermoById(id as string);
  const router = useRouter();

  const { user, isAuthenticated } = useAuth();

  const [isFavorited, setIsFavorited] = useState(false);
  useFocusEffect(
    useCallback(() => {
        // Roda toda vez que o usuário navega para esta tela
        if (isAuthenticated && user) {
            const favoritedStatus = isTermoFavoritado(user.id, termo.id);
            setIsFavorited(favoritedStatus);
        } else {
            // Se o usuário deslogou enquanto estava fora, reseta o botão
            setIsFavorited(false);
        }
        
        // A função de retorno (cleanup) não é necessária aqui
    }, [user, isAuthenticated, termo.id]) // Dependências que disparam a re-verificação
);
  // Função para simular a sugestão de edição (iria para um formulário de edição)
  const handleSuggestEdit = () => {
      Alert.alert('Simulação de Edição', `Iniciando sugestão de edição para "${termo.titulo}". Você seria redirecionado para um formulário pré-preenchido.`);
      // Ex: router.push(`/edit-term/${id}`);
  };
  
  const statusColor = termo.status === 'Verificado' ? '#28a745' : '#ffc107';

const handleToggleFavorite = () => {
  if (!isAuthenticated || !user) { // Verificação completa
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
        {termo.contexto && (
             <View>
                <Text style={styles.sectionTitle}>Contexto Histórico</Text>
                <Text style={styles.definitionText}>
                    {termo.contexto}
                </Text>
             </View>
        )}
        
        {/* Referências */}
        <Text style={styles.sectionTitle}>Referências</Text>
        {termo.referencias.length > 0 ? (
            termo.referencias.map((ref, index) => (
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
