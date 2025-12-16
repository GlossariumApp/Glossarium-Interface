import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../AuthContext';

// Mock de dados da contribuição pendente (simulando que buscamos os dados para revisão)
const getPendingTermo = (id: string) => {
    return {
        id: id,
        titulo: 'Iluminismo Português',
        definicao: 'Movimento de pensamento reformista que se desenvolveu em Portugal durante o século XVIII, sob forte influência da filosofia das luzes europeia.',
        contexto: 'Ligado principalmente às reformas pombalinas após o terremoto de 1755, visando modernizar a economia e a educação.',
        referencias: [
            'SARAIVA, José Hermano. História Concisa de Portugal. Lisboa: Publicações Europa-América, 1999.',
        ],
        contribuinte: 'Maria S. (ID: 9876)',
        dataSubmissao: '10/Dez/2023',
    };
};


export default function ReviewScreen() {
  const { id } = useLocalSearchParams();
  const termo = getPendingTermo(id as string);
  const router = useRouter();

  const { user, isAuthenticated } = useAuth();

  // Verifica se o usuário é um Supervisor
  if (!isAuthenticated || !user?.isAdmin) {
      return (
          <View style={styles.permissionDeniedContainer}>
              <Ionicons name="lock-closed-outline" size={80} color="#dc3545" />
              <Text style={styles.permissionDeniedTitle}>Acesso Restrito</Text>
              <Text style={styles.permissionDeniedText}>
                  Apenas Supervisores (Administradores) têm permissão para revisar contribuições.
              </Text>
              <TouchableOpacity onPress={() => router.replace('/(tabs)/profile')} style={styles.backButton}>
                  <Text style={styles.backButtonText}>Voltar ao Perfil</Text>
              </TouchableOpacity>
          </View>
      );
  }

  // Função para simular a aprovação
  const handleApprove = () => {
      Alert.alert(
          'Aprovar Termo',
          `Confirma a aprovação de "${termo.titulo}"? Ele será publicado imediatamente.`,
          [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Aprovar', onPress: () => {
                  console.log(`Termo ${termo.id} aprovado.`);
                  Alert.alert('Sucesso', 'Termo Aprovado e Publicado!');
                  router.replace('/(tabs)/profile'); // Volta para o painel
              }, style: 'destructive' },
          ]
      );
  };
  
  // Função para simular a rejeição
  const handleReject = () => {
      // No app final, abriria um modal para o supervisor digitar o motivo da rejeição
      Alert.alert(
          'Rejeitar Termo',
          `Confirma a rejeição de "${termo.titulo}"? O contribuinte será notificado.`,
          [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Rejeitar', onPress: () => {
                  console.log(`Termo ${termo.id} rejeitado.`);
                  Alert.alert('Rejeitado', 'Termo Rejeitado com sucesso.');
                  router.replace('/(tabs)/profile'); 
              }, style: 'default' },
          ]
      );
  };
  
  // Função para simular a edição antes de aprovar
  const handleEdit = () => {
      Alert.alert('Em Desenvolvimento', 'A funcionalidade de Edição em Tempo Real está pendente. Por favor, rejeite e peça ao usuário para corrigir, ou use uma ferramenta de back-end.');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: `Revisão: ${termo.titulo}`,
        }} 
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.infoCard}>
            <Text style={styles.infoText}>Contribuinte: <Text style={styles.infoDetail}>{termo.contribuinte}</Text></Text>
            <Text style={styles.infoText}>Submetido em: <Text style={styles.infoDetail}>{termo.dataSubmissao}</Text></Text>
        </View>

        {/* Definição */}
        <Text style={styles.sectionTitle}>Definição Sugerida</Text>
        <Text style={styles.definitionText}>{termo.definicao}</Text>

        {/* Contexto Histórico */}
        <Text style={styles.sectionTitle}>Contexto Histórico</Text>
        <Text style={styles.definitionText}>{termo.contexto || 'Nenhum contexto fornecido.'}</Text>
        
        {/* Referências */}
        <Text style={styles.sectionTitle}>Referências Sugeridas</Text>
        {termo.referencias.map((ref, index) => (
          <View key={index} style={styles.referenceItem}>
            <Ionicons name="book-outline" size={16} color="#333" />
            <Text style={styles.referenceText}>{ref}</Text>
          </View>
        ))}
        {termo.referencias.length === 0 && (
            <Text style={styles.emptyReferenceText}>Nenhuma referência fornecida. Considerar rejeição ou solicitar fontes.</Text>
        )}

        {/* --- Área de Ação --- */}
        <View style={styles.actionArea}>
            <TouchableOpacity 
                style={[styles.actionButton, styles.approveButton]} 
                onPress={handleApprove}
            >
                <Ionicons name="checkmark-circle-outline" size={24} color="#fff" />
                <Text style={styles.actionButtonText}>Aprovar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
                style={[styles.actionButton, styles.rejectButton]} 
                onPress={handleReject}
            >
                <Ionicons name="close-circle-outline" size={24} color="#fff" />
                <Text style={styles.actionButtonText}>Rejeitar</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.actionButton, styles.editButton]} 
                onPress={handleEdit}
            >
                <Ionicons name="create-outline" size={24} color="#333" />
                <Text style={[styles.actionButtonText, { color: '#333' }]}>Editar antes de Aprovar</Text>
            </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  infoCard: {
      backgroundColor: '#fff',
      padding: 15,
      borderRadius: 10,
      marginBottom: 20,
      borderLeftWidth: 5,
      borderLeftColor: '#007bff',
  },
  infoText: {
      fontSize: 14,
      color: '#6c757d',
      marginBottom: 5,
  },
  infoDetail: {
      fontWeight: 'bold',
      color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 2,
  },
  definitionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  referenceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ced4da',
  },
  referenceText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flexShrink: 1, 
  },
  emptyReferenceText: {
      fontSize: 14,
      color: '#dc3545',
      fontStyle: 'italic',
      textAlign: 'center',
      padding: 10,
      backgroundColor: '#f8d7da',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#f5c6cb'
  },
  actionArea: {
    marginTop: 40,
  },
  actionButton: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  approveButton: {
    backgroundColor: '#28a745',
  },
  rejectButton: {
    backgroundColor: '#dc3545',
  },
  editButton: {
      backgroundColor: '#ffc107',
  },
  permissionDeniedContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  permissionDeniedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    marginTop: 20,
    marginBottom: 10,
  },
  permissionDeniedText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
      backgroundColor: '#007bff',
      padding: 15,
      borderRadius: 10,
  },
  backButtonText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 16,
  }
});
