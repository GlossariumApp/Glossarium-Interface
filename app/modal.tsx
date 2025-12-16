import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';

export default function ModalScreen() {
    const router = useRouter();
    // Usa o useAuth para acessar as funções de login, cadastro e o estado de autenticação.
    const { login, signup, isAuthenticated } = useAuth(); 

    const [isLoginMode, setIsLoginMode] = useState(true); // Controla se é Login ou Cadastro
    const [email, setEmail] = useState('user@ufv.br'); // Default para facilitar o teste
    const [senha, setSenha] = useState('123456'); // Default para facilitar o teste
    const [nome, setNome] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Se o usuário já estiver logado, fecha o modal.
    if (isAuthenticated) {
        router.back();
        return null;
    }

    const handleAuth = async () => {
        setIsLoading(true);
        try {
            if (isLoginMode) {
                // Lógica de Login (Chama a função mockada do contexto)
                await login(email, senha);
                Alert.alert('Sucesso', 'Login realizado com sucesso!');
            } else {
                // Lógica de Cadastro (RN01: Requer nome, e-mail e senha)
                if (!nome || !email || senha.length < 6) {
                    Alert.alert('Erro', 'Preencha Nome e E-mail, e a Senha deve ter no mínimo 6 caracteres.');
                    return;
                }
                await signup(nome, email, senha);
                Alert.alert('Sucesso', 'Cadastro realizado com sucesso! Você está logado.');
            }
            router.back(); // Fecha o modal após sucesso
        } catch (error: any) {
            // Exibe o erro retornado pela lógica mockada (ex: 'Email ou senha incorretos (MOCK)')
            Alert.alert('Erro de Autenticação', error.message || 'Ocorreu um erro desconhecido.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Botão para fechar o modal */}
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                <Ionicons name="close-circle-outline" size={30} color="#6c757d" />
            </TouchableOpacity>

            <Text style={styles.title}>{isLoginMode ? 'Acesso ao Glossarium' : 'Cadastre-se'}</Text>

            {/* Campos de Input */}
            {/* O campo Nome só aparece no modo Cadastro */}
            {!isLoginMode && ( 
                <TextInput
                    placeholder="Nome Completo"
                    value={nome}
                    onChangeText={setNome}
                    style={styles.input}
                    placeholderTextColor="#6c757d"
                />
            )}
            <TextInput
                placeholder="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                placeholderTextColor="#6c757d"
            />
            <TextInput
                placeholder="Senha (mín. 6 caracteres)"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
                style={styles.input}
                placeholderTextColor="#6c757d"
            />

            {/* Botão Principal de Ação */}
            <TouchableOpacity 
                onPress={handleAuth} 
                style={styles.authButton} 
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.authButtonText}>
                        {isLoginMode ? 'Entrar' : 'Cadastrar'}
                    </Text>
                )}
            </TouchableOpacity>

            {/* Botão para Alternar Modo (Login <-> Cadastro) */}
            <TouchableOpacity onPress={() => setIsLoginMode(!isLoginMode)} style={styles.switchButton}>
                <Text style={styles.switchButtonText}>
                    {isLoginMode ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 30,
        backgroundColor: '#f8f9fa',
        justifyContent: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 40,
        textAlign: 'center',
        color: '#007bff',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ced4da',
        padding: 15,
        borderRadius: 10,
        fontSize: 16,
        marginBottom: 15,
        color: '#333',
    },
    authButton: {
        backgroundColor: '#007bff',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#007bff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    authButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    switchButton: {
        marginTop: 20,
        padding: 10,
        alignItems: 'center',
    },
    switchButtonText: {
        color: '#007bff',
        fontSize: 14,
        textDecorationLine: 'underline',
    },
});
