import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NewRoleDialog } from "@/components/dialogs/new-role-dialog";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  User,
  Building,
  Target,
  CheckCircle,
  Edit,
  MoreHorizontal,
  Crown,
  Shield,
  Loader2,
} from "lucide-react";

export default function Roles() {
  const [isNewRoleOpen, setIsNewRoleOpen] = useState(false);

  // Fetch all circles first
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

  // Fetch all roles for all circles
  const { data: allRoles = [], isLoading } = useQuery({
    queryKey: ["/api/organizations/1/roles"],
  });

  // Helper function to find circle name by ID
  const getCircleName = (circleId: number) => {
    const circle = circles.find((c: any) => c.id === circleId);
    return circle?.name || "Unknown Circle";
  };

  // Calculate stats from real data
  const totalRoles = allRoles.length;
  const filledRoles = allRoles.filter((role: any) => role.assignedUserId).length;
  const unfilledRoles = totalRoles - filledRoles;
  const coreRoles = allRoles.filter((role: any) => role.isCore).length;

  const getStatusColor = (isAssigned: boolean) => {
    return isAssigned
      ? "bg-success/10 text-success"
      : "bg-warning/10 text-warning";
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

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
                  <p className="text-2xl font-bold">{totalRoles}</p>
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
                  <p className="text-2xl font-bold">{filledRoles}</p>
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
                  <p className="text-2xl font-bold">{unfilledRoles}</p>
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
                  <p className="text-2xl font-bold">{coreRoles}</p>
                  <p className="text-sm text-gray-500">Core Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Roles List */}
        <div className="space-y-4">
          {allRoles.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No roles yet</h3>
                <p className="text-gray-500 mb-4">
                  Create your first role to get started with assignments
                </p>
                <Button onClick={() => setIsNewRoleOpen(true)}>
                  Create First Role
                </Button>
              </CardContent>
            </Card>
          ) : (
            allRoles.map((role: any) => (
              <Card key={role.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-3">
                        {role.isCore && (
                          <Crown className="h-5 w-5 text-warning" />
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
                            <span>{getCircleName(role.circleId)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(!!role.assignedUserId)}>
                        {role.assignedUserId ? "Filled" : "Unfilled"}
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
                        <p className="text-sm text-gray-600 ml-6">{role.purpose || "No purpose defined"}</p>
                      </div>

                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Shield className="h-4 w-4 text-gray-500" />
                          <h4 className="font-medium text-gray-900">Domain</h4>
                        </div>
                        <p className="text-sm text-gray-600 ml-6">{role.domain || "No domain defined"}</p>
                      </div>
                    </div>

                    {/* Assigned User */}
                    <div>
                      <div className="flex items-center space-x-2 mb-3">
                        <User className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Assigned Person</h4>
                      </div>
                      {role.assignedUserId ? (
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>
                              {getInitials(role.assignedUserName || role.assignedUserEmail || `User ${role.assignedUserId}`)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">
                              {role.assignedUserName || role.assignedUserEmail || `User ${role.assignedUserId}`}
                            </p>
                            <p className="text-sm text-gray-500">
                              Assigned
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
            ))
          )}
        </div>
      </div>

      <NewRoleDialog
        open={isNewRoleOpen}
        onOpenChange={setIsNewRoleOpen}
      />
    </>
  );
}