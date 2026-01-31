import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Splash from "./pages/Splash";
import Onboarding from "./pages/Onboarding";
import Home from "./pages/Home";
import CameraCapture from "./pages/CameraCapture";
import Analyzing from "./pages/Analyzing";
import Results from "./pages/Results";
import ScanHistory from "./pages/ScanHistory";
import ScanDetail from "./pages/ScanDetail";
import CompareScans from "./pages/CompareScans";
import Settings from "./pages/Settings";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import { useSettings } from "./hooks/useSettings";

const queryClient = new QueryClient();

// Route guard component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { settings } = useSettings();
  
  if (!settings.hasCompletedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes = () => {
  const { settings } = useSettings();
  
  return (
    <Routes>
      {/* Initial route - redirect based on onboarding status */}
      <Route 
        path="/" 
        element={
          settings.hasCompletedOnboarding 
            ? <Navigate to="/home" replace /> 
            : <Splash />
        } 
      />
      
      {/* Onboarding */}
      <Route path="/onboarding" element={<Onboarding />} />
      
      {/* Main app routes */}
      <Route path="/home" element={
        <ProtectedRoute><Home /></ProtectedRoute>
      } />
      
      <Route path="/capture" element={
        <ProtectedRoute><CameraCapture /></ProtectedRoute>
      } />
      
      <Route path="/analyzing" element={
        <ProtectedRoute><Analyzing /></ProtectedRoute>
      } />
      
      <Route path="/results/:id" element={
        <ProtectedRoute><Results /></ProtectedRoute>
      } />
      
      <Route path="/history" element={
        <ProtectedRoute><ScanHistory /></ProtectedRoute>
      } />
      
      <Route path="/scan/:id" element={
        <ProtectedRoute><ScanDetail /></ProtectedRoute>
      } />
      
      <Route path="/compare/:currentId/:previousId" element={
        <ProtectedRoute><CompareScans /></ProtectedRoute>
      } />
      
      <Route path="/settings" element={
        <ProtectedRoute><Settings /></ProtectedRoute>
      } />
      
      <Route path="/about" element={<About />} />
      
      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
