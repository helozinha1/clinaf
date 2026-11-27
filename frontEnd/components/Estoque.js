import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PRODUTOS } from '../data/mockData';


export default function Estoque() {
  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Estoque</Text>
      {PRODUTOS.map((produto) => {
        const baixo = produto.quantidade <= produto.minimo;
        return (
          <View style={styles.card} key={produto.id}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{produto.nome}</Text>
              <Text style={styles.minimo}>Mínimo: {produto.minimo}</Text>
            </View>
            <View style={[styles.quantidade, baixo && styles.quantidadeBaixa]}>
              <Text style={[styles.quantidadeTexto, baixo && styles.quantidadeTextoBaixa]}>
                {produto.quantidade}
              </Text>
            </View>
          </View>
        );
      })}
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  nome: { color: '#1E293B', fontWeight: '800' },
  minimo: { color: '#64748B', marginTop: 5 },
  quantidade: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantidadeBaixa: { backgroundColor: '#FFEDD5' },
  quantidadeTexto: { color: '#166534', fontWeight: '800' },
  quantidadeTextoBaixa: { color: '#C2410C' },
});