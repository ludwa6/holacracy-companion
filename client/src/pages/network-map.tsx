import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network } from "lucide-react";

export default function NetworkMap() {
  return (
    <div className="container mx-auto p-6">
      <Header 
        title="Network Map" 
        subtitle="Visual representation of relationships between Persons, Roles, and organizational structure"
      />
      
      <div className="space-y-6">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Network className="h-5 w-5 text-primary" />
              <CardTitle>Organization Network Visualization</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="w-full overflow-hidden rounded-b-lg">
              <iframe 
                src="https://embed.kumu.io/16989769b0fa317912a7df0decd99ee0" 
                width="100%" 
                height="600" 
                frameBorder="0"
                className="w-full border-0"
                title="Organization Network Map"
                allowFullScreen
              />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <h3 className="font-medium mb-2">About This Network Map</h3>
              <p>
                This interactive visualization shows the relationships between people, roles, and organizational structures 
                within your Holacracy governance system. Use the controls within the map to explore connections, 
                filter data, and understand the flow of accountability and authority throughout your organization.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}