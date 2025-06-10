import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NewCircleDialog } from "@/components/dialogs/new-circle-dialog";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building,
  Users,
  ChevronRight,
  Edit,
  MoreHorizontal,
  Plus,
  Target,
  FileText,
  Loader2,
} from "lucide-react";

export default function OrganizationStructure() {
  const [isNewCircleOpen, setIsNewCircleOpen] = useState(false);

  // Fetch circles from Notion
  const { data: circles = [], isLoading: circlesLoading } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

  // Fetch roles to count roles per circle
  const { data: allRoles = [] } = useQuery({
    queryKey: ["/api/organizations/1/roles"],
  });

  // Fetch tensions to check for open tensions per circle
  const { data: allTensions = [] } = useQuery({
    queryKey: ["/api/organizations/1/tensions"],
  });

  // Transform data for display
  const transformedCircles = circles.map((circle: any) => {
    const roleCount = allRoles.filter((role: any) => role.circleId === circle.id).length;
    const hasOpenTensions = allTensions.some((tension: any) => 
      tension.circleId === circle.id && tension.status === "Open"
    );
    
    const subCircles = circles.filter((c: any) => c.parentCircleId === circle.id).map((subCircle: any) => ({
      ...subCircle,
      roleCount: allRoles.filter((role: any) => role.circleId === subCircle.id).length,
      hasOpenTensions: allTensions.some((tension: any) => 
        tension.circleId === subCircle.id && tension.status === "Open"
      ),
      leadLink: "Not assigned",
    }));

    return {
      ...circle,
      roleCount,
      hasOpenTensions,
      leadLink: "Not assigned",
      subCircles,
    };
  }).filter((circle: any) => !circle.parentCircleId); // Only root circles

  return (
    <>
      <Header
        title="Organization Structure"
        subtitle="Manage circles, roles, and organizational hierarchy"
        onNewAction={() => setIsNewCircleOpen(true)}
        newActionLabel="New Circle"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search circles, roles..."
      />

      <div className="flex-1 overflow-auto p-6">
        {circlesLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
            <span className="ml-2 text-gray-500">Loading circles from Notion...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {transformedCircles.map((circle: any) => (
            <div key={circle.id} className="space-y-4">
              {/* Main Circle */}
              <Card className="border-2 border-primary/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                        <Building className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{circle.name}</CardTitle>
                        <p className="text-sm text-gray-500">
                          Lead Link: {circle.leadLink} • {circle.roleCount} roles • {circle.subCircles.length} sub-circles
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-success/10 text-success">
                        Active
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Target className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Purpose</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">{circle.purpose}</p>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">Domain</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">{circle.domain}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sub-circles */}
              <div className="ml-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Sub-circles</h3>
                  <Button variant="outline" size="sm" onClick={() => setIsNewCircleOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sub-circle
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {circle.subCircles.map((subCircle) => (
                    <Card key={subCircle.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-success rounded-lg flex items-center justify-center">
                              <Building className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">{subCircle.name}</h4>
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
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-3">
                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <Target className="h-3 w-3 text-gray-400" />
                              <span className="text-xs font-medium text-gray-500">Purpose</span>
                            </div>
                            <p className="text-xs text-gray-600 line-clamp-2">
                              {subCircle.purpose}
                            </p>
                          </div>

                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <Users className="h-3 w-3 text-gray-400" />
                              <span className="text-xs font-medium text-gray-500">Lead Link</span>
                            </div>
                            <p className="text-xs text-gray-600">{subCircle.leadLink}</p>
                          </div>

                          <div className="flex justify-between items-center pt-2">
                            <Button variant="outline" size="sm" className="text-xs">
                              View Details
                            </Button>
                            <ChevronRight className="h-4 w-4 text-gray-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Add New Sub-circle Card */}
                  <Card className="border-dashed border-2 border-gray-300 hover:border-primary/50 transition-colors cursor-pointer" onClick={() => setIsNewCircleOpen(true)}>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                        <Plus className="h-6 w-6 text-gray-400" />
                      </div>
                      <h4 className="font-medium text-gray-600 mb-1">Add Sub-circle</h4>
                      <p className="text-xs text-gray-500 text-center">
                        Create a new sub-circle within this circle
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>

      <NewCircleDialog
        open={isNewCircleOpen}
        onOpenChange={setIsNewCircleOpen}
      />
    </>
  );
}
