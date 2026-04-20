// Animated morph background — ember & void blobs
import { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, Easing } from 'react-native';
import { colors } from '../design/tokens';

const { width, height } = Dimensions.get('window');

export function MorphBackground() {
  // Rotation animations
  const rotation1 = useRef(new Animated.Value(0)).current;
  const rotation2 = useRef(new Animated.Value(0)).current;

  // Scale breathing
  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1.1)).current;
  const scale3 = useRef(new Animated.Value(0.9)).current;

  // Position drift
  const translateX1 = useRef(new Animated.Value(0)).current;
  const translateY1 = useRef(new Animated.Value(0)).current;
  const translateX2 = useRef(new Animated.Value(0)).current;
  const translateY2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slow clockwise rotation for ember
    Animated.loop(
      Animated.timing(rotation1, {
        toValue: 1,
        duration: 25000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Slow counter-clockwise rotation for void
    Animated.loop(
      Animated.timing(rotation2, {
        toValue: -1,
        duration: 30000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Breathing scale animations
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale1, {
          toValue: 1.2,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scale1, {
          toValue: 1,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(scale2, {
          toValue: 0.85,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scale2, {
          toValue: 1.15,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(scale3, {
          toValue: 1.1,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scale3, {
          toValue: 0.9,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Drift animations
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX1, {
          toValue: 40,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateX1, {
          toValue: -40,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY1, {
          toValue: 50,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY1, {
          toValue: -50,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX2, {
          toValue: -35,
          duration: 10000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateX2, {
          toValue: 35,
          duration: 10000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY2, {
          toValue: -45,
          duration: 7500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY2, {
          toValue: 45,
          duration: 7500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const spin1 = rotation1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spin2 = rotation2.interpolate({
    inputRange: [-1, 0],
    outputRange: ['-360deg', '0deg'],
  });

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {/* Large ember blob - top */}
      <Animated.View
        style={{
          position: 'absolute',
          top: -height * 0.25,
          right: -width * 0.2,
          width: width * 1.1,
          height: width * 1.1,
          borderRadius: width * 0.55,
          backgroundColor: colors.teamA,
          opacity: 0.15,
          transform: [
            { scale: scale1 },
            { translateX: translateX1 },
            { translateY: translateY1 },
            { rotate: spin1 },
          ],
        }}
      />

      {/* Large void blob - bottom */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: -height * 0.2,
          left: -width * 0.25,
          width: width * 1.2,
          height: width * 1.2,
          borderRadius: width * 0.6,
          backgroundColor: colors.teamB,
          opacity: 0.15,
          transform: [
            { scale: scale2 },
            { translateX: translateX2 },
            { translateY: translateY2 },
            { rotate: spin2 },
          ],
        }}
      />

      {/* Medium ember accent - middle right */}
      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.4,
          right: -width * 0.15,
          width: width * 0.6,
          height: width * 0.6,
          borderRadius: width * 0.3,
          backgroundColor: colors.teamA,
          opacity: 0.1,
          transform: [
            { scale: scale3 },
            { rotate: spin2 },
          ],
        }}
      />

      {/* Medium void accent - middle left */}
      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.25,
          left: -width * 0.2,
          width: width * 0.5,
          height: width * 0.5,
          borderRadius: width * 0.25,
          backgroundColor: colors.teamB,
          opacity: 0.08,
          transform: [
            { scale: scale1 },
            { rotate: spin1 },
          ],
        }}
      />

      {/* Small ember dot */}
      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.6,
          left: width * 0.1,
          width: width * 0.25,
          height: width * 0.25,
          borderRadius: width * 0.125,
          backgroundColor: colors.teamA,
          opacity: 0.06,
          transform: [
            { scale: scale2 },
          ],
        }}
      />

      {/* Small void dot */}
      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.15,
          right: width * 0.15,
          width: width * 0.2,
          height: width * 0.2,
          borderRadius: width * 0.1,
          backgroundColor: colors.teamB,
          opacity: 0.06,
          transform: [
            { scale: scale3 },
          ],
        }}
      />
    </View>
  );
}
