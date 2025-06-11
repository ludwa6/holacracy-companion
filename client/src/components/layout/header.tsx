import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Database, Zap, Settings } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onNewAction?: () => void;
  newActionLabel?: string;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  onStorageSettings?: () => void;
}

export default function Header({
  title,
  subtitle,
  onNewAction,
  newActionLabel = "New Item",
  searchPlaceholder = "Search...",
  onSearch,
  onStorageSettings,
}: HeaderProps) {
  const { data: storageMode } = useQuery<{ mode: string }>({
    queryKey: ["/api/storage/mode"],
    refetchInterval: 5000, // Check every 5 seconds
  });

  return (
    <div className="bg-surface border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
            {subtitle && (
              <p className="text-sm text-gray-500">{subtitle}</p>
            )}
          </div>
          {storageMode && (
            <Badge variant={storageMode.mode === 'postgresql' ? 'default' : 'secondary'} className="flex items-center space-x-1">
              {storageMode.mode === 'postgresql' ? (
                <>
                  <Zap className="h-3 w-3" />
                  <span>Fast Mode</span>
                </>
              ) : (
                <>
                  <Database className="h-3 w-3" />
                  <span>Live Mode</span>
                </>
              )}
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {onSearch && (
            <div className="relative">
              <Input
                type="text"
                placeholder={searchPlaceholder}
                className="w-80 pl-10"
                onChange={(e) => onSearch(e.target.value)}
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            </div>
          )}
          {onStorageSettings && (
            <Button variant="outline" size="sm" onClick={onStorageSettings} className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Storage</span>
            </Button>
          )}
          {onNewAction && (
            <Button onClick={onNewAction} className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>{newActionLabel}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
