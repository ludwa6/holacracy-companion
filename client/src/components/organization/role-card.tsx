import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Building, 
  Target, 
  Shield, 
  CheckCircle, 
  Edit, 
  Crown,
  MoreHorizontal 
} from "lucide-react";

interface RoleCardProps {
  role: {
    id: number;
    name: string;
    purpose?: string;
    domain?: string;
    accountabilities?: string[];
    assignedUserId?: string | null;
    isCore: boolean;
    isActive: boolean;
  };
  assignedUser?: {
    id: string;
    name: string;
    email: string;
    profileImageUrl?: string;
  } | null;
  circleName?: string;
  onEdit?: (roleId: number) => void;
  onAssign?: (roleId: number) => void;
}

export function RoleCard({
  role,
  assignedUser,
  circleName,
  onEdit,
  onAssign,
}: RoleCardProps) {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getStatusColor = (hasUser: boolean) => {
    return hasUser
      ? "bg-green-100 text-green-800"
      : "bg-orange-100 text-orange-800";
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {role.isCore && (
              <Crown className="h-5 w-5 text-amber-500" title="Core Role" />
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
              {circleName && (
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Building className="h-4 w-4" />
                  <span>{circleName}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(!!assignedUser)}>
              {assignedUser ? "Filled" : "Unfilled"}
            </Badge>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(role.id)}>
                <Edit className="h-4 w-4" />
              </Button>
            )}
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
            {role.purpose && (
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="h-4 w-4 text-gray-500" />
                  <h4 className="font-medium text-gray-900">Purpose</h4>
                </div>
                <p className="text-sm text-gray-600 ml-6">{role.purpose}</p>
              </div>
            )}

            {role.domain && (
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Shield className="h-4 w-4 text-gray-500" />
                  <h4 className="font-medium text-gray-900">Domain</h4>
                </div>
                <p className="text-sm text-gray-600 ml-6">{role.domain}</p>
              </div>
            )}

            {role.accountabilities && role.accountabilities.length > 0 && (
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
            )}
          </div>

          {/* Assigned User */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <User className="h-4 w-4 text-gray-500" />
              <h4 className="font-medium text-gray-900">Assigned Person</h4>
            </div>
            {assignedUser ? (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={assignedUser.profileImageUrl || ""} />
                  <AvatarFallback>
                    {getInitials(assignedUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {assignedUser.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {assignedUser.email}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <User className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-800">
                    No one assigned
                  </span>
                </div>
                {onAssign && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => onAssign(role.id)}
                  >
                    Assign Person
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
