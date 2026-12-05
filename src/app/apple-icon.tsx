import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 42,
          background: 'linear-gradient(135deg, #2563EB 0%, #0F766E 100%)',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 0,
            height: 0,
            borderLeft: '20px solid transparent',
            borderRight: '20px solid transparent',
            borderTop: '24px solid #FFFFFF',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 34,
              height: 64,
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.45)',
            }}
          />
          <div
            style={{
              width: 40,
              height: 64,
              borderRadius: 10,
              background: '#FFFFFF',
            }}
          />
          <div
            style={{
              width: 34,
              height: 64,
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.45)',
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
