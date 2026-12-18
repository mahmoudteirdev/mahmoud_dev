import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Mahmoud Teir | Software, Data & AI Developer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px',
          border: '16px solid #000000',
          fontFamily: 'monospace',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: '#ADFF2F',
              color: '#000000',
              border: '6px solid #000000',
              padding: '14px 28px',
              fontSize: 32,
              fontWeight: 900,
              boxShadow: '8px 8px 0px 0px #000000',
            }}
          >
            {'>_ MAHMOUD.DEV'}
          </div>
          <div
            style={{
              backgroundColor: '#000000',
              color: '#ADFF2F',
              padding: '12px 24px',
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            IUG • CLASS OF 2023
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.0,
              color: '#000000',
              textTransform: 'uppercase',
            }}
          >
            MAHMOUD TEIR
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: '#000000',
              color: '#ADFF2F',
              padding: '16px 28px',
              fontSize: 34,
              fontWeight: 900,
              width: '940px',
            }}
          >
            SOFTWARE · DATA ANALYTICS · APPLIED AI
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '6px solid #000000',
            paddingTop: '24px',
            fontSize: 24,
            fontWeight: 800,
            color: '#000000',
          }}
        >
          <span>NEXT.JS 16 // THREE.JS // NEON POSTGRESQL // AI SDK</span>
          <span
            style={{
              backgroundColor: '#ADFF2F',
              border: '4px solid #000000',
              padding: '8px 18px',
            }}
          >
            OPEN TO WORK
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
