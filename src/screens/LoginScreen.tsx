import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, Provider as PaperProvider } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';  // If using @expo/router; else use your nav

const LoginScreen: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');  // For register
    const [isRegister, setIsRegister] = useState(false);
    const { login, register, loading } = useAuth();
    const router = useRouter();

    const handleAuth = async () => {
        let result;
        
        if (isRegister) {
            result = await register(name, email, password);
        } else {
            result = await login(email, password);
        }
        if (result.success) {
            Alert.alert('Success', 'Welcome!', [{ text: 'OK', onPress: () => router.push('/home') }]);
        } else {
            Alert.alert('Error', result.error || 'Authentication failed');
        }
    };

    return (
        <PaperProvider>
        <View style={styles.container}>
            <Text variant="headlineMedium" style={styles.title}>
            {isRegister ? 'Register' : 'Login'}
            </Text>
            {isRegister && (
            <TextInput
                label="Name"
                value={name}
                onChangeText={setName}
                style={styles.input}
                mode="outlined"
            />
            )}
            <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            mode="outlined"
            keyboardType="email-address"
            />
            <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            mode="outlined"
            secureTextEntry
            />
            {isRegister && (
            <TextInput
                label="Confirm Password"
                value={password}  // Simplified; add separate state if needed
                onChangeText={setPassword}
                style={styles.input}
                mode="outlined"
                secureTextEntry
            />
            )}
            <Button mode="contained" onPress={handleAuth} loading={loading} style={styles.button}>
            {isRegister ? 'Register' : 'Login'}
            </Button>
            <Button onPress={() => setIsRegister(!isRegister)} style={styles.switchButton}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
            </Button>
        </View>
        </PaperProvider>
    );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { textAlign: 'center', marginBottom: 20 },
  input: { marginBottom: 10 },
  button: { marginTop: 10 },
  switchButton: { marginTop: 10 },
});

export default LoginScreen;