import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TensionCard } from "@/components/tensions/tension-card";
import { NewTensionDialog } from "@/components/dialogs/new-tension-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  TrendingUp,
} from "lucide-react";

// Status normalization function to map Notion statuses to frontend categories
const normalizeStatus = (status: string): string => {
  switch (status) {
    case "In Process":
      return "Processing";
    case "Open":
      return "Open";
    case "Resolved":
      return "Resolved";
    case "Closed":
      return "Resolved"; // Map closed to resolved for UI purposes
    default:
      return status;
  }
};

export default function Tensions() {
  const [isNewTensionOpen, setIsNewTensionOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [circleFilter, setCircleFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query tensions - using mock organization ID 1 for now
  const { data: tensions = [], isLoading: tensionsLoading } = useQuery({
    queryKey: ["/api/organizations/1/tensions"],
    enabled: true,
  });

  // Query circles for filter dropdown
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
    enabled: true,
  });

  // Update tension status mutation
  const updateTensionMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      await apiRequest("PUT", `/api/tensions/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/tensions"] });
      toast({
        title: "Success",
        description: "Tension updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter tensions based on selected filters
  const filteredTensions = tensions.filter((tension: any) => {
    if (statusFilter !== "all" && tension.status !== statusFilter) return false;
    if (priorityFilter !== "all" && tension.priority !== priorityFilter) return false;
    if (circleFilter !== "all" && tension.circleId !== parseInt(circleFilter)) return false;
    return true;
  });

  // Group tensions by normalized status
  const openTensions = filteredTensions.filter((t: any) => normalizeStatus(t.status) === "Open");
  const processingTensions = filteredTensions.filter((t: any) => normalizeStatus(t.status) === "Processing");
  const resolvedTensions = filteredTensions.filter((t: any) => normalizeStatus(t.status) === "Resolved");
  const closedTensions = filteredTensions.filter((t: any) => normalizeStatus(t.status) === "Resolved"); // Closed maps to resolved

  // Stats calculation using normalized statuses
  const stats = {
    total: tensions.length,
    open: tensions.filter((t: any) => normalizeStatus(t.status) === "Open").length,
    processing: tensions.filter((t: any) => normalizeStatus(t.status) === "Processing").length,
    resolved: tensions.filter((t: any) => normalizeStatus(t.status) === "Resolved").length,
    urgent: tensions.filter((t: any) => t.priority === "High").length,
  };

  const handleStatusUpdate = (tensionId: number, newStatus: string) => {
    const updates: any = { status: newStatus };
    if (newStatus === "resolved") {
      updates.resolvedAt = new Date().toISOString();
    }
    updateTensionMutation.mutate({ id: tensionId, updates });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "medium":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "low":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  if (tensionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <Header
        title="Tensions"
        subtitle="Track and process organizational tensions"
        onNewAction={() => setIsNewTensionOpen(true)}
        newActionLabel="New Tension"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search tensions..."
      />

      <div className="flex-1 overflow-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-gray-500">Total Tensions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.open}</p>
                  <p className="text-sm text-gray-500">Open</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.processing}</p>
                  <p className="text-sm text-gray-500">Processing</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.resolved}</p>
                  <p className="text-sm text-gray-500">Resolved</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.urgent}</p>
                  <p className="text-sm text-gray-500">Urgent</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <CardTitle className="text-lg">Filters</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Priority</label>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Circle</label>
                <Select value={circleFilter} onValueChange={setCircleFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Circles</SelectItem>
                    {circles.map((circle: any) => (
                      <SelectItem key={circle.id} value={circle.id.toString()}>
                        {circle.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStatusFilter("all");
                    setPriorityFilter("all");
                    setCircleFilter("all");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tensions by Status */}
        <Tabs defaultValue="open" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="open" className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Open ({openTensions.length})</span>
            </TabsTrigger>
            <TabsTrigger value="processing" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Processing ({processingTensions.length})</span>
            </TabsTrigger>
            <TabsTrigger value="resolved" className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Resolved ({resolvedTensions.length})</span>
            </TabsTrigger>
            <TabsTrigger value="closed" className="flex items-center space-x-2">
              <XCircle className="h-4 w-4" />
              <span>Closed ({closedTensions.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="open" className="space-y-4">
            {openTensions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CheckCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No open tensions</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Great! There are currently no open tensions. When someone identifies an issue or opportunity, it will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              openTensions.map((tension: any) => {
                const circle = circles.find((c: any) => c.id === tension.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <TensionCard
                    key={tension.id}
                    tension={tension}
                    onStatusUpdate={handleStatusUpdate}
                    getPriorityColor={getPriorityColor}
                    raisedByName="Current User"
                    circleName={circleName}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="processing" className="space-y-4">
            {processingTensions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tensions being processed</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Tensions currently being worked on in governance meetings will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              processingTensions.map((tension: any) => {
                const circle = circles.find((c: any) => c.id === tension.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <TensionCard
                    key={tension.id}
                    tension={tension}
                    onStatusUpdate={handleStatusUpdate}
                    getPriorityColor={getPriorityColor}
                    raisedByName="Current User"
                    circleName={circleName}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="resolved" className="space-y-4">
            {resolvedTensions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CheckCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No resolved tensions</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Successfully resolved tensions will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              resolvedTensions.map((tension: any) => {
                const circle = circles.find((c: any) => c.id === tension.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <TensionCard
                    key={tension.id}
                    tension={tension}
                    onStatusUpdate={handleStatusUpdate}
                    getPriorityColor={getPriorityColor}
                    raisedByName="Current User"
                    circleName={circleName}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="closed" className="space-y-4">
            {closedTensions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <XCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No closed tensions</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Tensions that have been closed without resolution will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              closedTensions.map((tension: any) => {
                const circle = circles.find((c: any) => c.id === tension.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <TensionCard
                    key={tension.id}
                    tension={tension}
                    onStatusUpdate={handleStatusUpdate}
                    getPriorityColor={getPriorityColor}
                    raisedByName="Current User"
                    circleName={circleName}
                  />
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>

      <NewTensionDialog
        open={isNewTensionOpen}
        onOpenChange={setIsNewTensionOpen}
      />
    </>
  );
}
