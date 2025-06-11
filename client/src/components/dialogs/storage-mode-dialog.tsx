import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Zap, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface StorageModeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StorageModeDialog({ open, onOpenChange }: StorageModeDialogProps) {
  const { toast } = useToast();
  
  // Get current storage mode
  const { data: currentMode, isLoading } = useQuery<{ mode: string }>({
    queryKey: ["/api/storage/mode"],
    enabled: open,
  });

  const [selectedMode, setSelectedMode] = useState<string>("");

  // Storage switching mutation
  const switchStorageMutation = useMutation({
    mutationFn: async (mode: string) => {
      await apiRequest("POST", "/api/storage/switch", { mode });
    },
    onSuccess: () => {
      toast({
        title: "Storage Mode Updated",
        description: selectedMode === "postgresql" 
          ? "Switched to Fast Mode (PostgreSQL) with data sync completed"
          : "Switched to Live Mode (Notion API)",
      });
      
      // Clear all cached data when switching storage modes
      queryClient.clear();
      
      // Refetch storage mode
      queryClient.invalidateQueries({ queryKey: ["/api/storage/mode"] });
      
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Storage Switch Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (selectedMode && selectedMode !== currentMode?.mode) {
      switchStorageMutation.mutate(selectedMode);
    }
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Storage Mode</DialogTitle>
          <DialogDescription>
            Choose how data is accessed and stored in the application.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <RadioGroup
            value={selectedMode || currentMode?.mode}
            onValueChange={setSelectedMode}
            className="space-y-4"
          >
            {/* Fast Mode - PostgreSQL */}
            <Card className={`cursor-pointer transition-colors ${
              (selectedMode || currentMode?.mode) === "postgresql" 
                ? "border-primary bg-primary/5" 
                : "border-border"
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <RadioGroupItem value="postgresql" id="postgresql" className="mt-1" />
                  <div className="flex-1 space-y-2">
                    <Label htmlFor="postgresql" className="flex items-center space-x-2 cursor-pointer">
                      <Zap className="h-4 w-4 text-yellow-600" />
                      <span className="font-medium">Fast Mode</span>
                      <Badge variant="secondary" className="text-xs">PostgreSQL</Badge>
                    </Label>
                    <div className="text-sm text-muted-foreground">
                      <p>Ultra-fast local database with 10-50x performance improvement.</p>
                      <p className="mt-1">Data is synchronized from Notion when switching modes.</p>
                    </div>
                    <div className="text-xs text-green-600 font-medium">
                      ⚡ Recommended for daily use
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Mode - Notion */}
            <Card className={`cursor-pointer transition-colors ${
              (selectedMode || currentMode?.mode) === "notion" 
                ? "border-primary bg-primary/5" 
                : "border-border"
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <RadioGroupItem value="notion" id="notion" className="mt-1" />
                  <div className="flex-1 space-y-2">
                    <Label htmlFor="notion" className="flex items-center space-x-2 cursor-pointer">
                      <Database className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">Live Mode</span>
                      <Badge variant="outline" className="text-xs">Notion API</Badge>
                    </Label>
                    <div className="text-sm text-muted-foreground">
                      <p>Direct real-time access to your Notion workspace.</p>
                      <p className="mt-1">Always shows the latest data but may be slower.</p>
                    </div>
                    <div className="text-xs text-blue-600 font-medium">
                      🔄 Real-time data access
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </RadioGroup>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedMode || selectedMode === currentMode?.mode || switchStorageMutation.isPending}
            >
              {switchStorageMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Switching...
                </>
              ) : (
                "Switch Mode"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}