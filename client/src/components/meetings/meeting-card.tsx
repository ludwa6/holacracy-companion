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
  Calendar, 
  Clock, 
  Users, 
  List, 
  Building,
  PlayCircle,
  Pause,
  CheckCircle,
  ExternalLink,
  Edit,
  MoreHorizontal 
} from "lucide-react";

interface MeetingCardProps {
  meeting: {
    id: number;
    title: string;
    circleId: number;
    scheduledAt: string;
    startedAt?: string;
    endedAt?: string;
    status: string;
    meetingType: string;
    notes?: string;
  };
  onStatusUpdate?: (meetingId: number, newStatus: string) => void;
  getStatusColor?: (status: string) => string;
  circleName?: string;
  participantCount?: number;
  tensionCount?: number;
}

export function MeetingCard({
  meeting,
  onStatusUpdate,
  getStatusColor,
  circleName = "Unknown Circle",
  participantCount = 0,
  tensionCount = 0,
}: MeetingCardProps) {
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    };
  };

  const getRelativeTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInDays = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Tomorrow";
    if (diffInDays === -1) return "Yesterday";
    if (diffInDays > 1 && diffInDays <= 7) return `In ${diffInDays} days`;
    if (diffInDays < -1 && diffInDays >= -7) return `${Math.abs(diffInDays)} days ago`;
    return formatDateTime(dateString).date;
  };

  const defaultStatusColor = (status: string) => {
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

  const statusColorClass = getStatusColor ? getStatusColor(meeting.status) : defaultStatusColor(meeting.status);
  const { date, time } = formatDateTime(meeting.scheduledAt);
  const relativeTime = getRelativeTime(meeting.scheduledAt);

  const getActionButton = () => {
    switch (meeting.status) {
      case "scheduled":
        if (relativeTime === "Today" || relativeTime === "Tomorrow") {
          return (
            <Button className="flex-1">
              <PlayCircle className="h-4 w-4 mr-2" />
              Join Meeting
            </Button>
          );
        }
        return (
          <Button variant="outline" className="flex-1">
            View Details
          </Button>
        );
      case "in_progress":
        return (
          <Button className="flex-1">
            <PlayCircle className="h-4 w-4 mr-2" />
            Rejoin Meeting
          </Button>
        );
      case "completed":
        return (
          <Button variant="outline" className="flex-1">
            View Summary
          </Button>
        );
      default:
        return (
          <Button variant="outline" className="flex-1">
            View Details
          </Button>
        );
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              <span>{meeting.title}</span>
            </CardTitle>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
              <div className="flex items-center space-x-1">
                <Building className="h-4 w-4" />
                <span>{circleName}</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="capitalize">{meeting.meetingType}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={statusColorClass}>
              {meeting.status.replace('_', ' ')}
            </Badge>
            <Badge variant="outline" className={
              relativeTime === "Today" || relativeTime === "Tomorrow"
                ? "border-blue-500 text-blue-700"
                : ""
            }>
              {relativeTime}
            </Badge>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Meeting Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <div>
                <p className="font-medium">{time}</p>
                <p className="text-gray-500">{date}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-gray-400" />
              <div>
                <p className="font-medium">{participantCount} participants</p>
                <p className="text-gray-500">Expected</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <List className="h-4 w-4 text-gray-400" />
              <div>
                <p className="font-medium">{tensionCount} tensions</p>
                <p className="text-gray-500">To process</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {meeting.status === "completed" ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : meeting.status === "in_progress" ? (
                <PlayCircle className="h-4 w-4 text-green-500" />
              ) : (
                <Calendar className="h-4 w-4 text-gray-400" />
              )}
              <div>
                <p className="font-medium capitalize">{meeting.status.replace('_', ' ')}</p>
                <p className="text-gray-500">Status</p>
              </div>
            </div>
          </div>

          {/* Meeting Notes (if completed) */}
          {meeting.notes && meeting.status === "completed" && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-sm mb-2">Meeting Notes</h4>
              <p className="text-sm text-gray-600 line-clamp-3">{meeting.notes}</p>
            </div>
          )}

          {/* Duration (if completed) */}
          {meeting.startedAt && meeting.endedAt && (
            <div className="text-sm text-gray-500">
              Duration: {Math.round((new Date(meeting.endedAt).getTime() - new Date(meeting.startedAt).getTime()) / (1000 * 60))} minutes
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center space-x-3">
            {getActionButton()}
            
            <div className="flex items-center space-x-2">
              {onStatusUpdate && meeting.status !== "completed" && (
                <Select
                  value={meeting.status}
                  onValueChange={(value) => onStatusUpdate(meeting.id, value)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              )}
              
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
              
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
