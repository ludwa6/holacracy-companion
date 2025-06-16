import { Link, useLocation } from "wouter";
// Removed authentication - app is now public
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  BarChart3, 
  Building, 
  Users, 
  AlertTriangle, 
  Calendar, 
  FileText, 
  ChartBar, 
  Network,
  BookOpen,
  Settings,
  ChevronDown,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Context", href: "/context", icon: BookOpen },
  { name: "Organization Structure", href: "/structure", icon: Building },
  { name: "Roles & Assignments", href: "/roles", icon: Users },
  { name: "Tensions", href: "/tensions", icon: AlertTriangle },
  { name: "Governance Meetings", href: "/meetings", icon: Calendar },
  { name: "Policies", href: "/policies", icon: FileText },
  { name: "Reports", href: "/reports", icon: ChartBar },
  { name: "Network Map", href: "/network-map", icon: Network },
];

// Storage Mode Switcher Component
function StorageModeSwitcher() {
  const { data: storageMode } = useQuery({
    queryKey: ["/api/storage/mode"],
    refetchInterval: 5000,
  });

  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitch = async (newMode: string) => {
    if (isSwitching) return;
    
    setIsSwitching(true);
    try {
      const response = await fetch("/api/storage/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: newMode }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to switch storage mode");
      }
      
      // Reload page to refresh all data
      window.location.reload();
    } catch (error) {
      console.error("Error switching storage mode:", error);
    } finally {
      setIsSwitching(false);
    }
  };

  const currentMode = (storageMode as any)?.mode || 'notion';

  return (
    <div className="bg-slate-100 rounded-lg p-3">
      <div className="text-xs font-medium text-gray-700 mb-2">Storage Mode</div>
      <div className="flex space-x-2">
        <button
          onClick={() => handleSwitch('notion')}
          disabled={isSwitching}
          className={cn(
            "px-2 py-1 text-xs rounded transition-colors",
            currentMode === 'notion'
              ? "bg-primary text-white"
              : "bg-white text-gray-600 hover:bg-gray-50"
          )}
        >
          Notion
        </button>
        <button
          onClick={() => handleSwitch('postgresql')}
          disabled={isSwitching}
          className={cn(
            "px-2 py-1 text-xs rounded transition-colors",
            currentMode === 'postgresql'
              ? "bg-primary text-white"
              : "bg-white text-gray-600 hover:bg-gray-50"
          )}
        >
          PostgreSQL
        </button>
      </div>
      {isSwitching && (
        <div className="text-xs text-gray-500 mt-1">Switching...</div>
      )}
    </div>
  );
}

export default function Sidebar() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { data: organization } = useQuery({
    queryKey: ["/api/organizations/1"],
  });
  // App is now public - no authentication required
  const user = null;

  // Query real tension count for sidebar badge
  const { data: tensions = [] } = useQuery({
    queryKey: ["/api/organizations/1/tensions"],
    enabled: true,
  });

  const openTensionCount = (tensions as any[]).filter((t: any) => t.status === 'Open').length;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-surface border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-lg font-semibold text-gray-900">HolaFlow</h1>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        "lg:w-64 bg-surface border-r border-gray-200 flex flex-col",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo and Brand - Desktop only */}
        <div className="hidden lg:block p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">HolaFlow</h1>
              <p className="text-xs text-gray-500">Governance Platform</p>
            </div>
          </div>
        </div>

        {/* Mobile header spacing */}
        <div className="lg:hidden h-16 flex-shrink-0" />

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href} onClick={closeMobileMenu}>
                <div
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                  {item.name === "Tensions" && openTensionCount > 0 && (
                    <span className="ml-auto bg-warning text-white text-xs px-2 py-1 rounded-full">
                      {openTensionCount}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Organization Selector */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-success rounded flex items-center justify-center">
                <Building className="h-3 w-3 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-900">
                {organization?.name || "Loading..."}
              </span>
            </div>
            <Button variant="ghost" size="sm">
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Storage Mode Switcher */}
          <StorageModeSwitcher />
        </div>
      </div>
    </>
  );
}