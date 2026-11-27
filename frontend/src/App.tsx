import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";
import { ToastProvider } from "@/hooks/useToast";
import { PromptWorkspaceProvider } from "@/hooks/usePromptWorkspace";
import { HomePage } from "@/pages/HomePage";
import { ResultsPage } from "@/pages/ResultsPage";
import { GalleryPage } from "@/pages/GalleryPage";
import { GuidePage } from "@/pages/GuidePage";

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PromptWorkspaceProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-background text-foreground">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/results" element={<ResultsPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/guide" element={<GuidePage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
            <Toaster />
          </BrowserRouter>
        </PromptWorkspaceProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
