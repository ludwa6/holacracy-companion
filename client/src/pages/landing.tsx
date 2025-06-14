import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, Users, Target, Calendar } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-background flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <Building className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">HolaFlow</h1>
              <p className="text-gray-600">Open Source Holacracy Governance Platform</p>
            </div>
          </div>
          
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Empower Your Organization with Clear Governance
          </h2>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800 font-medium">✓ No account required - Just enter your email to get started</p>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A free and open-source alternative to manage your organization's structure, roles, and governance processes using Holacracy principles.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="text-center">
            <CardHeader>
              <Building className="h-8 w-8 mx-auto text-primary mb-2" />
              <CardTitle className="text-lg">Organization Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Manage circles, sub-circles, and organizational hierarchy with clarity.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="h-8 w-8 mx-auto text-success mb-2" />
              <CardTitle className="text-lg">Roles & Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Define roles, accountabilities, and assign team members effectively.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Target className="h-8 w-8 mx-auto text-warning mb-2" />
              <CardTitle className="text-lg">Tension Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Track and resolve organizational tensions through structured workflows.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Calendar className="h-8 w-8 mx-auto text-secondary-app mb-2" />
              <CardTitle className="text-lg">Governance Meetings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Schedule and facilitate governance meetings with built-in workflows.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4">
          <div className="space-y-4">
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              onClick={() => window.location.href = "/login"}
            >
              Get Started - No Account Required
            </Button>
            <p className="text-sm text-gray-500">
              Free forever • Open source • No vendor lock-in
            </p>
          </div>
        </div>

        {/* Benefits */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Why Choose HolaFlow?</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">100% Free</h3>
              <p className="text-sm text-gray-600">
                No subscription fees, no user limits. Use it freely for your SME.
              </p>
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">Open Source</h3>
              <p className="text-sm text-gray-600">
                Full transparency, customizable, and community-driven development.
              </p>
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">Holacracy Native</h3>
              <p className="text-sm text-gray-600">
                Built specifically for Holacracy governance with authentic workflows.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
