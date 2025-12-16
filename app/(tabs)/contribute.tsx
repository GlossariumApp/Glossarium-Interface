import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// DEFINIÇÃO DA INTERFACE PARA O COMPONENTE DE PROPS
interface ReferenceInputProps {
  index: number; 
  reference: string; 
  // Tipagem das funções de callback
  onChange: (index: number, text: string) => void; 
  onRemove: (index: number) => void;
}

// APLICAÇÃO DA TIPAGEM NO COMPONENTE FUNCIONAL
const ReferenceInput = ({ index, reference, onChange, onRemove }: ReferenceInputProps) => (
  <View style={refStyles.refContainer}>
    <Text style={refStyles.refLabel}>Referência {index + 1}</Text>
    <TextInput
      placeholder="Ex: Autor. Título da Obra. Cidade: Editora, Ano."
      value={reference}
      onChangeText={(text) => onChange(index, text)}
      style={styles.input}
      multiline
    />
    {/* Botão de remover que só aparece após ter mais de um campo (tem que ter pelo menos uma referência) */}
    {index > 0 && ( 
        <TouchableOpacity onPress={() => onRemove(index)} style={refStyles.removeButton}>
          <Ionicons name="remove-circle" size={24} color="#dc3545" />
          <Text style={refStyles.removeButtonText}>Remover</Text>
        </TouchableOpacity>
    )}
  </View>
);

export default function ContributeScreen() {
  const [termo, setTermo] = useState('');
  const [definicao, setDefinicao] = useState('');
  const [contexto, setContexto] = useState('');
  const [referencias, setReferencias] = useState<string[]>(['']); // Tipando o estado como array de strings

  // TIPAGEM DOS PARÂMETROS DAS FUNÇÕES HANDLER
  const handleReferenceChange = (index: number, text: string) => {
    const newRefs = [...referencias];
    newRefs[index] = text;
    setReferencias(newRefs);
  };

  const handleAddReference = () => {
    // Adiciona um novo campo de referência vazio
    setReferencias([...referencias, '']);
  };

  const handleRemoveReference = (index: number) => {
    const newRefs = referencias.filter((_, i) => i !== index);
    setReferencias(newRefs);
  };

  const handleSubmit = () => {
    if (!termo || !definicao) {
      // Usando Alert, pois é o padrão em React Native.
      Alert.alert('Erro de Submissão', 'Por favor, preencha o Termo e a Definição, pois são obrigatórios.');
      return;
    }
    
    const submission = {
      termo,
      definicao,
      contexto,
      referencias: referencias.filter(ref => ref.trim() !== ''), // Filtra referências vazias
      status: 'Pendente',
    };

    console.log('Termo Submetido:', submission);
    
    Alert.alert('Sucesso!', 'Seu termo foi submetido para avaliação. Acompanhe o status na tela Perfil.');

    // Limpar o formulário após a submissão
    setTermo('');
    setDefinicao('');
    setContexto('');
    setReferencias(['']);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ 
        title: 'Contribuir Novo Termo', 
        headerShown: true,
        headerStyle: { backgroundColor: '#007bff' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' }
      }} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Submeta um Novo Conceito</Text>
        <Text style={styles.headerSubtitle}>Todas as contribuições passam por revisão de supervisores.</Text>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Campo do Termo */}
        <Text style={styles.label}>Termo / Conceito <Text style={styles.required}>(Obrigatório)</Text></Text>
        <TextInput
          placeholder="Ex: Minúscula Carolíngia"
          value={termo}
          onChangeText={setTermo}
          style={styles.input}
        />
        
        {/* Campo da Definição */}
        <Text style={styles.label}>Definição Completa <Text style={styles.required}>(Obrigatório)</Text></Text>
        <TextInput
          placeholder="Descrição concisa e informativa do termo..."
          value={definicao}
          onChangeText={setDefinicao}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />

        {/* Campo do Contexto */}
        <Text style={styles.label}>Contexto Histórico (Opcional)</Text>
        <TextInput
          placeholder="Período, região ou evento chave relacionado..."
          value={contexto}
          onChangeText={setContexto}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Área de Referências */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Referências Bibliográficas</Text>
          <Text style={styles.referenceTip}>Liste as fontes que fundamentam esta definição.</Text>
          {referencias.map((ref, index) => (
            <ReferenceInput
              key={index}
              index={index}
              reference={ref}
              onChange={handleReferenceChange}
              onRemove={handleRemoveReference}
            />
          ))}
          <TouchableOpacity onPress={handleAddReference} style={styles.addButton}>
            <Ionicons name="add-circle-outline" size={24} color="#28a745" />
            <Text style={styles.addButtonText}>Adicionar Referência</Text>
          </TouchableOpacity>
        </View>

        {/* Botão de Submissão */}
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Submeter Contribuição</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  headerSubtitle: { fontSize: 13, color: '#6c757d', marginTop: 5 },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 5,
    color: '#333',
  },
  required: { color: '#dc3545', fontSize: 13 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    padding: Platform.OS === 'ios' ? 12 : 10,
    borderRadius: 8,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
  },
  section: {
    marginTop: 20,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#007bff',
  },
  referenceTip: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#28a745',
    marginTop: 15,
    backgroundColor: '#e6ffe6',
  },
  addButtonText: {
    marginLeft: 8,
    color: '#28a745',
    fontWeight: 'bold',
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
    shadowColor: '#007bff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

const refStyles = StyleSheet.create({
    refContainer: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#007bff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    refLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
    },
    removeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        alignSelf: 'flex-start',
        padding: 5,
    },
    removeButtonText: {
        marginLeft: 4,
        color: '#dc3545',
        fontSize: 14,
        fontWeight: '600'
    }
});
