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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Policy discussion state
  const [newComment, setNewComment] = useState("");

  // Query policies
  const { data: policies = [], isLoading: policiesLoading } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
    enabled: true,
  });

  // Query circles for filter dropdown and form
  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
    enabled: true,
  });

  // Create policy mutation
  const createPolicyMutation = useMutation({
    mutationFn: async (policyData: any) => {
      await apiRequest("POST", "/api/policies", policyData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/policies"] });
      toast({
        title: "Success",
        description: "Policy created successfully",
      });
      setIsNewPolicyOpen(false);
      setNewPolicy({ title: "", content: "", circleId: "" });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update policy status mutation
  const updatePolicyMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      await apiRequest("PUT", `/api/policies/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/1/policies"] });
      toast({
        title: "Success",
        description: "Policy updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter policies based on selected filters
  const filteredPolicies = policies.filter((policy: any) => {
    if (circleFilter !== "all" && policy.circleId !== parseInt(circleFilter)) return false;
    if (statusFilter === "active" && !policy.isActive) return false;
    if (statusFilter === "archived" && policy.isActive) return false;
    return true;
  });

  // Stats calculation
  const stats = {
    total: policies.length,
    active: policies.filter((p: any) => p.isActive).length,
    archived: policies.filter((p: any) => !p.isActive).length,
    thisMonth: policies.filter((p: any) => {
      const policyDate = new Date(p.createdAt);
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return policyDate >= monthStart;
    }).length,
  };

  const handleCreatePolicy = () => {
    if (!newPolicy.title.trim() || !newPolicy.content.trim() || !newPolicy.circleId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCircleName = (circleId: number) => {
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

  return (
    <div className="container mx-auto">
      <Header
        title="Policies"
        subtitle="Manage organizational policies and governance decisions"
        onNewAction={() => setIsNewPolicyOpen(true)}
        newActionLabel="New Policy"
        onSearch={(query) => console.log("Search:", query)}
        searchPlaceholder="Search policies..."
      />

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Plus className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.thisMonth}</p>
                  <p className="text-sm text-gray-500">This Month</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <CardTitle className="text-lg">Filters</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Circle</label>
                <Select value={circleFilter} onValueChange={setCircleFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Circles</SelectItem>
                    {circles.map((circle: any) => (
                      <SelectItem key={circle.id} value={circle.id.toString()}>
                        {circle.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCircleFilter("all");
                    setStatusFilter("all");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Policies List - Main Content Area */}
        <Card>
          <CardHeader>
            <CardTitle>Organizational Policies</CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Current policies governing organizational operations and governance
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 min-h-[400px]">
              {filteredPolicies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No policies found</h3>
                  <p className="text-gray-500 text-center max-w-md mb-4">
                    {policies.length === 0
                      ? "Create your first organizational policy to establish governance guidelines."
                      : "No policies match the current filters. Try adjusting your search criteria."}
                  </p>
                  {policies.length === 0 && (
                    <Button onClick={() => setIsNewPolicyOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Policy
                    </Button>
                  )}
                </div>
              ) : (
                filteredPolicies.map((policy: any) => (
              <Card key={policy.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <span>{policy.title}</span>
                        <Badge
                          variant={policy.isActive ? "default" : "secondary"}
                          className={
                            policy.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }
                        >
                          {policy.isActive ? "Active" : "Archived"}
                        </Badge>
                      </CardTitle>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <div className="flex items-center space-x-1">
                          <Building className="h-4 w-4" />
                          <span>{getCircleName(policy.circleId)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Created {formatDate(policy.createdAt)}</span>
                        </div>
                        {policy.approvedAt && (
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>Approved {formatDate(policy.approvedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleArchivePolicy(policy.id, policy.isActive)}
                        disabled={updatePolicyMutation.isPending}
                      >
                        <Archive className="h-4 w-4" />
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
        <div style={{backgroundColor: 'red', padding: '10px', margin: '10px'}}>DEBUG: This should be visible</div>
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center space-x-2 text-lg">
              <FileText className="h-4 w-4 text-primary" />
              <span>Policy Discussion Forum</span>
            </CardTitle>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Collaborative policy development through structured dialogue
            </p>
          </CardHeader>
          <CardContent className="p-3">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <div className="mb-2">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Policy Discussion Platform - Share your views on organizational policies
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-blue-600 dark:text-blue-300" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Farm Operations Lead</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          "Should we update the ZéVan usage policy to include sustainability metrics for decision-making?"
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline">👍 Agree (3)</button>
                          <button className="text-xs text-red-600 dark:text-red-400 hover:underline">👎 Disagree (1)</button>
                          <button className="text-xs text-gray-500 dark:text-gray-400 hover:underline">💬 Comment</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-green-600 dark:text-green-300" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Circle Coordinator</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          "How can we improve the policy review process to be more inclusive of all circle members?"
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline">👍 Agree (5)</button>
                          <button className="text-xs text-red-600 dark:text-red-400 hover:underline">👎 Disagree (0)</button>
                          <button className="text-xs text-gray-500 dark:text-gray-400 hover:underline">💬 Comment</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
                  <div className="flex space-x-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-600 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Share your thoughts on policy improvements..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="min-h-[80px]"
                      />
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Your input helps shape organizational policies
                        </p>
                        <Button size="sm" disabled={!newComment.trim()}>
                          Share Thought
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Participate in collaborative policy development through structured dialogue
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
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
                  {circles.map((circle: any) => (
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
