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
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <div className="container mx-auto p-4 lg:p-6 space-y-6 lg:space-y-8 max-w-7xl">
        <Header title="Policies" />
        
        {/* Policy Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 lg:p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-2">Active Policies</h3>
            <p className="text-3xl font-bold text-green-700">
              {Array.isArray(policies) ? policies.filter(p => p.isActive).length : 0}
            </p>
            <p className="text-sm text-green-600 mt-1">Currently in effect</p>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 lg:p-6">
            <h3 className="text-lg font-semibold text-orange-900 mb-2">Archived Policies</h3>
            <p className="text-3xl font-bold text-orange-700">
              {Array.isArray(policies) ? policies.filter(p => !p.isActive).length : 0}
            </p>
            <p className="text-sm text-orange-600 mt-1">No longer active</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 lg:p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Total Policies</h3>
            <p className="text-3xl font-bold text-blue-700">
              {Array.isArray(policies) ? policies.length : 0}
            </p>
            <p className="text-sm text-blue-600 mt-1">In your database</p>
          </div>
        </div>
        
        {/* Section 1: HolaFlow Policies from Notion */}
        <div className="border-2 border-green-500 rounded-lg">
          <div className="bg-green-50 p-4 lg:p-6 border-b-2 border-green-200">
            <h2 className="text-xl font-bold text-green-900 mb-2">
              Organization Policies from Notion Database
            </h2>
            <p className="text-green-700">
              Live policies data from your Notion workspace
            </p>
          </div>
          <div className="p-4 lg:p-6 bg-white">
            {Array.isArray(policies) && policies.length > 0 ? (
              <div className="space-y-4">
                {policies.map((policy) => (
                  <div key={policy.id} className="p-4 lg:p-6 border-2 border-green-200 rounded-lg bg-green-50">
                    <h3 className="font-bold text-lg text-green-900 mb-3">{policy.title}</h3>
                    <p className="text-green-800 mb-4 leading-relaxed">{policy.content}</p>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-200 text-green-900 w-fit">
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
          <div className="bg-purple-50 p-4 lg:p-6 border-b-2 border-purple-200">
            <h2 className="text-xl font-bold text-purple-900 mb-2">
              Pol.is Collaborative Policy Development
            </h2>
            <p className="text-purple-700">
              Real-time consensus building and opinion mapping platform
            </p>
          </div>
          
          <div className="p-4 lg:p-6">
            <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-700 mb-2 font-medium">
                🗳️ Interactive voting on policy statements - agree/disagree to build consensus
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <a 
                  href="https://pol.is/9kspyjvpxz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-purple-700 underline hover:text-purple-900 text-sm font-medium"
                >
                  Open full Pol.is conversation in new tab →
                </a>
                <span className="text-xs text-purple-600 bg-white px-2 py-1 rounded w-fit">
                  Recommended for best experience
                </span>
              </div>
            </div>
            
            <div className="border border-purple-200 rounded-lg p-4 bg-gray-50">
              <div className="text-center mb-4">
                <p className="text-sm text-purple-600 font-semibold mb-2">INTERACTIVE POLICY CONVERSATION</p>
                <p className="text-xs text-gray-600 mb-3">
                  The embedded conversation below has limited visibility. For the best experience, open in a new tab.
                </p>
                <a 
                  href="https://pol.is/9kspyjvpxz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium py-3 px-6 rounded transition-colors"
                >
                  Open Full Pol.is Conversation →
                </a>
              </div>
              
              <div className="bg-white border border-gray-300 rounded overflow-hidden">
                <iframe
                  src="https://pol.is/9kspyjvpxz"
                  width="100%"
                  height="400"
                  frameBorder="0"
                  title="Pol.is Policy Discussion Preview"
                  className="w-full h-80 sm:h-96 lg:h-96"
                  style={{
                    display: 'block',
                    border: 'none',
                    minHeight: '300px'
                  }}
                />
              </div>
              
              <div className="mt-3 text-center">
                <p className="text-xs text-gray-500">
                  Preview of Pol.is conversation • Full functionality available in new tab
                </p>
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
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
        <div className="mt-8 p-4 lg:p-6 bg-gray-50 border border-gray-200 rounded-lg">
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

        {/* Clear page footer to ensure proper scrolling */}
        <div className="mt-8 lg:mt-12 border-t border-gray-200 pt-6 lg:pt-8">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              VdL Farm Policy Governance Complete
            </h3>
            <div className="flex justify-center space-x-4 lg:space-x-8 text-sm text-gray-600 mb-6">
              <div className="text-center">
                <div className="font-semibold text-gray-900">1</div>
                <div>Active Policy</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">Live</div>
                <div>Collaboration</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">Ongoing</div>
                <div>Development</div>
              </div>
            </div>
            <p className="text-sm text-gray-500 max-w-2xl mx-auto px-4">
              This page demonstrates the integration of traditional policy documentation 
              with modern collaborative consensus-building tools. The combination enables 
              transparent, democratic policy development within Holacracy governance frameworks.
            </p>
          </div>
        </div>

        {/* Bottom padding to ensure scrollability on mobile */}
        <div className="h-16 lg:h-8"></div>
      </div>
    </div>
  );
}