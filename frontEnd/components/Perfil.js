import { Pressable, StyleSheet, Text, View } from 'react-native';


export default function Perfil({ usuario, onSair }) {
  return (
    <View style={styles.conteudo}>
      <Text style={styles.titulo}>Perfil</Text>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {(usuario?.nome || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.nome}>{usuario?.nome}</Text>
        <Text style={styles.email}>{usuario?.email}</Text>
      </View>
      <Pressable style={styles.botao} onPress={onSair}>
        <Text style={styles.botaoTexto}>Sair da conta</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: { flex: 1, padding: 20 },
  titulo: { color: '#1E293B', fontSize: 24, fontWeight: '800', marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
  nome: { color: '#1E293B', fontSize: 18, fontWeight: '800', marginTop: 12 },
  email: { color: '#64748B', marginTop: 5 },
  botao: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  botaoTexto: { color: '#B91C1C', fontWeight: '800' },
});