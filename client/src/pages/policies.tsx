import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";

export default function Policies() {
  const [newComment, setNewComment] = useState("");

  const { data: policies = [], isLoading } = useQuery({
    queryKey: ["/api/organizations/1/policies"],
  });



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
      <div className="border-2 border-purple-500 rounded-lg bg-white shadow-sm">
        <div className="bg-purple-50 p-6 border-b-2 border-purple-200">
          <h2 className="text-xl font-bold text-purple-900 mb-2">
            Pol.is Collaborative Policy Development
          </h2>
          <p className="text-purple-700">
            Real-time consensus building and opinion mapping platform
          </p>
        </div>
        
        <div className="p-6">
          <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-700 mb-2 font-medium">
              🗳️ Interactive voting on policy statements - agree/disagree to build consensus
            </p>
            <div className="flex items-center justify-between">
              <a 
                href="https://pol.is/9kspyjvpxz" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center text-purple-700 underline hover:text-purple-900 text-sm font-medium"
              >
                Open full Pol.is conversation in new tab →
              </a>
              <span className="text-xs text-purple-600 bg-white px-2 py-1 rounded">
                Recommended for best experience
              </span>
            </div>
          </div>
          
          <div className="border border-purple-200 rounded-lg p-3 bg-gray-50">
            <p className="text-xs text-purple-600 mb-2 font-semibold">EMBEDDED CONVERSATION</p>
            <div className="bg-white border border-gray-300 rounded p-1">
              <iframe
                src="https://pol.is/9kspyjvpxz"
                width="100%"
                height="1200"
                frameBorder="0"
                title="Pol.is Policy Discussion"
                style={{
                  display: 'block',
                  border: 'none',
                  width: '100%',
                  height: '1200px',
                  minHeight: '1200px'
                }}
              />
            </div>
            <div className="mt-3 p-3 bg-white border border-gray-300 rounded">
              <div className="text-center mb-2">
                <p className="text-xs text-gray-600">Interactive Pol.is conversation loaded above</p>
                <p className="text-xs text-gray-500 mt-1">Scroll within the conversation area to access all features</p>
              </div>
              <div className="border-t pt-2">
                <a 
                  href="https://pol.is/9kspyjvpxz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium py-2 px-4 rounded transition-colors"
                >
                  Open Full Conversation in New Tab
                </a>
                <p className="text-xs text-gray-500 text-center mt-1">
                  For complete functionality and better mobile experience
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Policy Development Workflow</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Participate in Pol.is conversation above</li>
              <li>• Review consensus patterns and groupings</li>
              <li>• Export results for policy drafting</li>
              <li>• Integrate findings into governance process</li>
            </ul>
          </div>
        </div>
        
        <div className="bg-purple-50 border-t-2 border-purple-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-purple-700 font-medium">
                Pol.is Integration Active
              </span>
            </div>
            <span className="text-xs text-purple-600">
              Anonymous participation • Real-time consensus
            </span>
          </div>
        </div>
      </div>

      {/* Additional content to ensure page completion */}
      <div className="mt-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Policy Development Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded border">
            <div className="text-2xl font-bold text-blue-600">1</div>
            <div className="text-sm text-gray-600">Active Policy</div>
          </div>
          <div className="bg-white p-4 rounded border">
            <div className="text-2xl font-bold text-purple-600">Live</div>
            <div className="text-sm text-gray-600">Pol.is Conversation</div>
          </div>
          <div className="bg-white p-4 rounded border">
            <div className="text-2xl font-bold text-green-600">Active</div>
            <div className="text-sm text-gray-600">Collaboration</div>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          Policy development at VdL Farm combines structured governance documentation with 
          real-time collaborative consensus building through Pol.is integration.
        </div>
      </div>

    </div>
  );
}