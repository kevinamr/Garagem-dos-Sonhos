// src/components/WishlistItem.js
import React, { useRef } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';

export function WishlistItem({ car, onRemove }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const handleRemove = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onRemove(car.id));
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
      ]}
    >
      <Image source={{ uri: car.image }} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.brand}>{car.brand}</Text>
        <Text style={styles.name}>{car.name}</Text>
        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: car.badgeColor }]}>
            <Text style={styles.badgeText}>{car.badge}</Text>
          </View>
          <Text style={styles.year}>{car.year}</Text>
          <Text style={styles.price}>{car.price}</Text>
        </View>
      </View>
      <Pressable style={styles.removeBtn} onPress={handleRemove}>
        <Text style={styles.removeBtnText}>Remover</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    alignItems: 'center',
  },
  image: {
    width: 90,
    height: 80,
    backgroundColor: '#F0F0F0',
  },
  info: {
    flex: 1,
    padding: 10,
  },
  brand: {
    fontSize: 9,
    color: '#999',
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111',
    letterSpacing: -0.2,
    marginBottom: 5,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
  },
  year: {
    fontSize: 11,
    color: '#888',
    fontWeight: '500',
  },
  price: {
    fontSize: 11,
    color: '#E53935',
    fontWeight: '700',
  },
  removeBtn: {
    marginRight: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E53935',
  },
  removeBtnText: {
    color: '#E53935',
    fontSize: 11,
    fontWeight: '700',
  },
});
