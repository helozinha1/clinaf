import { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Consultas from './Consultas';
import Perfil from './Perfil';
import Navbar from '../components/Navbar';
import Footer from '../components/footer';
import Receitas from './Receitas';
import Estoque from './Estoque';

export default function PaginaInicial({ usuario, onSair }) {
  const [aba, setAba] = useState('inicio');

  function inicio() {
    return (
      <ScrollView contentContainerStyle={styles.conteudo}>
        <View style={styles.boasVindas}>
          <Text style={styles.iniciais}>JB</Text>
          <Text style={styles.miniTitulo}>PACIENTE</Text>
          <Text style={styles.titulo}>Olá, {usuario?.nome || 'Profissional'}</Text>
        </View>

        <View style={styles.cards}>
          <View style={[styles.card, styles.cardAzul]}>
            <Text style={styles.cardValor}>8</Text>
            <Text style={styles.cardTitulo}>Consultas hoje</Text>
          </View>
          <View style={[styles.card, styles.cardVerde]}>
            <Text style={styles.cardValor}>3</Text>
            <Text style={styles.cardTitulo}>Novos pacientes</Text>
          </View>
          <View style={[styles.card, styles.cardLaranja]}>
            <Text style={styles.cardValor}>12</Text>
            <Text style={styles.cardTitulo}>Itens em alerta</Text>
          </View>
        </View>

        <Text style={styles.secaoTitulo}>Próximas consultas</Text>
        {[
          ['09:00', 'Maria Silva', 'Retorno'],
          ['10:30', 'João Santos', 'Avaliação'],
          ['14:00', 'Carla Souza', 'Consulta'],
        ].map(([hora, paciente, tipo]) => (
          <View style={styles.itemLista} key={`${hora}-${paciente}`}>
            <View style={styles.horaBox}>
              <Text style={styles.hora}>{hora}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.paciente}>{paciente}</Text>
              <Text style={styles.tipo}>{tipo}</Text>
            </View>
            <Text style={styles.seta}>›</Text>
          </View>
        ))}
      </ScrollView>
    );
  }

  let conteudo = inicio();
  if (aba === 'Consultas') conteudo = <Consultas />;
  if (aba === 'Estoque') conteudo = <Estoque />;
  if (aba === 'Receitas') conteudo = <Receitas />;
  if (aba === 'perfil') conteudo = <Perfil usuario={usuario} onSair={onSair} />;

  return (
    <SafeAreaView style={styles.container}>
      <Navbar />

      <View style={styles.corpo}>{conteudo}</View>

      <Footer abaAtiva={aba} onMudarAba={setAba} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  corpo: {
    flex: 1,
  },
  conteudo: {
    padding: 20,
  },
  boasVindas: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  miniTitulo: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF3FE',
    color: '#1E467A',
    fontSize: 12,
    fontWeight: '700',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 8,
  },
  titulo: {
    color: '#0F172A',
    fontSize: 24,
    fontWeight: '800',
  },
  cards: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  card: {
    flex: 1,
    minHeight: 110,
    borderRadius: 14,
    padding: 14,
    justifyContent: 'space-between',
  },
  cardAzul: { backgroundColor: '#DBEAFE' },
  cardVerde: { backgroundColor: '#DCFCE7' },
  cardLaranja: { backgroundColor: '#FFEDD5' },
  cardValor: {
    color: '#0F172A',
    fontSize: 26,
    fontWeight: '800',
  },
  cardTitulo: {
    color: '#475569',
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  secaoTitulo: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 12,
  },
  itemLista: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  horaBox: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: '#EBF3FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  hora: {
    color: '#1E467A',
    fontWeight: '800',
  },
  paciente: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
  tipo: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
  },
  seta: {
    color: '#94A3B8',
    fontSize: 26,
    paddingHorizontal: 4,
  },
});