// src/components/CarCard.js
import React, { useRef } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.62;

export function CarCard({ car, isInWishlist, onViewDetails, onAddToWishlist, onCopyName }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
        {/* Badge */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: car.image }} style={styles.image} resizeMode="cover" />
          <View style={[styles.badge, { backgroundColor: car.badgeColor }]}>
            <Text style={styles.badgeText}>{car.badge}</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.brand}>{car.brand}</Text>
          <Text style={styles.name}>{car.name}</Text>
          <Text style={styles.year}>{car.year} · {car.price}</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable style={styles.actionBtn} onPress={() => onViewDetails(car)}>
            <Text style={styles.actionBtnText}>Ver</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.primaryBtn, isInWishlist && styles.addedBtn]}
            onPress={() => onAddToWishlist(car)}
          >
            <Text style={[styles.actionBtnText, styles.primaryBtnText]}>
              {isInWishlist ? '✓ Adicionado' : 'Adicionar'}
            </Text>
          </Pressable>

          <Pressable style={styles.actionBtn} onPress={() => onCopyName(car)}>
            <Text style={styles.actionBtnText}>Copiar</Text>
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 140,
    backgroundColor: '#F0F0F0',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  info: {
    padding: 12,
    paddingBottom: 8,
  },
  brand: {
    fontSize: 10,
    color: '#999',
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111',
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  year: {
    fontSize: 12,
    color: '#555',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingBottom: 12,
    gap: 6,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#444',
  },
  primaryBtn: {
    backgroundColor: '#0A0A0A',
    borderColor: '#0A0A0A',
    flex: 1.5,
  },
  addedBtn: {
    backgroundColor: '#1A7F4B',
    borderColor: '#1A7F4B',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 10.5,
  },
});
