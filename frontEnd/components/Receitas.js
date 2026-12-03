import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RECEITAS } from '../data/mockData';
import { api, getToken } from '../services/api';

function formatarDataBr(dataStr) {
  if (!dataStr) return '';
  const match = String(dataStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  const data = new Date(dataStr);
  if (Number.isNaN(data.getTime())) return String(dataStr);
  const d = String(data.getDate()).padStart(2, '0');
  const m = String(data.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${data.getFullYear()}`;
}

export default function Receitas() {
  const [listaReceitas, setListaReceitas] = useState(
    getToken() ? [] : RECEITAS
  );

  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarReceitas() {
      try {
        const dados = await api.documentos.listar('receita');
        if (ativo && Array.isArray(dados)) {
          setListaReceitas(
            dados.map((doc) => ({
              id: doc.id,
              paciente: doc.medico || 'Receita Médica',
              medicamento: doc.descricao
                ? `${doc.titulo} — ${doc.descricao}`
                : doc.titulo,
              data: formatarDataBr(doc.data_emissao || doc.created_at),
            }))
          );
        }
      } catch (erro) {
        console.error('Erro ao carregar receitas:', erro);
      }
    }

    carregarReceitas();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Receitas</Text>
      {listaReceitas.map((receita) => (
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