import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { apiRequest } from "@/lib/queryClient";
import { 
  Lightbulb, 
  ChevronDown, 
  ChevronRight, 
  BookOpen, 
  Users, 
  Calendar, 
  AlertTriangle,
  Settings,
  Target,
  Send,
  MessageSquare
} from "lucide-react";
import { useState } from "react";

interface AssistantTip {
  id: string;
  category: 'governance' | 'tactical' | 'roles' | 'tensions' | 'meetings' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  constitutionReference?: string;
  constitutionText?: string;
  relevantData?: any;
}

const categoryIcons = {
  governance: Settings,
  tactical: Target,
  roles: Users,
  tensions: AlertTriangle,
  meetings: Calendar,
  general: BookOpen,
};

const categoryColors = {
  governance: 'bg-purple-100 text-purple-700',
  tactical: 'bg-blue-100 text-blue-700',
  roles: 'bg-green-100 text-green-700',
  tensions: 'bg-orange-100 text-orange-700',
  meetings: 'bg-indigo-100 text-indigo-700',
  general: 'bg-gray-100 text-gray-700',
};

const priorityColors = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
};

export function AIAssistant({ organizationId = 1 }: { organizationId?: number }) {
  const [expandedTips, setExpandedTips] = useState<Set<string>>(new Set());
  const [question, setQuestion] = useState("");
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionResult, setQuestionResult] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data: tips = [], isLoading, error } = useQuery({
    queryKey: [`/api/organizations/${organizationId}/ai-tips`],
    enabled: true,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const askQuestionMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await apiRequest("POST", "/api/constitution/ask", { question });
      return await response.json();
    },
    onSuccess: (data) => {
      setQuestionResult(data);
    },
    onError: (error) => {
      console.error("Error asking question:", error);
    },
  });

  const toggleTip = (tipId: string) => {
    const newExpanded = new Set(expandedTips);
    if (newExpanded.has(tipId)) {
      newExpanded.delete(tipId);
    } else {
      newExpanded.add(tipId);
    }
    setExpandedTips(newExpanded);
  };

  const handleAskQuestion = () => {
    if (question.trim()) {
      askQuestionMutation.mutate(question.trim());
      setQuestion("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAskQuestion();
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">Unable to load personalized tips. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5" />
          AI Assistant
          <Badge variant="outline" className="text-xs">
            {tips.length} tips
          </Badge>
        </CardTitle>
        <p className="text-sm text-gray-600">
          Personalized Holacracy best practices based on your organization's data
        </p>
        <div className="flex gap-2 mt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowQuestionForm(!showQuestionForm)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Ask Constitution Question
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Question-asking interface */}
        {showQuestionForm && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about Holacracy Constitution (e.g., 'What are Lead Link accountabilities?')"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button
                  onClick={handleAskQuestion}
                  disabled={!question.trim() || askQuestionMutation.isPending}
                  size="sm"
                >
                  {askQuestionMutation.isPending ? (
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question answer display */}
        {questionResult && (
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="h-4 w-4 text-green-600" />
                <span className="font-medium text-green-800">Constitution Answer</span>
              </div>
              <p className="text-sm text-green-700 mb-3">{questionResult.answer}</p>
              
              {questionResult.constitutionSections?.map((section: any, index: number) => (
                <div key={index} className="bg-white rounded-lg p-3 mb-2 border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-800">
                      Article {section.article}.{section.section} - {section.title}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{section.content}</p>
                  {section.subsections?.map((subsection: any, subIndex: number) => (
                    <div key={subIndex} className="ml-4 mt-2 p-2 bg-gray-50 rounded">
                      <h6 className="font-medium text-xs text-gray-800">{subsection.title}</h6>
                      <p className="text-xs text-gray-600 mt-1">{subsection.content}</p>
                    </div>
                  ))}
                </div>
              ))}
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuestionResult(null)}
                className="mt-2"
              >
                Clear Answer
              </Button>
            </CardContent>
          </Card>
        )}

        {tips.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <Lightbulb className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>Your organization is following Holacracy best practices!</p>
            <p className="text-xs mt-1">Check back as your organization grows.</p>
          </div>
        ) : (
          tips.map((tip: AssistantTip) => {
            const CategoryIcon = categoryIcons[tip.category];
            const isExpanded = expandedTips.has(tip.id);
            
            return (
              <Collapsible key={tip.id} open={isExpanded} onOpenChange={() => toggleTip(tip.id)}>
                <CollapsibleTrigger asChild>
                  <div className={`border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors ${priorityColors[tip.priority]}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${categoryColors[tip.category]}`}>
                          <CategoryIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-gray-900 text-sm">{tip.title}</h4>
                            <Badge variant="outline" className="text-xs capitalize">
                              {tip.priority}
                            </Badge>
                            <Badge variant="secondary" className="text-xs capitalize">
                              {tip.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {tip.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <div className="mt-3 ml-11 space-y-3">
                    <div>
                      <h5 className="font-medium text-sm text-gray-900 mb-2">Recommended Actions:</h5>
                      <ul className="space-y-1">
                        {tip.actionItems.map((action, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full flex-shrink-0 mt-2"></span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    {tip.constitutionReference && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <BookOpen className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium text-gray-700">Constitution Reference</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{tip.constitutionReference}</p>
                        {tip.constitutionText && (
                          <div className="bg-white rounded border p-2 mt-2">
                            <h6 className="font-medium text-xs text-gray-800 mb-1">Exact Constitutional Text:</h6>
                            <p className="text-xs text-gray-700 italic">{tip.constitutionText}</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {tip.relevantData && (
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Target className="h-4 w-4 text-blue-500" />
                          <span className="text-sm font-medium text-blue-700">Your Data</span>
                        </div>
                        <div className="text-sm text-blue-600">
                          {Object.entries(tip.relevantData).map(([key, value]) => (
                            <span key={key} className="inline-block mr-3">
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })
        )}
        
        {tips.length > 0 && (
          <div className="pt-4 border-t">
            <Button variant="outline" className="w-full" size="sm">
              <BookOpen className="h-4 w-4 mr-2" />
              Read Full Holacracy Constitution
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}