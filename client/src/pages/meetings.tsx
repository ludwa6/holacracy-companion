import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MeetingCard } from "@/components/meetings/meeting-card";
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
  Calendar,
  Clock,
  Users,
  PlayCircle,
  CheckCircle,
  XCircle,
  Plus,
} from "lucide-react";

export default function Meetings() {
  const [circleFilter, setCircleFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query meetings - using mock organization ID 1 for now
  const { data: meetings = [], isLoading: meetingsLoading } = useQuery({
    queryKey: ["/api/organizations/1/meetings"],
    enabled: true,
  });

  // Debug log to understand meeting data structure
  console.log("Raw meeting data:", meetings);

  // Query circles for filter dropdown
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
    enabled: true,
  });

  // Update meeting status mutation
  const updateMeetingMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      await apiRequest("PUT", `/api/meetings/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/meetings"] });
      toast({
        title: "Success",
        description: "Meeting updated successfully",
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

  // Filter meetings based on selected filters
  const filteredMeetings = meetings.filter((meeting: any) => {
    if (circleFilter !== "all" && meeting.circleId !== parseInt(circleFilter)) return false;
    if (typeFilter !== "all" && meeting.meetingType !== typeFilter) return false;
    return true;
  });

  // Group meetings by status
  const scheduledMeetings = filteredMeetings.filter((m: any) => m.status === "scheduled");
  const inProgressMeetings = filteredMeetings.filter((m: any) => m.status === "in_progress");
  const completedMeetings = filteredMeetings.filter((m: any) => m.status === "completed");
  const cancelledMeetings = filteredMeetings.filter((m: any) => m.status === "cancelled");

  // Stats calculation
  const stats = {
    total: meetings.length,
    scheduled: meetings.filter((m: any) => m.status === "scheduled").length,
    inProgress: meetings.filter((m: any) => m.status === "in_progress").length,
    completed: meetings.filter((m: any) => m.status === "completed").length,
    thisWeek: meetings.filter((m: any) => {
      const meetingDate = new Date(m.scheduledAt);
      const now = new Date();
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return meetingDate >= now && meetingDate <= weekFromNow;
    }).length,
  };

  const handleStatusUpdate = (meetingId: number, newStatus: string) => {
    const updates: any = { status: newStatus };
    if (newStatus === "in_progress") {
      updates.startedAt = new Date().toISOString();
    } else if (newStatus === "completed") {
      updates.endedAt = new Date().toISOString();
    }
    updateMeetingMutation.mutate({ id: meetingId, updates });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "in_progress":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "completed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  if (meetingsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <Header
        title="Governance Meetings"
        subtitle="Schedule and manage governance meetings"
        onNewAction={() => console.log("New meeting")}
        newActionLabel="Schedule Meeting"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search meetings..."
      />

      <div className="flex-1 overflow-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-gray-500">Total Meetings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.scheduled}</p>
                  <p className="text-sm text-gray-500">Scheduled</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <PlayCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.inProgress}</p>
                  <p className="text-sm text-gray-500">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                  <p className="text-sm text-gray-500">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.thisWeek}</p>
                  <p className="text-sm text-gray-500">This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

              <div>
                <label className="text-sm font-medium mb-2 block">Meeting Type</label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="governance">Governance</SelectItem>
                    <SelectItem value="tactical">Tactical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCircleFilter("all");
                    setTypeFilter("all");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Meetings by Status */}
        <Tabs defaultValue="scheduled" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="scheduled" className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Scheduled ({scheduledMeetings.length})</span>
            </TabsTrigger>
            <TabsTrigger value="in_progress" className="flex items-center space-x-2">
              <PlayCircle className="h-4 w-4" />
              <span>In Progress ({inProgressMeetings.length})</span>
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Completed ({completedMeetings.length})</span>
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex items-center space-x-2">
              <XCircle className="h-4 w-4" />
              <span>Cancelled ({cancelledMeetings.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scheduled" className="space-y-4">
            {scheduledMeetings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled meetings</h3>
                  <p className="text-gray-500 text-center max-w-md mb-4">
                    Schedule your first governance meeting to start processing tensions and making organizational decisions.
                  </p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Meeting
                  </Button>
                </CardContent>
              </Card>
            ) : (
              scheduledMeetings.map((meeting: any) => {
                const circle = circles.find((c: any) => c.id === meeting.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    onStatusUpdate={handleStatusUpdate}
                    getStatusColor={getStatusColor}
                    circleName={circleName}
                    participantCount={3}
                    tensionCount={2}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="in_progress" className="space-y-4">
            {inProgressMeetings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <PlayCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings in progress</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Active governance meetings will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              inProgressMeetings.map((meeting: any) => {
                const circle = circles.find((c: any) => c.id === meeting.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    onStatusUpdate={handleStatusUpdate}
                    getStatusColor={getStatusColor}
                    circleName={circleName}
                    participantCount={3}
                    tensionCount={2}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedMeetings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CheckCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No completed meetings</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Completed governance meetings will appear here with their outcomes and decisions.
                  </p>
                </CardContent>
              </Card>
            ) : (
              completedMeetings.map((meeting: any) => {
                const circle = circles.find((c: any) => c.id === meeting.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    onStatusUpdate={handleStatusUpdate}
                    getStatusColor={getStatusColor}
                    circleName={circleName}
                    participantCount={3}
                    tensionCount={2}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-4">
            {cancelledMeetings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <XCircle className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No cancelled meetings</h3>
                  <p className="text-gray-500 text-center max-w-md">
                    Cancelled meetings will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              cancelledMeetings.map((meeting: any) => {
                const circle = circles.find((c: any) => c.id === meeting.circleId);
                const circleName = circle?.name || "Unknown Circle";
                
                return (
                  <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    onStatusUpdate={handleStatusUpdate}
                    getStatusColor={getStatusColor}
                    circleName={circleName}
                    participantCount={3}
                    tensionCount={2}
                  />
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
