import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface LogoProps {
  size?: number;
}

export default function Logo({ size = 60 }: LogoProps) {
  return (
    <Svg
      viewBox="0 0 110 100"
      width={size}
      height={(size * 100) / 110}
      fill="none"
    >
      <Path
        transform="translate(20 14)"
        d="M0 0 H80 V48 H16 V64 H80 V80 H0 V32 H64 V16 H0 Z"
        fill="#93C5FD"
      />
      <Path
        transform="translate(8 6)"
        d="M0 0 H80 V48 H16 V64 H80 V80 H0 V32 H64 V16 H0 Z"
        fill="#1E40AF"
      />
    </Svg>
  );
}
