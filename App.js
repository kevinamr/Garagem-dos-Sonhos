import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
  Image,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import { ToastProvider, useToast } from 'react-native-toast-notifications';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const STORAGE_KEY = '@garagem:wishlist';
const CARD_WIDTH = Math.min(Dimensions.get('window').width * 0.62, 260);
const HEADER_TOP = Platform.OS === 'ios' ? 54 : Platform.OS === 'web' ? 20 : 32;

// ─── DADOS ────────────────────────────────────────────────────────────────────
const CARS = [
  {
    id: '1',
    name: 'Corolla Cross',
    brand: 'TOYOTA',
    year: 2024,
    price: 'R$ 165.000',
    badge: 'SUV Híbrido',
    badgeColor: '#1565C0',
    image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600&q=80',
    description: 'O Toyota Corolla Cross une confiabilidade com versatilidade. Motor híbrido eficiente, amplo espaço interno e pacote completo Toyota Safety Sense de série.',
  },
  {
    id: '2',
    name: 'Civic',
    brand: 'HONDA',
    year: 2023,
    price: 'R$ 180.000',
    badge: 'Sedã',
    badgeColor: '#B71C1C',
    image: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=600&q=80',
    description: 'O Honda Civic 2023 traz design esportivo e interior tecnológico. Motor turbo de 1.5L com 173cv, câmbio CVT e Honda Sensing embarcado de série.',
  },
  {
    id: '3',
    name: 'Compass',
    brand: 'JEEP',
    year: 2024,
    price: 'R$ 185.000',
    badge: '4x4',
    badgeColor: '#2E7D32',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&q=80',
    description: 'O Jeep Compass é o SUV mais vendido do Brasil. Com tração 4x4, design imponente e tecnologia de ponta.',
  },
  {
    id: '4',
    name: 'Onix Plus',
    brand: 'CHEVROLET',
    year: 2024,
    price: 'R$ 89.000',
    badge: 'Sedã',
    badgeColor: '#B71C1C',
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80',
    description: 'O Chevrolet Onix Plus é o sedã mais popular do Brasil. Motor 1.0 turbo de 116cv e excelente custo-benefício.',
  },
  {
    id: '5',
    name: 'Pulse',
    brand: 'FIAT',
    year: 2024,
    price: 'R$ 105.000',
    badge: 'SUV',
    badgeColor: '#E65100',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&q=80',
    description: 'O Fiat Pulse impressiona com design ousado e motorização turbo. Central multimídia de 10.1 polegadas.',
  },
  {
    id: '6',
    name: 'HB20S',
    brand: 'HYUNDAI',
    year: 2024,
    price: 'R$ 85.000',
    badge: 'Sedã',
    badgeColor: '#B71C1C',
    image: 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?w=600&q=80',
    description: 'O Hyundai HB20S une estilo e economia. Motor 1.0 flex de 80cv e garantia de 5 anos.',
  },
];

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyWishlist() {
  const floatAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 1400, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <View style={es.wrap}>
      <Animated.Text style={[es.icon, { transform: [{ translateY: floatAnim }] }]}>🚗</Animated.Text>
      <Text style={es.title}>Lista ainda vazia</Text>
      <Text style={es.sub}>Toque em "Adicionar" nos cards acima{'\n'}para montar sua garagem dos sonhos</Text>
    </View>
  );
}
const es = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 32 },
  icon: { fontSize: 52, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '800', color: '#333', marginBottom: 6 },
  sub: { fontSize: 13, color: '#999', textAlign: 'center', lineHeight: 20 },
});

// ─── MODAL DE DETALHES ────────────────────────────────────────────────────────
function DetailModal({ car, visible, inWishlist, onClose, onAdd }) {
  const slideAnim = useRef(new Animated.Value(600)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 600, duration: 220, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!car) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View style={[dm.backdrop, { opacity: fadeAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[dm.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={dm.handle} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Image source={{ uri: car.image }} style={dm.image} resizeMode="cover" />
          <View style={dm.body}>
            <View style={dm.row}>
              <View style={[dm.badge, { backgroundColor: car.badgeColor }]}>
                <Text style={dm.badgeTxt}>{car.badge}</Text>
              </View>
              <Text style={dm.year}>{car.year}</Text>
              <Text style={dm.price}>{car.price}</Text>
            </View>
            <Text style={dm.brand}>{car.brand}</Text>
            <Text style={dm.name}>{car.name}</Text>
            <Text style={dm.desc}>{car.description}</Text>
            <Pressable
              style={[dm.btn, inWishlist && dm.btnAdded]}
              onPress={() => { onAdd(car); if (inWishlist) onClose(); }}
            >
              <Text style={dm.btnTxt}>{inWishlist ? 'Já na garagem ✓' : '+ Adicionar à Garagem'}</Text>
            </Pressable>
            <Pressable style={dm.closeLink} onPress={onClose}>
              <Text style={dm.closeTxt}>Fechar</Text>
            </Pressable>
          </View>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
const dm = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', overflow: 'hidden' },
  handle: { width: 36, height: 4, backgroundColor: '#DDD', borderRadius: 2, alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  image: { width: '100%', height: 220, backgroundColor: '#EEE' },
  body: { padding: 20, paddingBottom: 36 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeTxt: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  year: { fontSize: 12, color: '#888', fontWeight: '500' },
  price: { fontSize: 13, color: '#E53935', fontWeight: '800' },
  brand: { fontSize: 10, color: '#AAA', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '700', marginBottom: 3 },
  name: { fontSize: 28, fontWeight: '900', color: '#111', letterSpacing: -0.5, marginBottom: 14 },
  desc: { fontSize: 14, lineHeight: 22, color: '#555', marginBottom: 24 },
  btn: { backgroundColor: '#0A0A0A', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginBottom: 12 },
  btnAdded: { backgroundColor: '#1A7F4B' },
  btnTxt: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  closeLink: { alignItems: 'center', paddingVertical: 8 },
  closeTxt: { color: '#999', fontSize: 14, fontWeight: '600' },
});

// ─── CARD HORIZONTAL ─────────────────────────────────────────────────────────
function CarCard({ car, inWishlist, onView, onAdd, onCopy }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  return (
    <Animated.View style={[cc.card, { transform: [{ scale }] }]}>
      <Pressable onPressIn={pressIn} onPressOut={pressOut}>
        <View style={cc.imgWrap}>
          <Image source={{ uri: car.image }} style={cc.image} resizeMode="cover" />
          <View style={[cc.badge, { backgroundColor: car.badgeColor }]}>
            <Text style={cc.badgeTxt}>{car.badge}</Text>
          </View>
        </View>
        <View style={cc.info}>
          <Text style={cc.brand}>{car.brand}</Text>
          <Text style={cc.name}>{car.name}</Text>
          <Text style={cc.year}>{car.year} · {car.price}</Text>
        </View>
        <View style={cc.actions}>
          <Pressable style={cc.btn} onPress={() => onView(car)}>
            <Text style={cc.btnTxt}>Ver</Text>
          </Pressable>
          <Pressable style={[cc.btn, cc.btnPrimary, inWishlist && cc.btnAdded]} onPress={() => onAdd(car)}>
            <Text style={[cc.btnTxt, cc.btnPrimaryTxt]}>{inWishlist ? '✓ Adicionado' : 'Adicionar'}</Text>
          </Pressable>
          <Pressable style={cc.btn} onPress={() => onCopy(car)}>
            <Text style={cc.btnTxt}>Copiar</Text>
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}
const cc = StyleSheet.create({
  card: { width: CARD_WIDTH, backgroundColor: '#FFF', borderRadius: 16, marginRight: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 5, overflow: 'hidden' },
  imgWrap: { position: 'relative' },
  image: { width: '100%', height: 140, backgroundColor: '#EEE' },
  badge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeTxt: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  info: { padding: 12, paddingBottom: 8 },
  brand: { fontSize: 10, color: '#999', fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 2 },
  name: { fontSize: 17, fontWeight: '800', color: '#111', letterSpacing: -0.3, marginBottom: 3 },
  year: { fontSize: 12, color: '#555', fontWeight: '500' },
  actions: { flexDirection: 'row', paddingHorizontal: 10, paddingBottom: 12, gap: 6 },
  btn: { flex: 1, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center' },
  btnTxt: { fontSize: 11, fontWeight: '600', color: '#444' },
  btnPrimary: { backgroundColor: '#0A0A0A', borderColor: '#0A0A0A', flex: 1.5 },
  btnAdded: { backgroundColor: '#1A7F4B', borderColor: '#1A7F4B' },
  btnPrimaryTxt: { color: '#FFF', fontSize: 10.5 },
});

// ─── ITEM DA WISHLIST ─────────────────────────────────────────────────────────
function WishlistItem({ car, onRemove }) {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const remove = () => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0.95, duration: 150, useNativeDriver: true }),
    ]).start(() => onRemove(car.id));
  };
  return (
    <Animated.View style={[wi.card, { opacity, transform: [{ scale }] }]}>
      <Image source={{ uri: car.image }} style={wi.image} resizeMode="cover" />
      <View style={wi.info}>
        <Text style={wi.brand}>{car.brand}</Text>
        <Text style={wi.name}>{car.name}</Text>
        <View style={wi.meta}>
          <View style={[wi.badge, { backgroundColor: car.badgeColor }]}>
            <Text style={wi.badgeTxt}>{car.badge}</Text>
          </View>
          <Text style={wi.year}>{car.year}</Text>
          <Text style={wi.price}>{car.price}</Text>
        </View>
      </View>
      <Pressable style={wi.removeBtn} onPress={remove}>
        <Text style={wi.removeTxt}>Remover</Text>
      </Pressable>
    </Animated.View>
  );
}
const wi = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, overflow: 'hidden', alignItems: 'center' },
  image: { width: 90, height: 80, backgroundColor: '#EEE' },
  info: { flex: 1, padding: 10 },
  brand: { fontSize: 9, color: '#999', fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 1 },
  name: { fontSize: 15, fontWeight: '800', color: '#111', letterSpacing: -0.2, marginBottom: 5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  badgeTxt: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  year: { fontSize: 11, color: '#888', fontWeight: '500' },
  price: { fontSize: 11, color: '#E53935', fontWeight: '700' },
  removeBtn: { marginRight: 12, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E53935' },
  removeTxt: { color: '#E53935', fontSize: 11, fontWeight: '700' },
});

// ─── TELA PRINCIPAL (usa useToast DENTRO do ToastProvider) ───────────────────
function HomeScreen() {
  // useToast só funciona quando chamado dentro de um componente
  // que está renderizado DENTRO do <ToastProvider>
  const toast = useToast();

  const [wishlist, setWishlist] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) setWishlist(JSON.parse(val));
    });
  }, []);

  const save = useCallback(async (list) => {
    setWishlist(list);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }, []);

  const inWishlist = useCallback((id) => wishlist.some((c) => c.id === id), [wishlist]);

  const handleAdd = useCallback(async (car) => {
    if (inWishlist(car.id)) {
      toast.show('Carro já está na garagem!', { type: 'warning', duration: 2000 });
      return;
    }
    await save([...wishlist, car]);
  }, [wishlist, inWishlist, save, toast]);

  const handleRemove = useCallback(async (id) => {
    await save(wishlist.filter((c) => c.id !== id));
  }, [wishlist, save]);

  const handleCopy = useCallback(async (car) => {
    await Clipboard.setStringAsync(`${car.brand} ${car.name} ${car.year}`);
    toast.show('Nome copiado com sucesso', { type: 'success', duration: 2200 });
  }, [toast]);

  const handleView = useCallback((car) => {
    setSelectedCar(car);
    setModalVisible(true);
  }, []);

  const handleModalAdd = useCallback(async (car) => {
    if (!inWishlist(car.id)) await save([...wishlist, car]);
  }, [wishlist, inWishlist, save]);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Garagem{'\n'}dos Sonhos</Text>
        <Text style={s.subtitle}>Explore, compare e salve seus favoritos</Text>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Destaques */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Destaques</Text>
            <Text style={s.sectionHint}>Deslize para ver mais →</Text>
          </View>
          <FlatList
            data={CARS}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20, paddingRight: 6 }}
            renderItem={({ item }) => (
              <CarCard
                car={item}
                inWishlist={inWishlist(item.id)}
                onView={handleView}
                onAdd={handleAdd}
                onCopy={handleCopy}
              />
            )}
          />
        </View>

        {/* Carros desejados */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Carros desejados</Text>
            {wishlist.length > 0 && (
              <View style={s.countBadge}>
                <Text style={s.countBadgeTxt}>{wishlist.length}</Text>
              </View>
            )}
          </View>
          {wishlist.length === 0
            ? <EmptyWishlist />
            : <View style={{ paddingHorizontal: 20 }}>
                {wishlist.map((car) => (
                  <WishlistItem key={car.id} car={car} onRemove={handleRemove} />
                ))}
              </View>
          }
        </View>
      </ScrollView>

      <DetailModal
        car={selectedCar}
        visible={modalVisible}
        inWishlist={selectedCar ? inWishlist(selectedCar.id) : false}
        onClose={() => setModalVisible(false)}
        onAdd={handleModalAdd}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F6' },
  header: { backgroundColor: '#0A0A0A', paddingTop: HEADER_TOP, paddingBottom: 22, paddingHorizontal: 20 },
  title: { fontSize: 32, fontWeight: '900', color: '#FFF', letterSpacing: -0.8, lineHeight: 38, marginBottom: 4 },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.55)', fontWeight: '500' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  section: { marginTop: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: '#111', letterSpacing: -0.4 },
  sectionHint: { fontSize: 12, color: '#888', fontWeight: '500' },
  countBadge: { backgroundColor: '#0A0A0A', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  countBadgeTxt: { color: '#FFF', fontSize: 11, fontWeight: '800' },
});

// ─── ROOT ─────────────────────────────────────────────────────────────────────
// IMPORTANTE: HomeScreen deve estar DENTRO do ToastProvider
// para que o useToast() funcione corretamente
export default function App() {
  return (
    <ToastProvider
      placement="top"
      duration={2500}
      successColor="#1A7F4B"
      warningColor="#E65100"
      offsetTop={HEADER_TOP}
      animationType="slide-in"
    >
      <HomeScreen />
    </ToastProvider>
  );
}