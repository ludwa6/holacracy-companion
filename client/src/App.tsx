import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Dashboard from "@/pages/dashboard";
import OrganizationStructure from "@/pages/organization-structure";
import Roles from "@/pages/roles";
import Tensions from "@/pages/tensions";
import Meetings from "@/pages/meetings";
import Policies from "@/pages/policies";
import Reports from "@/pages/reports";
import NetworkMap from "@/pages/network-map";
import Context from "@/pages/context";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  return (
    <Switch>
      <Route path="/landing" component={Landing} />
      <Route path="/login" component={Login} />
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-0 pt-16 lg:pt-0">
          <Route path="/" component={Dashboard} />
          <Route path="/context" component={Context} />
          <Route path="/structure" component={OrganizationStructure} />
          <Route path="/roles" component={Roles} />
          <Route path="/tensions" component={Tensions} />
          <Route path="/meetings" component={Meetings} />
          <Route path="/policies" component={Policies} />
          <Route path="/reports" component={Reports} />
          <Route path="/network-map" component={NetworkMap} />
        </div>
      </div>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
