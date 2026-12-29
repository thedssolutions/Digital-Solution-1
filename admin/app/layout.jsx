import "./globals.css";
import { AdminAuthProvider } from "../components/auth/AdminAuthProvider";
import AdminShell from "../components/layout/AdminShell";

export const metadata = {
  title: "Digital Solution | Content Admin",
  description: "Manage website pages and SEO metadata.",
  icons: { icon: "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359287/digital-solution/assets/admin/Dssolution-logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AdminAuthProvider>
          <AdminShell>{children}</AdminShell>
        </AdminAuthProvider>
      </body>
    </html>
  );
}
