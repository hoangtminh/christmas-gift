import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import { NotificationProvider } from '@/hooks/useNotifications';
import { ChristmasMusicProvider } from '@/context/ChristmasMusicContext';
import { Toaster } from 'sonner';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#040A16',
};

export const metadata: Metadata = {
  title: 'WishfulTree 3D - Cây Thông Noel & Thiệp Chúc Đêm Giáng Sinh',
  description:
    'Không gian Giáng Sinh 3D ấm áp: Viết thiệp vẽ tay, trang trí cây thông riêng và cùng bạn bè gửi trao lời chúc đêm Noel.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Nunito:wght@500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#040A16] text-[#EED6BB] min-h-dvh antialiased selection:bg-[#B11E31] selection:text-[#EED6BB] font-quicksand">
        <AuthProvider>
          <NotificationProvider>
            <ChristmasMusicProvider>
              {children}
              <Toaster
                theme="dark"
                position="bottom-right"
                richColors
                closeButton
                toastOptions={{
                  style: {
                    background: '#0E2240',
                    border: '1px solid rgba(238, 214, 187, 0.28)',
                    color: '#EED6BB',
                  },
                }}
              />
            </ChristmasMusicProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
