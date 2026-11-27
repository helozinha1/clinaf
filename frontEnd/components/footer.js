import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ABAS = [
  { id: 'PaginaInicial', label: 'Início', icon: 'home-outline', iconAtivo: 'home' },
  { id: 'Consultas', label: 'Consultas', icon: 'calendar-outline', iconAtivo: 'calendar' },
  { id: 'Estoque', label: 'Estoque', icon: 'medkit-outline', iconAtivo: 'medkit' },
  { id: 'Receitas', label: 'Receitas', icon: 'document-text-outline', iconAtivo: 'document-text' },
  { id: 'perfil', label: 'Perfil', icon: 'person-outline', iconAtivo: 'person' },
];

export default function Footer({ abaAtiva, onMudarAba }) {
  return (
    <View style={styles.tabBar}>
      {ABAS.map((item) => {
        const ativa = abaAtiva === item.id;
        const corItem = ativa ? '#0F766E' : '#64748B';

        return (
          <Pressable
            key={item.id}
            onPress={() => onMudarAba(item.id)}
            style={[styles.tabItem, ativa && styles.tabItemAtiva]}
          >
            <Ionicons
              name={ativa ? item.iconAtivo : item.icon}
              size={23}
              color={corItem}
            />
            <Text style={[styles.tabLabel, ativa && styles.tabLabelAtiva]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    marginHorizontal: 2,
  },
  tabItemAtiva: {
    backgroundColor: '#E6F4F1',
  },
  tabLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#64748B',
    fontWeight: '500',
  },
  tabLabelAtiva: {
    color: '#0F766E',
    fontWeight: '700',
  },
});