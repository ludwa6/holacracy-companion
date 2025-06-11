import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Database, 
  RotateCcw as Sync, 
  Play, 
  Square, 
  RefreshCw,
  Zap,
  Clock
} from "lucide-react";

interface StorageSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StorageSettingsDialog({ open, onOpenChange }: StorageSettingsDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch sync status
  const { data: syncStatus = {}, refetch: refetchStatus } = useQuery({
    queryKey: ["/api/sync/status"],
    enabled: open,
  });

  // Manual sync mutation
  const manualSyncMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/sync/manual");
    },
    onSuccess: () => {
      toast({
        title: "Sync Completed",
        description: "Data has been synchronized from Notion to PostgreSQL",
      });
      // Invalidate all data to refresh with synced data
      queryClient.invalidateQueries();
      refetchStatus();
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Start auto-sync mutation
  const startAutoSyncMutation = useMutation({
    mutationFn: async (intervalMinutes: number) => {
      await apiRequest("POST", "/api/sync/start", { intervalMinutes });
    },
    onSuccess: () => {
      toast({
        title: "Auto-Sync Started",
        description: "Automatic synchronization is now running",
      });
      refetchStatus();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Start Auto-Sync",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Stop auto-sync mutation
  const stopAutoSyncMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/sync/stop");
    },
    onSuccess: () => {
      toast({
        title: "Auto-Sync Stopped",
        description: "Automatic synchronization has been disabled",
      });
      refetchStatus();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Stop Auto-Sync",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Storage & Sync Settings</span>
          </DialogTitle>
          <DialogDescription>
            Manage data storage performance and synchronization between Notion and PostgreSQL
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Storage Mode Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Current Storage Mode</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-sm">
                      PostgreSQL (Fast)
                    </Badge>
                    <span className="text-sm text-gray-500">
                      Using database storage with sync
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Data is stored in PostgreSQL for fast access and synchronized with Notion periodically.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sync Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <Sync className="h-5 w-5" />
                <span>Data Synchronization</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Sync Status */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    (syncStatus as any)?.isRunning ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                  <div>
                    <p className="font-medium">
                      Auto-Sync {(syncStatus as any)?.isRunning ? 'Active' : 'Inactive'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {(syncStatus as any)?.isRunning 
                        ? 'Syncing every 15 minutes from Notion'
                        : 'Automatic synchronization is disabled'
                      }
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {(syncStatus as any)?.isRunning ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => stopAutoSyncMutation.mutate()}
                      disabled={stopAutoSyncMutation.isPending}
                    >
                      <Square className="h-4 w-4 mr-2" />
                      Stop
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startAutoSyncMutation.mutate(15)}
                      disabled={startAutoSyncMutation.isPending}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start
                    </Button>
                  )}
                </div>
              </div>

              {/* Manual Sync */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">Manual Sync</p>
                  <p className="text-sm text-gray-500">
                    Immediately sync all data from Notion to PostgreSQL
                  </p>
                </div>
                <Button
                  onClick={() => manualSyncMutation.mutate()}
                  disabled={manualSyncMutation.isPending}
                  size="sm"
                >
                  {manualSyncMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Sync Now
                </Button>
              </div>

              {/* Performance Info */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900">Performance Benefits</p>
                    <p className="text-sm text-blue-700">
                      PostgreSQL storage provides 10-50x faster data loading compared to direct Notion API calls.
                      Sync keeps your data up-to-date with changes made in Notion.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}