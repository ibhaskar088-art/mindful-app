import Link from 'next/link'

export default function NotFound() {
    return (
        <div className="flex-center" style={{
            height: "100vh",
            flexDirection: "column",
            textAlign: "center",
            padding: "2rem"
        }}>
            <h2 style={{ fontSize: "6rem", fontWeight: "800", color: "var(--accent-primary)", marginBottom: "1rem" }}>404</h2>
            <p style={{ fontSize: "1.5rem", marginBottom: "2rem", color: "var(--text-muted)" }}>Lost in the digital noise?</p>
            <Link href="/" className="btn btn-primary">
                Return to Focus
            </Link>
        </div>
    )
}
