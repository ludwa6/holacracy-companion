import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/header";
import { NewTensionDialog } from "@/components/dialogs/new-tension-dialog";
import { StorageModeDialog } from "@/components/dialogs/storage-mode-dialog";
import { AIAssistant } from "@/components/ai-assistant";
import { useState } from "react";
import {
  Building,
  Users,
  AlertTriangle,
  Calendar,
  Plus,
  ChevronRight,
  Clock,
  User,
  List,
  CheckCircle,
  Edit,
  ExternalLink,
  Database,
  Settings
} from "lucide-react";

export default function Dashboard() {
  const [isNewTensionOpen, setIsNewTensionOpen] = useState(false);
  const [isStorageModeOpen, setIsStorageModeOpen] = useState(false);

  // Query real dashboard statistics from the database
  const { data: stats = {
    circleCount: 0,
    roleCount: 0,
    openTensionCount: 0,
    upcomingMeetingCount: 0,
  }, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/organizations/1/dashboard-stats"],
    enabled: true,
  });

  // Query real circles data
  const { data: circles = [], isLoading: circlesLoading } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
    enabled: true,
  });

  // Query real meetings data
  const { data: meetings = [], isLoading: meetingsLoading } = useQuery({
    queryKey: ["/api/organizations/1/meetings"],
    enabled: true,
  });

  // Query real tensions data for Recent Activity
  const { data: tensions = [], isLoading: tensionsLoading } = useQuery({
    queryKey: ["/api/organizations/1/tensions"],
    enabled: true,
  });

  // Query real roles data
  const { data: roles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ["/api/organizations/1/roles"],
    enabled: true,
  });



  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-error/10 text-error";
      case "high":
        return "bg-warning/10 text-warning";
      case "medium":
        return "bg-secondary-app/10 text-secondary-app";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <>
      <Header
        title="Dashboard"
        subtitle="Overview of your organization's governance health"
        onNewAction={() => setIsNewTensionOpen(true)}
        newActionLabel="New Tension"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search roles, circles, tensions..."
        onStorageSettings={() => setIsStorageModeOpen(true)}
      />

      <div className="flex-1 overflow-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Circles</p>
                  <p className="text-3xl font-bold text-gray-900">{statsLoading ? '...' : (stats as any).circleCount}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Building className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">Active organizational circles</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Defined Roles</p>
                  <p className="text-3xl font-bold text-gray-900">{statsLoading ? '...' : (stats as any).roleCount}</p>
                </div>
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-success" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">Total defined roles</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Open Tensions</p>
                  <p className="text-3xl font-bold text-gray-900">{statsLoading ? '...' : (stats as any).openTensionCount}</p>
                </div>
                <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-warning" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">Tensions awaiting processing</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Upcoming Meetings</p>
                  <p className="text-3xl font-bold text-gray-900">{statsLoading ? '...' : (stats as any).upcomingMeetingCount}</p>
                </div>
                <div className="w-12 h-12 bg-secondary-app/10 rounded-lg flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-secondary-app" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">Scheduled governance meetings</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Assistant - Full Width */}
        <div className="mb-8">
          <AIAssistant organizationId={1} />
        </div>

        {/* Organization Structure Overview & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Circle Structure */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Organization Structure</CardTitle>
                  <Button variant="outline" size="sm">
                    View Full Structure
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {circles.map((circle: any) => (
                    <div key={circle.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                            <Building className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{circle.name}</h4>
                            <p className="text-sm text-gray-500">
                              {circle.purpose || 'No purpose defined'}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-success/10 text-success">
                          {circle.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>

                      {/* Sub-circles */}
                      <div className="ml-11 space-y-2">
                        {circles.filter((subCircle: any) => subCircle.parentCircleId === circle.id).map((subCircle: any) => (
                          <div
                            key={subCircle.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                                <Building className="h-3 w-3 text-white" />
                              </div>
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">
                                  {subCircle.name}
                                </h5>
                                <p className="text-xs text-gray-500">
                                  {subCircle.purpose || 'Sub-circle'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span
                                className={`w-2 h-2 rounded-full bg-success`}
                                title="Active sub-circle"
                              />
                              <ChevronRight className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Show most recent tensions */}
                {(tensions as any[]).slice(0, 3).map((tension: any) => (
                  <div key={tension.id} className="flex items-start space-x-3 p-3 border border-gray-100 rounded-lg">
                    <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <AlertTriangle className="h-3 w-3 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {tension.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {tension.description && tension.description.length > 50 
                          ? `${tension.description.substring(0, 50)}...` 
                          : tension.description || 'No description'}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={tension.status === 'Open' ? 'destructive' : tension.status === 'In Process' ? 'default' : 'secondary'} className="text-xs">
                          {tension.status}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {tension.createdAt ? new Date(tension.createdAt).toLocaleDateString() : 'No date'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Show recent meetings */}
                {(meetings as any[]).slice(0, 2).map((meeting: any) => (
                  <div key={meeting.id} className="flex items-start space-x-3 p-3 border border-gray-100 rounded-lg">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Calendar className="h-3 w-3 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {meeting.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {meeting.purpose && meeting.purpose.length > 50 
                          ? `${meeting.purpose.substring(0, 50)}...` 
                          : meeting.purpose || 'No purpose defined'}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={meeting.status === 'Scheduled' ? 'default' : 'secondary'} className="text-xs">
                          {meeting.status}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {meeting.scheduledAt ? new Date(meeting.scheduledAt).toLocaleDateString() : 'No date'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(tensions as any[]).length === 0 && (meetings as any[]).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p>No recent activity</p>
                  </div>
                )}
              </div>
              <Button variant="outline" className="w-full mt-4">
                View All Activity
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Current Tensions & Upcoming Meetings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Tensions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Current Tensions</CardTitle>
                <Button className="bg-warning hover:bg-warning/90 text-white" size="sm">
                  Process All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tensions.slice(0, 3).map((tension: any) => (
                  <div key={tension.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 flex-1">{tension.title}</h4>
                      <Badge className={`ml-2 ${getPriorityColor(tension.priority || 'medium')}`}>
                        {tension.priority || 'medium'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{tension.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-500">
                          Status: <strong>{tension.status}</strong>
                        </span>
                        <span className="text-gray-500">
                          Circle: <strong>{tension.circleId || 'Unknown'}</strong>
                        </span>
                      </div>
                      <span className="text-gray-500">{tension.createdAt ? new Date(tension.createdAt).toLocaleDateString() : 'Recently'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Meetings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Upcoming Governance Meetings</CardTitle>
                <Button variant="outline" size="sm">
                  Schedule New
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {meetings.slice(0, 3).map((meeting: any) => (
                  <div key={meeting.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                      <Badge
                        className={
                          meeting.status === "scheduled"
                            ? "bg-primary/10 text-primary"
                            : "bg-gray-100 text-gray-600"
                        }
                      >
                        {meeting.status || 'Scheduled'}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>{meeting.scheduledAt ? new Date(meeting.scheduledAt).toLocaleDateString() : 'Date TBD'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{meeting.participantCount || 0} participants</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <List className="h-4 w-4 text-gray-400" />
                        <span>{meeting.tensionCount || 0} tensions to process</span>
                      </div>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      {meeting.status === "scheduled" ? (
                        <Button className="flex-1" size="sm">
                          Join Meeting
                        </Button>
                      ) : (
                        <Button variant="outline" className="flex-1" size="sm">
                          View Details
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <NewTensionDialog
        open={isNewTensionOpen}
        onOpenChange={setIsNewTensionOpen}
      />
      <StorageModeDialog
        open={isStorageModeOpen}
        onOpenChange={setIsStorageModeOpen}
      />
    </>
  );
}
