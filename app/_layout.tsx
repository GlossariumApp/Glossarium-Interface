import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    // Usa SafeAreaProvider para garantir que o conteúdo não se sobreponha a barras de status, etc.
    <SafeAreaProvider> 
      <AuthProvider>
        <Stack>
          {/* O grupo '(tabs)' contém o Tab Navigator (abas inferiores) e não deve mostrar cabeçalho aqui. */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          
          {/* Rota dinâmica para a tela de detalhes de um termo, acessível fora das abas. */}
          <Stack.Screen name="term/[id]" options={{ title: 'Detalhes do Termo' }} />

          {/* Rota para o painel de revisão (Supervisores) */}
          <Stack.Screen name="review/[id]" options={{ title: 'Revisão de Contribuição' }} />
          
          {/* Você pode adicionar aqui telas como Login ou Cadastro, se necessário. */}
          <Stack.Screen name="modal" options={{presentation: 'modal', title: 'Login / Cadastro', headerShown: false }} />
        </Stack>
      </AuthProvider>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}


