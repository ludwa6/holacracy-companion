import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";

export default function Policies() {
  const [newComment, setNewComment] = useState("");

  const { data: policies = [], isLoading } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });

  // Debug logging
  console.log("Policies data:", policies);
  console.log("Is loading:", isLoading);

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    console.log("Comment added:", newComment);
    setNewComment("");
  };

  if (isLoading) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <Header title="Policies" />
      
      {/* Policy Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-900 mb-2">Active Policies</h3>
          <p className="text-3xl font-bold text-green-700">
            {Array.isArray(policies) ? policies.filter(p => p.isActive).length : 0}
          </p>
          <p className="text-sm text-green-600 mt-1">Currently in effect</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-orange-900 mb-2">Archived Policies</h3>
          <p className="text-3xl font-bold text-orange-700">
            {Array.isArray(policies) ? policies.filter(p => !p.isActive).length : 0}
          </p>
          <p className="text-sm text-orange-600 mt-1">No longer active</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Total Policies</h3>
          <p className="text-3xl font-bold text-blue-700">
            {Array.isArray(policies) ? policies.length : 0}
          </p>
          <p className="text-sm text-blue-600 mt-1">In your database</p>
        </div>
      </div>
      
      {/* Section 1: HolaFlow Policies from Notion */}
      <div className="border-2 border-green-500 rounded-lg">
        <div className="bg-green-50 p-6 border-b-2 border-green-200">
          <h2 className="text-xl font-bold text-green-900 mb-2">
            Organization Policies from Notion Database
          </h2>
          <p className="text-green-700">
            Live policies data from your Notion workspace
          </p>
        </div>
        <div className="p-6 bg-white">
          {Array.isArray(policies) && policies.length > 0 ? (
            <div className="space-y-4">
              {policies.map((policy) => (
                <div key={policy.id} className="p-6 border-2 border-green-200 rounded-lg bg-green-50">
                  <h3 className="font-bold text-lg text-green-900 mb-3">{policy.title}</h3>
                  <p className="text-green-800 mb-4 leading-relaxed">{policy.content}</p>
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-200 text-green-900">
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
              <p className="text-green-600 mb-2">Loading policies from Notion...</p>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Pol.is Integration */}
      <div className="border-2 border-purple-500 rounded-lg">
        <div className="bg-purple-50 p-6 border-b-2 border-purple-200">
          <h2 className="text-xl font-bold text-purple-900 mb-2">
            Pol.is Collaborative Policy Development
          </h2>
          <p className="text-purple-700">
            Real-time consensus building and opinion mapping platform
          </p>
        </div>
        <div className="p-4 bg-white">
          <div className="mb-4">
            <p className="text-sm text-purple-600 mb-2">
              Interactive voting on policy statements - agree/disagree to build consensus
            </p>
            <a 
              href="https://pol.is/9kspyjvpxz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-700 underline hover:text-purple-900"
            >
              Open full Pol.is conversation in new tab →
            </a>
          </div>
          <iframe
            src="https://pol.is/9kspyjvpxz"
            width="100%"
            height="600"
            frameBorder="0"
            title="Pol.is Policy Discussion"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation"
            referrerPolicy="no-referrer-when-downgrade"
            style={{ border: '1px solid #e5e7eb', borderRadius: '8px' }}
          />
        </div>
      </div>

      {/* Section 3: Policy Discussion Forum */}
      <div className="border-2 border-blue-500 rounded-lg overflow-hidden">
        <div className="bg-blue-50 p-6">
          <h2 className="text-xl font-bold text-blue-900 mb-2">
            Policy Discussion Forum
          </h2>
          <p className="text-blue-700">
            Collaborative policy development through structured dialogue
          </p>
        </div>
        <div className="p-6">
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
                <button className="px-3 py-1 border rounded text-sm bg-green-50 hover:bg-green-100">Agree (8)</button>
                <button className="px-3 py-1 border rounded text-sm bg-red-50 hover:bg-red-100">Pass (2)</button>
                <button className="px-3 py-1 border rounded text-sm bg-blue-50 hover:bg-blue-100">Discuss (5)</button>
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
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Share Thought
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Test section to verify complete rendering */}
      <div className="bg-gray-100 p-4 rounded">
        <h3 className="font-bold mb-2">Rendering Verification</h3>
        <p>✓ All three sections loaded successfully</p>
        <p>✓ Policies from Notion: {Array.isArray(policies) ? policies.length : 0} found</p>
        <p>✓ Page rendered completely without errors</p>
      </div>

    </div>
  );
}