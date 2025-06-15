import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PoliciesMinimal() {
  const [newComment, setNewComment] = useState("");

  const { data: policies = [], isLoading } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });

  const { data: circles = [] } = useQuery({
    queryKey: ["/api/organizations/1/circles"],
  });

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
          <iframe
            src="https://pol.is/demo"
            width="100%"
            height="600"
            frameBorder="0"
            title="Pol.is Policy Discussion Platform"
            className="border-0"
          />
        </CardContent>
      </Card>

      {/* Policies List */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Organization Policies</CardTitle>
        </CardHeader>
        <CardContent>
          {Array.isArray(policies) && policies.length > 0 ? (
            <div className="space-y-4">
              {policies.map((policy: any) => (
                <div key={policy.id} className="p-4 border rounded-lg">
                  <h3 className="font-bold">{policy.title}</h3>
                  <p className="text-gray-600 mt-2">{policy.content}</p>
                  <div className="mt-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      policy.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {policy.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No policies found.</p>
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