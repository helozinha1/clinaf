import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import Text from './AccessibleText';

export default function Navbar({
  fatorFonte = 1,
  onDiminuirFonte,
  onNormalizarFonte,
  onAumentarFonte,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  return (
    <View
      style={[
        styles.header,
      ]}
    >
      <View style={styles.headerLeft}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>✚</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>CLINAF — Saúde & Cuidado</Text>
          <Text style={styles.headerSubtitle}>
            Portal Integrado de Medicamentos, Receitas e Consultas
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.headerRight,
          !isDesktop && styles.headerRightMobile,
        ]}
      >
          <TouchableOpacity style={styles.fontBtn} onPress={onDiminuirFonte}>
            <Text style={styles.fontBtnText}>A-</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fontBtn} onPress={onNormalizarFonte}>
            <Text style={styles.fontBtnText}>A</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fontBtn} onPress={onAumentarFonte}>
            <Text style={styles.fontBtnText}>A+</Text>
          </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#1B3B6F',
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoIcon: {
    color: '#1B3B6F',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerRightMobile: {
    width: '100%',
    justifyContent: 'flex-start',
    gap: 6,
  },
  fontBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  fontBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});