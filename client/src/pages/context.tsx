import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileText, AlertCircle } from "lucide-react";

export default function Context() {
  const { data: contextData, isLoading, error } = useQuery({
    queryKey: ["/api/organizations/1/context"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <Header title="Context" />
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
          <span className="text-lg text-gray-700">Loading context information...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Header title="Context" />
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="font-semibold text-red-900">Unable to load context</h3>
                <p className="text-red-700 mt-1">
                  Please ensure the Context page exists in your Notion workspace.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Header title="Context" />
      
      {/* Context Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Organization Context</h3>
          <p className="text-3xl font-bold text-blue-700">Live Data</p>
          <p className="text-sm text-blue-600 mt-1">From Notion workspace</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-900 mb-2">Last Updated</h3>
          <p className="text-lg font-bold text-green-700">
            {contextData?.updatedAt ? new Date(contextData.updatedAt).toLocaleDateString() : 'Unknown'}
          </p>
          <p className="text-sm text-green-600 mt-1">Automatically synced</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-2">Content Source</h3>
          <p className="text-lg font-bold text-purple-700">Notion Database</p>
          <p className="text-sm text-purple-600 mt-1">Real-time access</p>
        </div>
      </div>

      {/* Main Context Content */}
      <Card className="border-2 border-blue-500">
        <CardHeader className="bg-blue-50">
          <CardTitle className="text-xl text-blue-900 flex items-center">
            <FileText className="h-6 w-6 mr-2" />
            {contextData?.title || "Organization Context"}
          </CardTitle>
          <p className="text-blue-700">
            Contextual information and background for your organization
          </p>
        </CardHeader>
        <CardContent className="p-6">
          {contextData?.content ? (
            <div className="prose prose-lg max-w-none">
              <div 
                className="markdown-content text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: contextData.content }}
              />
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No context information available</h3>
              <p className="text-gray-500">
                Add a "Context" page to your Notion workspace to display contextual information here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Context Sections */}
      {contextData?.sections && contextData.sections.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Additional Context</h2>
          {contextData.sections.map((section: any, index: number) => (
            <Card key={index} className="border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="markdown-content text-gray-700"
                  dangerouslySetInnerHTML={{ __html: section.content }}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}