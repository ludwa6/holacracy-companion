import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onNewAction?: () => void;
  newActionLabel?: string;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
}

export default function Header({
  title,
  subtitle,
  onNewAction,
  newActionLabel = "New Item",
  searchPlaceholder = "Search...",
  onSearch,
}: HeaderProps) {
  return (
    <div className="bg-surface border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
          {subtitle && (
            <p className="text-sm text-gray-500">{subtitle}</p>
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
