// app/layout.tsx

export const metadata = {
  title: "BankAccessHub - Access Management",
  description: "User Access Management Workflow System with Delegation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          backgroundColor: "#f8fafc",
        }}
      >
        {children}
      </body>
    </html>
  );
}
