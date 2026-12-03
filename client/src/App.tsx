import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Router as WouterRouter, Switch } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { IS_LOCAL } from "./lib/mode";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import PublicGarden from "./pages/PublicGarden";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Notes from "./pages/Notes";
import Stats from "./pages/Stats";
import Garden from "./pages/Garden";
import AppLayout from "./components/AppLayout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/entrar" component={Login} />
      <Route path="/jardin/:token">{(params: { token: string }) => <PublicGarden params={params} />}</Route>
      <Route path="/dashboard">
        <AppLayout><Dashboard /></AppLayout>
      </Route>
      <Route path="/courses">
        <AppLayout><Courses /></AppLayout>
      </Route>
      <Route path="/tasks">
        <AppLayout><Tasks /></AppLayout>
      </Route>
      <Route path="/calendar">
        <AppLayout><Calendar /></AppLayout>
      </Route>
      <Route path="/notes">
        <AppLayout><Notes /></AppLayout>
      </Route>
      <Route path="/stats">
        <AppLayout><Stats /></AppLayout>
      </Route>
      <Route path="/garden">
        <AppLayout><Garden /></AppLayout>
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-right" richColors />
          {/* GitHub Pages cannot rewrite deep links, so the static build routes by #hash. */}
          {IS_LOCAL ? (
            <WouterRouter hook={useHashLocation}>
              <Router />
            </WouterRouter>
          ) : (
            <Router />
          )}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
