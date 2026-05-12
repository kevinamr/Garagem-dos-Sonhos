// src/components/CarDetailModal.js
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';

const { height } = Dimensions.get('window');

export function CarDetailModal({ car, visible, isInWishlist, onClose, onAddToWishlist }) {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!car) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View
        style={[styles.backdrop, { opacity: backdropAnim }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View
        style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}
      >
        {/* Handle */}
        <View style={styles.handle} />

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Image */}
          <Image source={{ uri: car.image }} style={styles.image} resizeMode="cover" />

          {/* Badge */}
          <View style={styles.content}>
            <View style={styles.metaRow}>
              <View style={[styles.badge, { backgroundColor: car.badgeColor }]}>
                <Text style={styles.badgeText}>{car.badge}</Text>
              </View>
              <Text style={styles.year}>{car.year}</Text>
              <Text style={styles.price}>{car.price}</Text>
            </View>

            <Text style={styles.brand}>{car.brand}</Text>
            <Text style={styles.name}>{car.name}</Text>

            <Text style={styles.description}>{car.description}</Text>

            {/* CTA */}
            <Pressable
              style={[styles.addBtn, isInWishlist && styles.addedBtn]}
              onPress={() => {
                onAddToWishlist(car);
                if (isInWishlist) onClose();
              }}
            >
              <Text style={styles.addBtnText}>
                {isInWishlist ? 'Já na garagem ✓' : '+ Adicionar à Garagem'}
              </Text>
            </Pressable>

            <Pressable style={styles.closeLink} onPress={onClose}>
              <Text style={styles.closeLinkText}>Fechar</Text>
            </Pressable>
          </View>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: '#DDD',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: '#F0F0F0',
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
  },
  year: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  price: {
    fontSize: 13,
    color: '#E53935',
    fontWeight: '800',
  },
  brand: {
    fontSize: 10,
    color: '#AAAAAA',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginBottom: 3,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111',
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: '#555',
    marginBottom: 24,
  },
  addBtn: {
    backgroundColor: '#0A0A0A',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  addedBtn: {
    backgroundColor: '#1A7F4B',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  closeLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  closeLinkText: {
    color: '#999',
    fontSize: 14,
    fontWeight: '600',
  },
});
