import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Instances from "./pages/Instances";
import Contacts from "./pages/Contacts";
import Campaigns from "./pages/Campaigns";
import AutoResponses from "./pages/AutoResponses";
import Chatbots from "./pages/Chatbots";
import FileManager from "./pages/FileManager";
import Templates from "./pages/Templates";
import APIManagement from "./pages/APIManagement";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/instances"} component={Instances} />
      <Route path={"/contacts"} component={Contacts} />
      <Route path={"/campaigns"} component={Campaigns} />
      <Route path={"/auto-responses"} component={AutoResponses} />
      <Route path={"/chatbots"} component={Chatbots} />
      <Route path={"/files"} component={FileManager} />
      <Route path={"/templates"} component={Templates} />
      <Route path={"/api-management"} component={APIManagement} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
