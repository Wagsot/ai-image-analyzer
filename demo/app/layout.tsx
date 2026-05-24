export const metadata = { title: "AI Image Analyzer", description: "AI-powered image analysis with object detection and OCR" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "'Inter', -apple-system, sans-serif", background: "#0c0c0f", color: "#e0e0e0", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
