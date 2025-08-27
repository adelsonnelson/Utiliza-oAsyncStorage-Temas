import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Alert, TextInput, Button, SafeAreaView, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

// Nossas chaves de armazenamento
const NAME_STORAGE_KEY = '@user_name';
const THEME_STORAGE_KEY = '@user_theme';

export default function App() {

  const [name, setName] = useState<string>('');
  const [savedName, setSavedName] = useState<string | null>(null);
  // NOVO: Estado para controlar o tema
  const [theme, setTheme] = useState('light'); 

  // MODIFICADO: useEffect agora carrega nome E tema
  useEffect(() => {
    const loadDataFromStorage = async () => {
      try {
        // Carrega o nome salvo
        const storedName = await AsyncStorage.getItem(NAME_STORAGE_KEY);
        if (storedName !== null) {
          setName(storedName);
          setSavedName(storedName);
        }

        // NOVO: Carrega o tema salvo
        const storedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme !== null) {
          setTheme(storedTheme);
        }
      } catch (error) {
        console.error('Falha ao carregar dados.', error);
      }
    };

    loadDataFromStorage();
  }, []);

  // NOVO: Função para alternar e salvar o tema
  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      console.error('Falha ao salvar o tema.', error);
    }
  };
  
  // Função de salvar nome (com pequena modificação para carregar o nome salvo no painel)
  const handleSaveName = async () => {
    if (name.trim() === '') {
      Alert.alert('Erro', 'Por favor, digite um nome para salvar.');
      return;
    }
    try {
      await AsyncStorage.setItem(NAME_STORAGE_KEY, name);
      setSavedName(name); // Atualiza o painel de status
      Alert.alert('Sucesso!', 'Seu nome foi salvo.');
    } catch (error) {
      console.error('Falha ao salvar o nome.', error);
    }
  };

  // MODIFICADO: Estilos dinâmicos baseados no estado 'theme'
  const containerStyle = [
    styles.container,
    { backgroundColor: theme === 'light' ? '#f0f0f0' : '#333333' }
  ];
  const textStyle = [
    styles.label,
    { color: theme === 'light' ? '#000000' : '#ffffff' }
  ];
  const inputStyle = [
    styles.input,
    { 
      backgroundColor: theme === 'light' ? '#fff' : '#555',
      color: theme === 'light' ? '#000' : '#fff',
      borderColor: theme === 'light' ? '#ccc' : '#777'
    }
  ];


  return (
    <SafeAreaView style={containerStyle}>
      {/* NOVO: Componente Switch para alternar o tema */}
      <View style={styles.themeSwitcherContainer}>
        <Text style={textStyle}>Tema Escuro</Text>
        <Switch
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={theme === 'dark' ? "#f5dd4b" : "#f4f3f4"}
          onValueChange={toggleTheme}
          value={theme === 'dark'}
        />
      </View>

      <Text style={textStyle}>
        {name ? `Olá, ${name}!` : 'Bem-vindo!'}
      </Text>
      
      <TextInput
        style={inputStyle}
        placeholder="Qual o seu nome?"
        placeholderTextColor={theme === 'light' ? '#999' : '#bbb'}
        value={name}
        onChangeText={setName}
      />
      
      <Button
        title="Salvar Nome"
        onPress={handleSaveName}
      />

      {/* Painel de status também precisa de estilo dinâmico */}
      <View style={styles.statusPanel}>
        <Text style={styles.statusTitle}>Status do AsyncStorage:</Text>
        {savedName ? (
          <Text style={styles.statusSaved}>
            Nome salvo: "{savedName}"
          </Text>
        ) : (
          <Text style={styles.statusEmpty}>
            Nenhum nome salvo.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // NOVO: Container para o Switch
  themeSwitcherContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  // O estilo do painel continua o mesmo, mas o texto dentro dele precisa mudar
  statusPanel: {
    marginTop: 30,
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#e7e7e7',
    width: '100%',
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#000', // Texto escuro fixo pois o fundo do painel é claro
  },
  statusSaved: {
    fontSize: 18,
    color: 'green',
    fontWeight: 'bold',
  },
  statusEmpty: {
    fontSize: 18,
    color: 'red',
    fontStyle: 'italic',
  },
});