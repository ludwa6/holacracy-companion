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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface NewCircleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewCircleDialog({ open, onOpenChange }: NewCircleDialogProps) {
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [domain, setDomain] = useState("");
  const [parentCircleId, setParentCircleId] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch circles for parent selection
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

  const createCircleMutation = useMutation({
    mutationFn: async (circleData: {
      name: string;
      purpose?: string;
      domain?: string;
      parentCircleId?: number;
      organizationId: number;
    }) => {
      await apiRequest("POST", "/api/circles", circleData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Circle created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/circles"] });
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
    if (!name.trim()) return;

    createCircleMutation.mutate({
      name: name.trim(),
      purpose: purpose.trim() || undefined,
      domain: domain.trim() || undefined,
      parentCircleId: parentCircleId ? parseInt(parentCircleId) : undefined,
      organizationId: 1, // This would come from context in real app
    });
  };

  const handleClose = () => {
    setName("");
    setPurpose("");
    setDomain("");
    setParentCircleId("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Create New Circle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Circle Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Marketing Circle"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose</Label>
            <Textarea
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="What is this circle trying to achieve?"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="domain">Domain</Label>
            <Textarea
              id="domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="What does this circle have authority over?"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="parentCircle">Parent Circle (Optional)</Label>
            <Select value={parentCircleId} onValueChange={setParentCircleId}>
              <SelectTrigger>
                <SelectValue placeholder="Select parent circle" />
              </SelectTrigger>
              <SelectContent>
                {(circles as any[]).map((circle: any) => (
                  <SelectItem key={circle.id} value={circle.id.toString()}>
                    {circle.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              disabled={createCircleMutation.isPending || !name.trim()}
            >
              {createCircleMutation.isPending ? "Creating..." : "Create Circle"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
