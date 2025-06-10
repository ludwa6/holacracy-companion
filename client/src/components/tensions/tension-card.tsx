import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  AlertTriangle, 
  Clock, 
  User, 
  Building, 
  Edit, 
  MoreHorizontal,
  Calendar 
} from "lucide-react";

interface TensionCardProps {
  tension: {
    id: number;
    title: string;
    description?: string;
    priority: string;
    status: string;
    raisedByUserId: string;
    circleId: number;
    createdAt: string;
    resolvedAt?: string;
  };
  onStatusUpdate?: (tensionId: number, newStatus: string) => void;
  getPriorityColor?: (priority: string) => string;
  raisedByName?: string;
  circleName?: string;
}

export function TensionCard({
  tension,
  onStatusUpdate,
  getPriorityColor,
  raisedByName = "Unknown User",
  circleName = "Unknown Circle",
}: TensionCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return formatDate(dateString);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "processing":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "closed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  const defaultPriorityColor = (priority: string) => {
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

  const priorityColorClass = getPriorityColor ? getPriorityColor(tension.priority) : defaultPriorityColor(tension.priority);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
              <span className="line-clamp-2">{tension.title}</span>
            </CardTitle>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
              <div className="flex items-center space-x-1">
                <User className="h-4 w-4" />
                <span>{raisedByName}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Building className="h-4 w-4" />
                <span>{circleName}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{getTimeAgo(tension.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-start space-x-2 ml-4">
            <Badge className={priorityColorClass}>
              {tension.priority}
            </Badge>
            <Badge className={getStatusColor(tension.status)}>
              {tension.status}
            </Badge>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {tension.description && (
          <p className="text-gray-700 mb-4 whitespace-pre-wrap">
            {tension.description}
          </p>
        )}
        
        {tension.resolvedAt && (
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
            <Calendar className="h-4 w-4" />
            <span>Resolved on {formatDate(tension.resolvedAt)}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {onStatusUpdate && (
              <Select
                value={tension.status}
                onValueChange={(value) => onStatusUpdate(tension.id, value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline" size="sm">
              Add to Meeting
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
