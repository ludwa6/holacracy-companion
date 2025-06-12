import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/header";
import { NewTensionDialog } from "@/components/dialogs/new-tension-dialog";
import { StorageModeDialog } from "@/components/dialogs/storage-mode-dialog";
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

  const mockSubCircles = [
    {
      id: 2,
      name: "Marketing Circle",
      roleCount: 6,
      hasOpenTensions: true,
    },
    {
      id: 3,
      name: "Operations Circle",
      roleCount: 8,
      hasOpenTensions: false,
    },
    {
      id: 4,
      name: "Technology Circle",
      roleCount: 5,
      hasOpenTensions: false,
    },
  ];

  const mockActivities = [
    {
      id: 1,
      type: "role_added",
      title: "New role Content Creator added to Marketing Circle",
      timeAgo: "2 hours ago",
      icon: Plus,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
    {
      id: 2,
      type: "tension_raised",
      title: "Tension raised: \"Need clearer customer feedback process\"",
      timeAgo: "5 hours ago",
      icon: AlertTriangle,
      iconColor: "text-warning",
      iconBg: "bg-warning/10",
    },
    {
      id: 3,
      type: "meeting_completed",
      title: "Governance meeting completed for Operations Circle",
      timeAgo: "1 day ago",
      icon: CheckCircle,
      iconColor: "text-success",
      iconBg: "bg-success/10",
    },
    {
      id: 4,
      type: "policy_updated",
      title: "Policy updated: \"Remote Work Guidelines\"",
      timeAgo: "2 days ago",
      icon: Edit,
      iconColor: "text-secondary-app",
      iconBg: "bg-secondary-app/10",
    },
  ];

  const mockTensions = [
    {
      id: 1,
      title: "Need clearer customer feedback process",
      description: "The current customer feedback collection is inconsistent across teams, leading to missed opportunities for improvement.",
      priority: "high",
      raisedBy: "Sarah Chen",
      circle: "Marketing",
      timeAgo: "3 days ago",
    },
    {
      id: 2,
      title: "Role clarity needed for DevOps responsibilities",
      description: "There's overlap between Operations and Technology circles regarding server maintenance and deployment processes.",
      priority: "medium",
      raisedBy: "Mike Rodriguez",
      circle: "Technology",
      timeAgo: "1 week ago",
    },
    {
      id: 3,
      title: "Budget approval process too slow",
      description: "Current budget approval workflow is causing delays in critical business decisions and vendor payments.",
      priority: "urgent",
      raisedBy: "David Kim",
      circle: "Operations",
      timeAgo: "2 days ago",
    },
  ];

  const mockMeetings = [
    {
      id: 1,
      title: "Marketing Circle Governance",
      scheduledDate: "Tomorrow",
      time: "2:00 PM - 3:30 PM",
      participants: 6,
      tensions: 3,
      status: "scheduled",
    },
    {
      id: 2,
      title: "Technology Circle Governance",
      scheduledDate: "Friday",
      time: "10:00 AM - 11:00 AM",
      participants: 4,
      tensions: 2,
      status: "scheduled",
    },
    {
      id: 3,
      title: "Operations Circle Governance",
      scheduledDate: "Next Week",
      time: "3:00 PM - 4:00 PM",
      participants: 7,
      tensions: 1,
      status: "scheduled",
    },
  ];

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
                  <p className="text-3xl font-bold text-gray-900">{stats.circleCount}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Building className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-success">+2</span>
                <span className="text-gray-500 ml-2">from last month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Defined Roles</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.roleCount}</p>
                </div>
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-success" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-success">+5</span>
                <span className="text-gray-500 ml-2">from last month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Open Tensions</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.openTensionCount}</p>
                </div>
                <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-warning" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-warning">-3</span>
                <span className="text-gray-500 ml-2">from last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Next Meeting</p>
                  <p className="text-lg font-bold text-gray-900">Tomorrow</p>
                </div>
                <div className="w-12 h-12 bg-secondary-app/10 rounded-lg flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-secondary-app" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">Marketing Circle</span>
              </div>
            </CardContent>
          </Card>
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
                  {mockCircles.map((circle) => (
                    <div key={circle.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                            <Building className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{circle.name}</h4>
                            <p className="text-sm text-gray-500">
                              {circle.roleCount} roles • {circle.subCircleCount} sub-circles
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-success/10 text-success">
                          Active
                        </Badge>
                      </div>

                      {/* Sub-circles */}
                      <div className="ml-11 space-y-2">
                        {mockSubCircles.map((subCircle) => (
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
                                  {subCircle.roleCount} roles
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  subCircle.hasOpenTensions ? "bg-warning" : "bg-success"
                                }`}
                                title={
                                  subCircle.hasOpenTensions ? "Has open tensions" : "All good"
                                }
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
                {mockActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div
                      className={`w-8 h-8 ${activity.iconBg} rounded-full flex items-center justify-center mt-1`}
                    >
                      <activity.icon className={`h-4 w-4 ${activity.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.timeAgo}</p>
                    </div>
                  </div>
                ))}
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
                {mockTensions.map((tension) => (
                  <div key={tension.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 flex-1">{tension.title}</h4>
                      <Badge className={`ml-2 ${getPriorityColor(tension.priority)}`}>
                        {tension.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{tension.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-500">
                          Raised by: <strong>{tension.raisedBy}</strong>
                        </span>
                        <span className="text-gray-500">
                          Circle: <strong>{tension.circle}</strong>
                        </span>
                      </div>
                      <span className="text-gray-500">{tension.timeAgo}</span>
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
                {mockMeetings.map((meeting) => (
                  <div key={meeting.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                      <Badge
                        className={
                          meeting.scheduledDate === "Tomorrow"
                            ? "bg-primary/10 text-primary"
                            : "bg-gray-100 text-gray-600"
                        }
                      >
                        {meeting.scheduledDate}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>{meeting.time}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{meeting.participants} participants</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <List className="h-4 w-4 text-gray-400" />
                        <span>{meeting.tensions} tensions to process</span>
                      </div>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      {meeting.scheduledDate === "Tomorrow" ? (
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
