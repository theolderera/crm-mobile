import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

const sizes = { sm: 16, md: 24, lg: 40 };

export default function Spinner({ size = 'md', color = '#4F46E5' }: SpinnerProps) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 700,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [rotation]);

  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const s = sizes[size];

  return (
    <View style={[styles.container, { width: s, height: s }]}>
      <Animated.View
        style={[
          styles.spinner,
          { width: s, height: s, borderRadius: s / 2, borderColor: color, borderTopColor: 'transparent' },
          { transform: [{ rotate: spin }] },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  spinner: { borderWidth: 2.5 },
});
