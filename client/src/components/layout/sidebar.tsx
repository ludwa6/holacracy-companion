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
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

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

export default function Sidebar() {
  const [location] = useLocation();
  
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

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="w-64 bg-surface border-r border-gray-200 flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-gray-200">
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

      {/* User Profile */}
      {user && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.profileImageUrl || ""} />
              <AvatarFallback>
                {(user.firstName?.[0] || "") + (user.lastName?.[0] || "")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName && user.lastName 
                  ? `${user.firstName} ${user.lastName}` 
                  : user.email?.split('@')[0] || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">Lead Link</p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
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
        <div className="flex items-center justify-between">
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
      </div>
    </div>
  );
}
