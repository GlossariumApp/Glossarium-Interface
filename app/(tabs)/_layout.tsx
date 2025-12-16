import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

// Cor de destaque para o protótipo
const TINT_COLOR = '#007bff'; 

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: TINT_COLOR,
        // O cabeçalho é controlado em cada tela de aba individualmente, se necessário.
        headerShown: false,
        tabBarStyle: {
            paddingTop: Platform.OS === 'ios' ? 10 : 0, // Ajuste para iOS
            height: Platform.OS === 'ios' ? 90 : 60, // Aumenta a altura no iOS para incluir o safe area
        }
      }}>
      
      {/* ABA DE PESQUISA (index.tsx), para que usuários conseguem pesquisar termos */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Pesquisar',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="search" color={color} />,
        }}
      />
      
      {/* 2. ABA DE CONTRIBUIÇÃO (contribute.tsx), para que usuários conseguem contribuir com termos */}
      <Tabs.Screen
        name="contribute"
        options={{
          title: 'Contribuir',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="add-circle" color={color} />,
        }}
      />
      
      {/* ABA DE PERFIL (profile.tsx), para que usuários acessam seu perfil */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil/Admin',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="person" color={color} />,
        }}
      />
    </Tabs>
  );
}
