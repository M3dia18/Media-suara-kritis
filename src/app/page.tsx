import { Header } from "@/components/layout/Header";
import { MainContent } from "@/components/layout/MainContent";
import { Footer } from "@/components/layout/Footer";
import { AdSidebar } from "@/components/layout/AdSidebar"; // Import AdSidebar

export default function Home() {
  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex min-h-[calc(100vh-var(--header-height)-var(--footer-height))] bg-main-content-bg"> {/* Use flex for main layout and apply new background */}
        <AdSidebar position="left" /> {/* Left Ad Sidebar */}
        <div className="flex-grow"> {/* Main content area */}
          <MainContent />
        </div>
        <AdSidebar position="right" /> {/* Right Ad Sidebar */}
      </main>
      <Footer />
    </div>
  );
}