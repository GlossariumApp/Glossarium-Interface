import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../AuthContext';
import { adminService } from '../../services/api';
import { Period } from '../../services/types';

const PERIODOS: { id: Period; nome: string }[] = [
    { id: 'brasil_colonial', nome: 'Brasil Colonial' },
    { id: 'brasil_imperial', nome: 'Brasil Imperial' },
];

interface ReferenceInputProps {
  index: number; 
  reference: string; 
  onChange: (index: number, text: string) => void; 
  onRemove: (index: number) => void;
}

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
    {index > 0 && ( 
        <TouchableOpacity onPress={() => onRemove(index)} style={refStyles.removeButton}>
          <Ionicons name="remove-circle" size={24} color="#dc3545" />
          <Text style={refStyles.removeButtonText}>Remover</Text>
        </TouchableOpacity>
    )}
  </View>
);

export default function ContributeScreen() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [termo, setTermo] = useState('');
  const [definicao, setDefinicao] = useState('');
  const [referencias, setReferencias] = useState<string[]>(['']);
  const [periodoSelecionado, setPeriodoSelecionado] = useState<Period>('brasil_colonial');
  const [loading, setLoading] = useState(false);

  const handleReferenceChange = (index: number, text: string) => {
    const newRefs = [...referencias];
    newRefs[index] = text;
    setReferencias(newRefs);
  };

  const handleAddReference = () => {
    setReferencias([...referencias, '']);
  };

  const handleRemoveReference = (index: number) => {
    const newRefs = referencias.filter((_, i) => i !== index);
    setReferencias(newRefs);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
        Alert.alert('Login Necessário', 'Você precisa estar logado para contribuir.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Fazer Login', onPress: () => router.push('/modal') }
        ]);
        return;
    }

    if (!termo || !definicao) {
      Alert.alert('Campos Obrigatórios', 'Por favor, preencha o Termo e a Definição.');
      return;
    }
    
    setLoading(true);
    try {
        const refsFormatadas = referencias.filter(ref => ref.trim() !== '').join('\n');
        

        const sourceToSend = refsFormatadas.length > 0 ? refsFormatadas : 'Autoria Própria / Não informada';
        
        await adminService.createEntry({
            word: termo,
            definition: definicao,
            source: sourceToSend, 
            period: periodoSelecionado
        });

        Alert.alert('Sucesso!', 'Termo criado com sucesso no dicionário.');

        setTermo('');
        setDefinicao('');
        setReferencias(['']);
    } catch (error: any) {
        console.error('Erro na requisição:', error);
        
        let msg = 'Erro ao conectar com o servidor.';
        
        if (error.response) {
            if (error.response.status === 422 && error.response.data.errors) {
                const errors = error.response.data.errors;

                msg = Object.values(errors).flat().join('\n');
            } else {
                msg = error.response.data.message || error.response.data.error || msg;
            }
        }
        
        Alert.alert('Erro de Validação', `O servidor recusou os dados:\n${msg}`);
    } finally {
        setLoading(false);
    }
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
        <Text style={styles.headerTitle}>Adicionar ao Dicionário</Text>
        <Text style={styles.headerSubtitle}>Preencha os dados para inserir um novo termo.</Text>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Seletor de Dicionário (Período) */}
        <Text style={styles.label}>Dicionário de Destino <Text style={styles.required}>(Obrigatório)</Text></Text>
        <View style={styles.periodSelector}>
            {PERIODOS.map((p) => (
                <TouchableOpacity
                    key={p.id}
                    style={[
                        styles.periodButton,
                        periodoSelecionado === p.id && styles.periodButtonActive
                    ]}
                    onPress={() => setPeriodoSelecionado(p.id)}
                >
                    <Text style={[
                        styles.periodButtonText,
                        periodoSelecionado === p.id && styles.periodButtonTextActive
                    ]}>
                        {p.nome}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>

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

        {/* Área de Referências */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Referências / Fonte</Text>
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
        <TouchableOpacity 
            onPress={handleSubmit} 
            style={[styles.submitButton, loading && { opacity: 0.7 }]}
            disabled={loading}
        >
          {loading ? (
              <ActivityIndicator color="#fff" />
          ) : (
              <Text style={styles.submitButtonText}>Salvar Termo</Text>
          )}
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
  // Estilos do Seletor de Período
  periodSelector: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 5,
  },
  periodButton: {
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#6c757d',
      marginRight: 10,
      marginBottom: 10,
      backgroundColor: '#fff',
  },
  periodButtonActive: {
      backgroundColor: '#007bff',
      borderColor: '#007bff',
  },
  periodButtonText: {
      color: '#6c757d',
      fontSize: 14,
  },
  periodButtonTextActive: {
      color: '#fff',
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
