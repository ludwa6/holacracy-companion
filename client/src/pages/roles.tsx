import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NewRoleDialog } from "@/components/dialogs/new-role-dialog";
import { useState } from "react";
import {
  Users,
  User,
  Building,
  Target,
  CheckCircle,
  Edit,
  MoreHorizontal,
  Plus,
  Crown,
  Shield,
} from "lucide-react";

export default function Roles() {
  const [isNewRoleOpen, setIsNewRoleOpen] = useState(false);

  // Mock data - in real app this would come from API
  const mockRoles = [
    {
      id: 1,
      name: "Lead Link",
      purpose: "To steward the overall purpose and strategy of the circle",
      domain: "Circle governance, strategy, role assignments",
      accountabilities: [
        "Assigning Partners to Roles within the Circle",
        "Defining Priorities and Strategies for the Circle",
        "Monitoring the fit between Partners and Roles"
      ],
      assignedUser: {
        id: "1",
        name: "John Smith",
        email: "john@acme.com",
        avatar: null,
      },
      circle: "General Company Circle",
      isCore: true,
      status: "active",
    },
    {
      id: 2,
      name: "Marketing Manager",
      purpose: "To attract and engage potential customers",
      domain: "Marketing campaigns, brand messaging, customer acquisition",
      accountabilities: [
        "Developing marketing strategies and campaigns",
        "Managing brand consistency across channels",
        "Tracking marketing performance metrics"
      ],
      assignedUser: {
        id: "2",
        name: "Sarah Chen",
        email: "sarah@acme.com",
        avatar: null,
      },
      circle: "Marketing Circle",
      isCore: false,
      status: "active",
    },
    {
      id: 3,
      name: "Content Creator",
      purpose: "To create engaging content that supports marketing goals",
      domain: "Blog posts, social media content, marketing materials",
      accountabilities: [
        "Creating blog posts and articles",
        "Managing social media content calendar",
        "Producing marketing collateral"
      ],
      assignedUser: null,
      circle: "Marketing Circle",
      isCore: false,
      status: "unfilled",
    },
    {
      id: 4,
      name: "Operations Lead",
      purpose: "To ensure smooth daily operations and customer satisfaction",
      domain: "Operational processes, customer support, service delivery",
      accountabilities: [
        "Overseeing daily operational activities",
        "Managing customer support processes",
        "Ensuring service quality standards"
      ],
      assignedUser: {
        id: "3",
        name: "Mike Rodriguez",
        email: "mike@acme.com",
        avatar: null,
      },
      circle: "Operations Circle",
      isCore: false,
      status: "active",
    },
    {
      id: 5,
      name: "Technical Architect",
      purpose: "To design and oversee technical architecture decisions",
      domain: "System architecture, technical standards, technology roadmap",
      accountabilities: [
        "Defining technical architecture guidelines",
        "Reviewing major technical decisions",
        "Maintaining technology roadmap"
      ],
      assignedUser: {
        id: "4",
        name: "Emma Wilson",
        email: "emma@acme.com",
        avatar: null,
      },
      circle: "Technology Circle",
      isCore: false,
      status: "active",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-success/10 text-success";
      case "unfilled":
        return "bg-warning/10 text-warning";
      case "inactive":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <>
      <Header
        title="Roles & Assignments"
        subtitle="Manage role definitions and team member assignments"
        onNewAction={() => setIsNewRoleOpen(true)}
        newActionLabel="New Role"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search roles, people..."
      />

      <div className="flex-1 overflow-auto p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">47</p>
                  <p className="text-sm text-gray-500">Total Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">42</p>
                  <p className="text-sm text-gray-500">Filled Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                  <User className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">5</p>
                  <p className="text-sm text-gray-500">Unfilled Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-secondary-app/10 rounded-lg flex items-center justify-center">
                  <Crown className="h-5 w-5 text-secondary-app" />
                </div>
                <div>
                  <p className="text-2xl font-bold">8</p>
                  <p className="text-sm text-gray-500">Core Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Roles List */}
        <div className="space-y-4">
          {mockRoles.map((role) => (
            <Card key={role.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-3">
                      {role.isCore && (
                        <Crown className="h-5 w-5 text-warning" title="Core Role" />
                      )}
                      <div>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          <span>{role.name}</span>
                          {role.isCore && (
                            <Badge variant="outline" className="text-xs">
                              Core
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Building className="h-4 w-4" />
                          <span>{role.circle}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(role.status)}>
                      {role.status === "unfilled" ? "Unfilled" : "Active"}
                    </Badge>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Role Details */}
                  <div className="lg:col-span-2 space-y-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Target className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Purpose</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">{role.purpose}</p>
                    </div>

                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Shield className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Domain</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">{role.domain}</p>
                    </div>

                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Accountabilities</h4>
                      </div>
                      <ul className="text-sm text-gray-600 ml-6 space-y-1">
                        {role.accountabilities.map((accountability, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <span className="text-gray-400 mt-1">•</span>
                            <span>{accountability}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Assigned User */}
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <User className="h-4 w-4 text-gray-500" />
                      <h4 className="font-medium text-gray-900">Assigned Person</h4>
                    </div>
                    {role.assignedUser ? (
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={role.assignedUser.avatar || ""} />
                          <AvatarFallback>
                            {getInitials(role.assignedUser.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {role.assignedUser.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {role.assignedUser.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-warning/5 border border-warning/20 rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <User className="h-4 w-4 text-warning" />
                          <span className="text-sm font-medium text-warning">
                            No one assigned
                          </span>
                        </div>
                        <Button variant="outline" size="sm" className="w-full">
                          Assign Person
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <NewRoleDialog
        open={isNewRoleOpen}
        onOpenChange={setIsNewRoleOpen}
      />
    </>
  );
}
