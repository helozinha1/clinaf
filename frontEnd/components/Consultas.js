
import { CONSULTAS } from '../data/mockData';
import { ScrollView, StyleSheet, Text, View } from 'react-native';


export default function Consultas() {
  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Consultas</Text>
      {CONSULTAS.map((consulta) => (
        <View style={styles.card} key={consulta.id}>
          <View style={styles.horaBox}>
            <Text style={styles.hora}>{consulta.horario}</Text>
          </View>
          
          <View style={{ flex: 1 }}>
            <Text style={styles.paciente}>{consulta.paciente}</Text>
            <Text style={styles.tipo}>{consulta.tipo}</Text>
          </View>
          <Text style={styles.status}>{consulta.status}</Text>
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
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  horaBox: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: '#E6F4F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  hora: { color: '#0F766E', fontWeight: '800' },
  paciente: { color: '#1E293B', fontWeight: '800' },
  tipo: { color: '#64748B', marginTop: 4 },
  status: { color: '#0F766E', fontSize: 12, fontWeight: '700' },
});