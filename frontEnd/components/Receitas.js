import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RECEITAS } from '../data/mockData';

export default function Receitas() {
  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Receitas</Text>
      {RECEITAS.map((receita) => (
        <View style={styles.card} key={receita.id}>
          <Text style={styles.paciente}>{receita.paciente}</Text>
          <Text style={styles.medicamento}>{receita.medicamento}</Text>
          <Text style={styles.data}>{receita.data}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: 20 },
  titulo: { color: '#1E293B', fontSize: 24, fontWeight: '800', marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  paciente: { color: '#1E293B', fontWeight: '800' },
  medicamento: { color: '#0F766E', marginTop: 8, fontWeight: '700' },
  data: { color: '#94A3B8', marginTop: 8, fontSize: 12 },
});