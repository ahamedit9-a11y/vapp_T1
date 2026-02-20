import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import { getUserInfo } from "@/utils/supabase/getUserInfo";
import Header from "@/components/Header";
import { Providers } from "@/utils/userContext";
import 'react-toastify/dist/ReactToastify.css';
import { GoogleAnalytics } from '@next/third-parties/google'

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Vavanna Family App",
};




export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const data = await getUserInfo(false);

  return (
    <html lang="en">
      <head>
        
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}
      >
       
      
        <Providers data={data}>
        <Header isLoggedIn={!!data?.user} />
        {children}
        </Providers>
      
          <ToastContainer />
        
      </body>
      <GoogleAnalytics gaId="G-MXFCYDNLG0" />
    </html>
  );
}
