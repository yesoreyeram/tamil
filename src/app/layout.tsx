import "@fontsource-variable/inter";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/noto-serif-tamil";
import "@fontsource-variable/noto-sans-tamil";
import "./globals.css";
export const metadata = {
  title: "இலக்கியம் · Tamil Literature Atlas",
  description:
    "தமிழ் நூல்களைத் தேடி வாசிக்கவும். Explore Tamil literature with Project Madurai reading and download links.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ta">
      <body>{children}</body>
    </html>
  );
}
