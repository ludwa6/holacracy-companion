import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building, Users, Target, FileText, ChevronRight, Edit } from "lucide-react";

interface CircleCardProps {
  circle: {
    id: number;
    name: string;
    purpose?: string;
    domain?: string;
    leadLinkUserId?: string;
    isActive: boolean;
    parentCircleId?: number;
  };
  roleCount?: number;
  subCircleCount?: number;
  hasOpenTensions?: boolean;
  leadLinkName?: string;
  onEdit?: (circleId: number) => void;
  onView?: (circleId: number) => void;
}

export function CircleCard({
  circle,
  roleCount = 0,
  subCircleCount = 0,
  hasOpenTensions = false,
  leadLinkName,
  onEdit,
  onView,
}: CircleCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-base">{circle.name}</CardTitle>
              <p className="text-xs text-gray-500">
                {roleCount} roles {subCircleCount > 0 && `• ${subCircleCount} sub-circles`}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge
              variant={circle.isActive ? "default" : "secondary"}
              className={
                circle.isActive
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-600"
              }
            >
              {circle.isActive ? "Active" : "Inactive"}
            </Badge>
            <span
              className={`w-2 h-2 rounded-full ${
                hasOpenTensions ? "bg-orange-500" : "bg-green-500"
              }`}
              title={hasOpenTensions ? "Has open tensions" : "All good"}
            />
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(circle.id);
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0" onClick={() => onView?.(circle.id)}>
        <div className="space-y-3">
          {circle.purpose && (
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <Target className="h-3 w-3 text-gray-400" />
                <span className="text-xs font-medium text-gray-500">Purpose</span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 ml-5">
                {circle.purpose}
              </p>
            </div>
          )}

          {circle.domain && (
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <FileText className="h-3 w-3 text-gray-400" />
                <span className="text-xs font-medium text-gray-500">Domain</span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 ml-5">
                {circle.domain}
              </p>
            </div>
          )}

          {leadLinkName && (
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <Users className="h-3 w-3 text-gray-400" />
                <span className="text-xs font-medium text-gray-500">Lead Link</span>
              </div>
              <p className="text-xs text-gray-600 ml-5">{leadLinkName}</p>
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <Button variant="outline" size="sm" className="text-xs">
              View Details
            </Button>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
