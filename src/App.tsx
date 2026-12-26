import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AdminTestimonials from "./pages/AdminTestimonials";
import HealthDeclaration from "./pages/HealthDeclaration";
import PostpartumHealthDeclaration from "./pages/PostpartumHealthDeclaration";
import HealthDeclarationsHub from "./pages/HealthDeclarationsHub";
import PriceQuoteCalculator from "./pages/PriceQuoteCalculator";
import HealthDeclarationChoiceModal from "./components/HealthDeclarationChoiceModal";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <HealthDeclarationChoiceModal />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/quote" element={<PriceQuoteCalculator />} />
          <Route path="/calculator" element={<PriceQuoteCalculator />} />
          <Route path="/health" element={<HealthDeclarationsHub />} />
          <Route path="/health-declaration" element={<HealthDeclarationsHub />} />
          <Route path="/health/general" element={<HealthDeclaration />} />
          <Route path="/health/postpartum" element={<PostpartumHealthDeclaration />} />
          <Route path="/admin" element={<AdminTestimonials />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
