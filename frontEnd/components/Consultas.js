
import { useEffect, useState } from 'react';
import { CONSULTAS } from '../data/mockData';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, getToken } from '../services/api';

function formatarHorario(dataHora) {
  if (!dataHora) return '--:--';
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) return '--:--';
  const h = String(data.getHours()).padStart(2, '0');
  const m = String(data.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function formatarStatus(status) {
  if (!status) return 'Agendada';
  const mapa = {
    agendada: 'Agendada',
    realizada: 'Realizada',
    cancelada: 'Cancelada',
  };
  return mapa[status.toLowerCase()] || status;
}

export default function Consultas() {
  const [listaConsultas, setListaConsultas] = useState(
    getToken() ? [] : CONSULTAS
  );

  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarConsultas() {
      try {
        const dados = await api.consultas.listar();
        if (ativo && Array.isArray(dados)) {
          setListaConsultas(
            dados.map((c) => ({
              id: c.id,
              horario: formatarHorario(c.data_hora),
              paciente: c.especialidade || 'Consulta',
              tipo:
                [c.medico, c.clinica].filter(Boolean).join(' • ') ||
                c.observacoes ||
                'Consulta médica',
              status: formatarStatus(c.status),
            }))
          );
        }
      } catch (erro) {
        console.error('Erro ao carregar consultas:', erro);
      }
    }

    carregarConsultas();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Consultas</Text>
      {listaConsultas.map((consulta) => (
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