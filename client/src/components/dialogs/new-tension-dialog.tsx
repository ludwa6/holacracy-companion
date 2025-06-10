import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

interface NewTensionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewTensionDialog({ open, onOpenChange }: NewTensionDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [circleId, setCircleId] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createTensionMutation = useMutation({
    mutationFn: async (tensionData: {
      title: string;
      description: string;
      priority: string;
      circleId: number;
    }) => {
      await apiRequest("POST", "/api/tensions", tensionData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Tension created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tensions"] });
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
    if (!title.trim() || !circleId) return;

    createTensionMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      priority,
      circleId: parseInt(circleId),
    });
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setCircleId("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Raise New Tension</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the tension"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed explanation of what you're sensing..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="circle">Circle</Label>
              <Select value={circleId} onValueChange={setCircleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select circle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">General Company Circle</SelectItem>
                  <SelectItem value="2">Marketing Circle</SelectItem>
                  <SelectItem value="3">Operations Circle</SelectItem>
                  <SelectItem value="4">Technology Circle</SelectItem>
                </SelectContent>
              </Select>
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
              disabled={createTensionMutation.isPending || !title.trim() || !circleId}
            >
              {createTensionMutation.isPending ? "Creating..." : "Create Tension"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
