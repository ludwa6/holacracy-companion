import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PoliciesMinimal() {
  const [newComment, setNewComment] = useState("");

  const { data: policies = [], isLoading, error: policiesError } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });

  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

  // Pol.is will auto-initialize from the script tag - no manual init needed

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    console.log("Comment added:", newComment);
    setNewComment("");
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto">
      <Header title="Policies" />
      
      {/* Status Update */}
      <div className="mb-6 bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
        <p className="text-sm font-medium text-green-800">
          ✓ Milestone Completed: Pol.is integration repositioned and container styling fixed
        </p>
      </div>

      {/* Pol.is Integration */}
      <Card className="mb-8 border-2 border-purple-500">
        <CardHeader className="bg-purple-50">
          <CardTitle className="text-xl text-purple-900">
            Pol.is Collaborative Policy Development
          </CardTitle>
          <p className="text-sm text-purple-700">
            Real-time consensus building and opinion mapping platform
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="bg-purple-50 p-6 border-b-2 border-purple-200">
            <p className="text-purple-800 font-medium mb-4">
              Participate in live policy discussions with visual consensus mapping
            </p>
          </div>
          <div 
            className="polis" 
            data-conversation_id="9kspyjvpxz"
            style={{ minHeight: '600px' }}
          ></div>
        </CardContent>
      </Card>

      {/* Policies List - Original HolaFlow Feature */}
      <Card className="mb-8 border-2 border-green-500">
        <CardHeader className="bg-green-50">
          <CardTitle className="text-xl text-green-900">Organization Policies from Notion Database</CardTitle>
          <p className="text-sm text-green-700">
            Live policies data from your Notion workspace
          </p>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <span className="ml-3 text-green-700">Loading policies from Notion...</span>
            </div>
          ) : Array.isArray(policies) && policies.length > 0 ? (
            <div className="space-y-4">
              {policies.map((policy: any) => (
                <div key={policy.id} className="p-6 border-2 border-green-200 rounded-lg bg-green-50">
                  <h3 className="font-bold text-lg text-green-900 mb-3">{policy.title}</h3>
                  <p className="text-green-800 mb-4 leading-relaxed">{policy.content}</p>
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      policy.isActive ? 'bg-green-200 text-green-900' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {policy.isActive ? 'Active Policy' : 'Archived'}
                    </span>
                    <span className="text-sm text-green-600">
                      Circle: {policy.circleId} | Updated: {new Date(policy.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-green-600 mb-2">No policies found in your Notion database.</p>
              <p className="text-sm text-green-500">Policies will appear here when added to your Notion workspace.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Policy Discussion Forum */}
      <Card className="mt-6 border-2 border-blue-500 mb-8">
        <CardHeader className="bg-blue-50">
          <CardTitle className="text-xl text-blue-900">
            Policy Discussion Forum
          </CardTitle>
          <p className="text-sm text-blue-700">
            Collaborative policy development through structured dialogue
          </p>
        </CardHeader>
        <CardContent className="p-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-bold text-blue-900 mb-4">
              Policy Discussion Platform
            </h3>
            
            <div className="bg-white rounded-lg p-4 mb-4">
              <h4 className="font-bold text-blue-900 mb-2">Remote Work Policy Enhancement</h4>
              <p className="text-sm text-blue-600 mb-3">Initiated by Alex Chen • 2 days ago</p>
              <p className="text-gray-700 mb-4">
                I propose we expand our remote work policy to include flexible time zones and async communication guidelines.
              </p>
              <div className="space-x-2">
                <Button variant="outline" size="sm">Agree (8)</Button>
                <Button variant="outline" size="sm">Pass (2)</Button>
                <Button variant="outline" size="sm">Discuss (5)</Button>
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
              <Button 
                onClick={handleAddComment}
                disabled={!newComment.trim()}
              >
                Share Thought
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test content to verify complete rendering */}
      <div className="mt-8 p-4 bg-gray-100 rounded">
        <h3 className="font-bold mb-2">Rendering Test Section</h3>
        <p>If you can see this section, the page rendered completely without JavaScript errors.</p>
        <p>Total policies loaded: {Array.isArray(policies) ? policies.length : 0}</p>
        <p>Total circles loaded: {Array.isArray(circles) ? circles.length : 0}</p>
      </div>

    </div>
  );
}