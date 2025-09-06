import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { CallLotoProvider } from "@/contexts/CallLotoContext";
import { ChatProvider } from "@/contexts/ChatContext";
import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        <AuthProvider>
          <ChatProvider>
            <CallLotoProvider>
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: "#363636",
                    color: "#fff",
                  },
                }}
              />
            </CallLotoProvider>
          </ChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
