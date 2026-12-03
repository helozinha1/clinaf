import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AccessibleText';

const ABAS = [
  { id: 'inicio', label: 'Início', icon: 'home-outline', iconAtivo: 'home' },
  { id: 'Consultas', label: 'Consultas', icon: 'calendar-outline', iconAtivo: 'calendar' },
  { id: 'Estoque', label: 'Estoque', icon: 'medkit-outline', iconAtivo: 'medkit' },
  { id: 'Receitas', label: 'Receitas', icon: 'document-text-outline', iconAtivo: 'document-text' },
  { id: 'perfil', label: 'Perfil', icon: 'person-outline', iconAtivo: 'person' },
];

export default function Footer({
  abaAtiva,
  onMudarAba,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  return (
    <View
      style={[
        styles.tabBar,
        isDesktop && styles.tabBarDesktop,
      ]}
    >
      {ABAS.map((item) => {
        const ativa = abaAtiva === item.id;
        const corItem = ativa ? '#1E467A' : '#64748B';

        return (
          <Pressable
            key={item.id}
            onPress={() => onMudarAba(item.id)}
            style={[
              styles.tabItem,
              isDesktop && styles.tabItemDesktop,
              ativa && styles.tabItemAtiva,
            ]}
          >
            <Ionicons
              name={ativa ? item.iconAtivo : item.icon}
              size={22}
              color={corItem}
            />
            <Text
              style={[
                styles.tabLabel,
                isDesktop && styles.tabLabelDesktop,
                ativa && styles.tabLabelAtiva,
              ]}
            >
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
  tabBarDesktop: {
    width: '100%',
    minWidth: 220,
    minHeight: 344,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 2,
  },
  tabItemDesktop: {
    flex: 0,
    minHeight: 58,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginHorizontal: 0,
    gap: 12,
  },
  tabItemAtiva: {
    backgroundColor: '#EFF6FF',
  },
  tabLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#64748B',
    fontWeight: '500',
  },
  tabLabelDesktop: {
    marginTop: 0,
    fontSize: 14,
  },
  tabLabelAtiva: {
    color: '#1E467A',
    fontWeight: '700',
  },
});