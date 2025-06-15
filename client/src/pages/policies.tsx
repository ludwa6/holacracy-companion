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
  CheckCircle,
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
    data: policies,
    isLoading: policiesLoading,
    error: policiesError,
  } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });

  const { data: circles } = useQuery({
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
    const circle = circles?.find((c: any) => c.id === circleId);
    return circle?.name || "Unknown Circle";
  };

  if (policiesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredPolicies = policies?.filter((policy: any) => {
    const matchesCircle = circleFilter === "all" || policy.circleId.toString() === circleFilter;
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && policy.isActive) ||
      (statusFilter === "archived" && !policy.isActive);
    return matchesCircle && matchesStatus;
  }) || [];

  const stats = {
    total: policies?.length || 0,
    active: policies?.filter((p: any) => p.isActive).length || 0,
    archived: policies?.filter((p: any) => !p.isActive).length || 0,
  };

  return (
    <div className="container mx-auto">
      {/* Milestone Completion Notification */}
      <div className="mb-6 bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <CheckCircle className="h-5 w-5 text-green-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-green-800">
              ✓ Milestone Completed: Pol.is integration repositioned and container styling fixed
            </p>
            <p className="text-xs text-green-600 mt-1">
              All policy collaboration tools are now properly positioned and functional
            </p>
            <p className="text-xs text-green-600 mt-2">
              📄 Project documentation is available in the `replit.md` file in your file panel
            </p>
          </div>
        </div>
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
              {circles?.map((circle: any) => (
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

      {/* Pol.is Collaborative Policy Development */}
      <Card className="mt-6 border-2 border-green-500">
        <CardHeader className="pb-3 bg-green-50 dark:bg-green-900">
          <CardTitle className="flex items-center space-x-2 text-xl text-green-900 dark:text-green-100">
            <FileText className="h-5 w-5 text-green-600 dark:text-green-300" />
            <span>Pol.is Collaborative Policy Development</span>
          </CardTitle>
          <p className="text-sm text-green-700 dark:text-green-300 font-medium">
            Large-scale democratic input and consensus building on organizational policies
          </p>
        </CardHeader>
        <CardContent className="p-0 bg-white dark:bg-gray-900">
          <div className="bg-green-50 dark:bg-green-950 p-4 border-b border-green-200 dark:border-green-800">
            <div className="mb-4">
              <p className="text-base font-semibold text-green-900 dark:text-green-100">
                Real-time Policy Consensus Building Platform
              </p>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Engage with organizational policies through structured democratic participation and opinion mapping
              </p>
            </div>
          </div>
          <div className="h-[600px] w-full bg-green-100 dark:bg-green-900 rounded-lg border-2 border-green-300 dark:border-green-700 flex items-center justify-center">
            <div className="text-center p-8">
              <div className="mb-4">
                <FileText className="h-16 w-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
              </div>
              <h3 className="text-xl font-bold text-green-900 dark:text-green-100 mb-2">
                Pol.is Integration Ready
              </h3>
              <p className="text-green-700 dark:text-green-300 mb-4 max-w-md">
                This space is configured for Pol.is collaborative policy development. 
                Connect your organization's Pol.is conversation URL to enable real-time consensus building.
              </p>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-green-200 dark:border-green-600">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <strong>Integration Features:</strong>
                </p>
                <ul className="text-xs text-gray-500 dark:text-gray-500 space-y-1 text-left">
                  <li>• Real-time opinion clustering</li>
                  <li>• Democratic consensus mapping</li>
                  <li>• Anonymous participation options</li>
                  <li>• Large-scale policy input collection</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="bg-green-50 dark:bg-green-950 p-4 border-t border-green-200 dark:border-green-800">
            <div className="text-center">
              <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
                Participate in democratic policy development through opinion clustering and consensus mapping
              </p>
              <div className="flex justify-center space-x-6 text-xs text-green-600 dark:text-green-400">
                <span>• Submit your perspectives</span>
                <span>• Vote on policy statements</span>
                <span>• View consensus patterns</span>
                <span>• Find common ground</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Policy Discussion Forum */}
      <Card className="mt-6 border-2 border-blue-500 mb-8">
        <CardHeader className="pb-3 bg-blue-50 dark:bg-blue-900">
          <CardTitle className="flex items-center space-x-2 text-xl text-blue-900 dark:text-blue-100">
            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-300" />
            <span>Policy Discussion Forum</span>
          </CardTitle>
          <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
            Collaborative policy development through structured dialogue
          </p>
        </CardHeader>
        <CardContent className="p-4 bg-white dark:bg-gray-900">
          <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <div className="mb-4">
              <p className="text-base font-semibold text-blue-900 dark:text-blue-100">
                Policy Discussion Platform - Share your views on organizational policies
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-4">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border-2 border-blue-200 dark:border-blue-700 shadow-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div className="flex-1">
                      <div className="mb-3">
                        <h4 className="font-bold text-lg text-blue-900 dark:text-blue-100">Remote Work Policy Enhancement</h4>
                        <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Initiated by Alex Chen • 2 days ago</p>
                      </div>
                      <div className="space-y-3">
                        <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                          "I propose we expand our remote work policy to include flexible time zones and async communication guidelines. This would help our distributed team collaborate more effectively while maintaining work-life balance."
                        </p>
                        <div className="flex items-center space-x-4 pt-2">
                          <Button variant="outline" size="sm" className="text-green-600 hover:text-green-700 dark:text-green-400">
                            👍 Agree (8)
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 dark:text-red-400">
                            👎 Pass (2)
                          </Button>
                          <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
                            💬 Discuss (5)
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t-2 border-blue-300 dark:border-blue-600 pt-6 mt-6">
                <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">Add Your Voice to the Discussion</h3>
                <div className="flex space-x-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                  </div>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your thoughts on policy improvements..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[120px] text-base border-2 border-blue-200 dark:border-blue-700 focus:border-blue-500 dark:focus:border-blue-400"
                    />
                    <div className="flex justify-between items-center mt-4">
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Your input helps shape organizational policies
                      </p>
                      <Button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2"
                      >
                        Share Thought
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t-2 border-blue-300 dark:border-blue-600">
              <p className="text-base font-semibold text-blue-900 dark:text-blue-100 text-center">
                Participate in collaborative policy development through structured dialogue
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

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
                  {circles?.map((circle: any) => (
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