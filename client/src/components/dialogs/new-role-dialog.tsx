import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { X, Plus } from "lucide-react";

interface NewRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewRoleDialog({ open, onOpenChange }: NewRoleDialogProps) {
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [domain, setDomain] = useState("");
  const [accountabilities, setAccountabilities] = useState<string[]>([]);
  const [newAccountability, setNewAccountability] = useState("");
  const [circleId, setCircleId] = useState("");
  const [assignedUserId, setAssignedUserId] = useState("");
  const [isCore, setIsCore] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query circles for dropdown
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
    enabled: open,
  });

  // Query organization members for assignment dropdown
  const { data: members = [] } = useQuery({
    queryKey: ["/api/organizations/1/members"],
    enabled: open,
  });

  const createRoleMutation = useMutation({
    mutationFn: async (roleData: {
      name: string;
      purpose?: string;
      domain?: string;
      accountabilities?: string[];
      circleId: number;
      assignedUserId?: string;
      isCore: boolean;
    }) => {
      await apiRequest("POST", "/api/roles", roleData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Role created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/circles"] });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !circleId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createRoleMutation.mutate({
      name: name.trim(),
      purpose: purpose.trim() || undefined,
      domain: domain.trim() || undefined,
      accountabilities: accountabilities.length > 0 ? accountabilities : undefined,
      circleId: parseInt(circleId),
      assignedUserId: assignedUserId || undefined,
      isCore,
    });
  };

  const handleClose = () => {
    setName("");
    setPurpose("");
    setDomain("");
    setAccountabilities([]);
    setNewAccountability("");
    setCircleId("");
    setAssignedUserId("");
    setIsCore(false);
    onOpenChange(false);
  };

  const addAccountability = () => {
    if (newAccountability.trim()) {
      setAccountabilities([...accountabilities, newAccountability.trim()]);
      setNewAccountability("");
    }
  };

  const removeAccountability = (index: number) => {
    setAccountabilities(accountabilities.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newAccountability.trim()) {
      e.preventDefault();
      addAccountability();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Role Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Marketing Manager"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="circle">Circle *</Label>
                <Select value={circleId} onValueChange={setCircleId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select circle" />
                  </SelectTrigger>
                  <SelectContent>
                    {circles.map((circle: any) => (
                      <SelectItem key={circle.id} value={circle.id.toString()}>
                        {circle.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assignedUser">Assign to Person (Optional)</Label>
                <Select value={assignedUserId} onValueChange={setAssignedUserId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select person" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member: any) => (
                      <SelectItem key={member.userId} value={member.userId}>
                        {member.user?.firstName} {member.user?.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="isCore"
                checked={isCore}
                onCheckedChange={(checked) => setIsCore(checked as boolean)}
              />
              <Label htmlFor="isCore" className="text-sm">
                This is a core role (Lead Link, Rep Link, Secretary, or Facilitator)
              </Label>
            </div>
          </div>

          {/* Purpose */}
          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose</Label>
            <Textarea
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="What is this role trying to achieve?"
              rows={3}
            />
          </div>

          {/* Domain */}
          <div className="space-y-2">
            <Label htmlFor="domain">Domain</Label>
            <Textarea
              id="domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="What does this role have authority over?"
              rows={3}
            />
          </div>

          {/* Accountabilities */}
          <div className="space-y-2">
            <Label>Accountabilities</Label>
            <div className="space-y-2">
              <div className="flex space-x-2">
                <Input
                  value={newAccountability}
                  onChange={(e) => setNewAccountability(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add an accountability..."
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addAccountability}
                  disabled={!newAccountability.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {accountabilities.length > 0 && (
                <div className="space-y-2">
                  {accountabilities.map((accountability, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="flex items-center justify-between w-full py-2 px-3"
                    >
                      <span className="flex-1 text-left">{accountability}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAccountability(index)}
                        className="h-auto p-1 ml-2"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createRoleMutation.isPending || !name.trim() || !circleId}
            >
              {createRoleMutation.isPending ? "Creating..." : "Create Role"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
