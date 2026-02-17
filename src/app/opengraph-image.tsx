import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export const alt = 'Mindful | Reclaim Your Focus'
export const size = {
    width: 1200,
    height: 630,
}

export const contentType = 'image/png'

export default async function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    display: 'flex',
                    fontSize: 60,
                    color: 'white',
                    background: '#050505',
                    width: '100%',
                    height: '100%',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontFamily: 'sans-serif',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: '#10b981',
                        marginBottom: '40px',
                        boxShadow: '0 0 60px rgba(16, 185, 129, 0.4)',
                    }}
                >
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </div>
                <div style={{ fontSize: 80, fontWeight: 800, letterSpacing: '-0.05em' }}>
                    Mindful
                </div>
                <div style={{ fontSize: 32, marginTop: 20, color: '#94a3b8' }}>
                    Reclaim Your Focus from the Digital Noise
                </div>
            </div>
        ),
        {
            ...size,
        }
    )
}
