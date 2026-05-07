import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/auth-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "PFC Command | Real Estate CRM",
  description: "AI-powered pre-foreclosure CRM",
  manifest: "/manifest.json",
};

export function viewport() {
    return {
        themeColor: [
            { media: "(prefers-color-scheme: light)", color: "#1f3864" },
            { media: "(prefers-color-scheme: dark)", color: "#1e293b" }
        ],
        width: "device-width",
        initialScale: 1,
        maximumScale: 1,
    }
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
