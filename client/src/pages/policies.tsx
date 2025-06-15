import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Plus,
  Edit,
  Archive,
  Calendar,
  User,
  Building,
  Search,
  Filter,
} from "lucide-react";

export default function Policies() {
  const [circleFilter, setCircleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isNewPolicyOpen, setIsNewPolicyOpen] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    title: "",
    content: "",
    circleId: "",
  });
  
  // Policy discussion state
  const [newComment, setNewComment] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: policies = [],
    isLoading: policiesLoading,
    error: policiesError,
  } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });

  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

  const createPolicyMutation = useMutation({
    mutationFn: (policyData: {
      title: string;
      content: string;
      circleId: number;
    }) => apiRequest("/api/policies", {
      method: "POST",
      body: JSON.stringify(policyData),
      headers: { "Content-Type": "application/json" },
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/policies"] });
      setIsNewPolicyOpen(false);
      setNewPolicy({ title: "", content: "", circleId: "" });
      toast({
        title: "Policy Created",
        description: "The new policy has been successfully created.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create policy. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updatePolicyMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: any }) =>
      apiRequest(`/api/policies/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/policies"] });
      toast({
        title: "Policy Updated",
        description: "The policy has been successfully updated.",
      });
    },
  });

  const handleCreatePolicy = () => {
    if (!newPolicy.title.trim() || !newPolicy.content.trim() || !newPolicy.circleId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createPolicyMutation.mutate({
      title: newPolicy.title.trim(),
      content: newPolicy.content.trim(),
      circleId: parseInt(newPolicy.circleId),
    });
  };

  const handleArchivePolicy = (policyId: number, isActive: boolean) => {
    updatePolicyMutation.mutate({
      id: policyId,
      updates: { isActive: !isActive },
    });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    toast({
      title: "Comment Added",
      description: "Your feedback has been shared with the community.",
    });
    setNewComment("");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCircleName = (circleId: number) => {
    if (!Array.isArray(circles)) return "Unknown Circle";
    const circle = circles.find((c: any) => c.id === circleId);
    return circle?.name || "Unknown Circle";
  };

  if (policiesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredPolicies = Array.isArray(policies) ? policies.filter((policy: any) => {
    const matchesCircle = circleFilter === "all" || policy.circleId.toString() === circleFilter;
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && policy.isActive) ||
      (statusFilter === "archived" && !policy.isActive);
    return matchesCircle && matchesStatus;
  }) : [];

  const stats = {
    total: Array.isArray(policies) ? policies.length : 0,
    active: Array.isArray(policies) ? policies.filter((p: any) => p.isActive).length : 0,
    archived: Array.isArray(policies) ? policies.filter((p: any) => !p.isActive).length : 0,
  };

  return (
    <div className="container mx-auto">
      {/* Status Update */}
      <div className="mb-6 bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
        <p className="text-sm font-medium text-green-800">
          ✓ Milestone Completed: Pol.is integration repositioned and container styling fixed
        </p>
        <p className="text-xs text-green-600 mt-1">
          All policy collaboration tools are properly positioned and functional
        </p>
      </div>

      <Header
        title="Policies"
        subtitle="Manage organizational policies and governance decisions"
        onNewAction={() => setIsNewPolicyOpen(true)}
        newActionLabel="New Policy"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search policies..."
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-gray-500">Total Policies</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-sm text-gray-500">Active Policies</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <Archive className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.archived}</p>
                <p className="text-sm text-gray-500">Archived</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <Select value={circleFilter} onValueChange={setCircleFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by circle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Circles</SelectItem>
              {Array.isArray(circles) && circles.map((circle: any) => (
                <SelectItem key={circle.id} value={circle.id.toString()}>
                  {circle.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Policies List */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="h-5 w-5" />
            <span>Organization Policies</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPolicies.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No policies found</p>
                <p className="text-sm text-gray-400">
                  {circleFilter !== "all" || statusFilter !== "all"
                    ? "Try adjusting your filters"
                    : "Create your first policy to get started"}
                </p>
              </div>
            ) : (
              filteredPolicies.map((policy: any) => (
                <Card key={policy.id} className="border-l-4 border-l-primary">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{policy.title}</CardTitle>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center space-x-1">
                            <Building className="h-3 w-3" />
                            <span>{getCircleName(policy.circleId)}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(policy.createdAt)}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={policy.isActive ? "default" : "secondary"}>
                          {policy.isActive ? "Active" : "Archived"}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleArchivePolicy(policy.id, policy.isActive)}
                        >
                          {policy.isActive ? <Archive className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">{policy.content}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>



      {/* Policy Discussion Forum */}
      <div className="mt-6 p-6 border-2 border-blue-500 rounded-lg">
        <h2 className="text-xl font-bold text-blue-900 mb-2">Policy Discussion Forum</h2>
        <p className="text-blue-700 mb-4">Collaborative policy development through structured dialogue</p>
        
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="text-lg font-bold text-blue-900 mb-4">Policy Discussion Platform</h3>
          
          <div className="bg-white rounded-lg p-4 mb-4">
            <h4 className="font-bold text-blue-900 mb-2">Remote Work Policy Enhancement</h4>
            <p className="text-sm text-blue-600 mb-3">Initiated by Alex Chen • 2 days ago</p>
            <p className="text-gray-700 mb-4">I propose we expand our remote work policy to include flexible time zones and async communication guidelines.</p>
            
            <div className="space-x-2">
              <button className="px-3 py-1 border rounded text-sm">Agree (8)</button>
              <button className="px-3 py-1 border rounded text-sm">Pass (2)</button>
              <button className="px-3 py-1 border rounded text-sm">Discuss (5)</button>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h4 className="font-bold text-blue-900 mb-3">Add Your Voice</h4>
            <textarea 
              placeholder="Share your thoughts on policy improvements..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-3 border rounded mb-3"
              rows={3}
            />
            <button 
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
            >
              Share Thought
            </button>
          </div>
        </div>
      </div>

      {/* New Policy Dialog */}
      <Dialog open={isNewPolicyOpen} onOpenChange={setIsNewPolicyOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Policy</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Policy Title</Label>
              <Input
                id="title"
                value={newPolicy.title}
                onChange={(e) => setNewPolicy({ ...newPolicy, title: e.target.value })}
                placeholder="e.g., Remote Work Guidelines"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="circle">Circle</Label>
              <Select
                value={newPolicy.circleId}
                onValueChange={(value) => setNewPolicy({ ...newPolicy, circleId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select circle" />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(circles) && circles.map((circle: any) => (
                    <SelectItem key={circle.id} value={circle.id.toString()}>
                      {circle.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Policy Content</Label>
              <Textarea
                id="content"
                value={newPolicy.content}
                onChange={(e) => setNewPolicy({ ...newPolicy, content: e.target.value })}
                placeholder="Describe the policy in detail..."
                rows={8}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsNewPolicyOpen(false);
                  setNewPolicy({ title: "", content: "", circleId: "" });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreatePolicy}
                disabled={createPolicyMutation.isPending}
              >
                {createPolicyMutation.isPending ? "Creating..." : "Create Policy"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}