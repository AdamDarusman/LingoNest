import "@fontsource-variable/plus-jakarta-sans";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";
import "./motion.css";
export const metadata = {
  title: "LingoNest · Belajar TOEFL",
  icons: { icon: "/logo.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
