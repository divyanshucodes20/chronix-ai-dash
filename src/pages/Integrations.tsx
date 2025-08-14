import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Navbar } from "@/components/Layout/Navbar";
import { 
  FileSpreadsheet, 
  BookOpen, 
  CheckCircle, 
  ExternalLink, 
  Loader2,
  AlertCircle,
  Settings,
  Brain
} from "lucide-react";

interface IntegrationStatus {
  google: boolean;
  notion: boolean;
}

export const Integrations = () => {
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus>({
    google: false,
    notion: false
  });
  const [googleSheetId, setGoogleSheetId] = useState("");
  const [notionToken, setNotionToken] = useState("");
  const [notionDatabaseId, setNotionDatabaseId] = useState("");
  const [selectedType, setSelectedType] = useState<"google" | "notion" | "both" | null>(null);
  const [isLoading, setIsLoading] = useState<{ google: boolean; notion: boolean }>({
    google: false,
    notion: false
  });
  
  const { toast } = useToast();

  const handleGoogleAuth = async () => {
    setIsLoading(prev => ({ ...prev, google: true }));
    
    try {
      // In a real app, this would open OAuth popup
      // For now, we'll simulate the flow
      const response = await fetch('/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheet_id: googleSheetId })
      });
      
      if (response.ok) {
        setIntegrationStatus(prev => ({ ...prev, google: true }));
        toast({
          title: "Google Sheets Connected!",
          description: "Your daily summaries will now be exported to Google Sheets",
        });
      }
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Google Sheets. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, google: false }));
    }
  };

  const handleNotionAuth = async () => {
    if (!notionToken || !notionDatabaseId) {
      toast({
        title: "Missing Information",
        description: "Please provide both integration token and database ID",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(prev => ({ ...prev, notion: true }));
    
    try {
      const response = await fetch('/oauth/notion/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          token: notionToken,
          database_id: notionDatabaseId 
        })
      });
      
      if (response.ok) {
        setIntegrationStatus(prev => ({ ...prev, notion: true }));
        toast({
          title: "Notion Connected!",
          description: "Your daily summaries will now be exported to Notion",
        });
      }
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Notion. Please check your credentials.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, notion: false }));
    }
  };

  const exportSummary = async (type: "google" | "notion") => {
    try {
      const response = await fetch(`/export/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        toast({
          title: `Exported to ${type === 'google' ? 'Google Sheets' : 'Notion'}!`,
          description: "Your latest summary has been successfully exported",
        });
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: `Failed to export to ${type === 'google' ? 'Google Sheets' : 'Notion'}`,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl lg:text-4xl font-bold">
              Integrations
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect your Google Sheets and Notion to automatically export daily work summaries
            </p>
          </div>

          {/* Integration Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Choose Integration Type
              </CardTitle>
              <CardDescription>
                Select how you want to receive your daily summaries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant={selectedType === "google" ? "default" : "outline"}
                  onClick={() => setSelectedType("google")}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <FileSpreadsheet className="h-8 w-8" />
                  <span>Google Sheets Only</span>
                </Button>
                <Button
                  variant={selectedType === "notion" ? "default" : "outline"}
                  onClick={() => setSelectedType("notion")}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <BookOpen className="h-8 w-8" />
                  <span>Notion Only</span>
                </Button>
                <Button
                  variant={selectedType === "both" ? "default" : "outline"}
                  onClick={() => setSelectedType("both")}
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <div className="flex items-center space-x-1">
                    <FileSpreadsheet className="h-6 w-6" />
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span>Both Services</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {selectedType && (
            <>
              {/* Google Sheets Integration */}
              {(selectedType === "google" || selectedType === "both") && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileSpreadsheet className="h-5 w-5 mr-2 text-green-600" />
                      Google Sheets Integration
                      {integrationStatus.google && (
                        <CheckCircle className="h-5 w-5 ml-2 text-green-600" />
                      )}
                    </CardTitle>
                    <CardDescription>
                      Connect your Google account and optionally specify a sheet ID
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>How to get Sheet ID:</strong> Open your Google Sheet, copy the ID from the URL between 
                        <code className="mx-1 px-1 bg-muted rounded">/d/</code> and <code className="mx-1 px-1 bg-muted rounded">/edit</code>
                      </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-2">
                      <Label htmlFor="sheet-id">Google Sheet ID (Optional)</Label>
                      <Input
                        id="sheet-id"
                        placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                        value={googleSheetId}
                        onChange={(e) => setGoogleSheetId(e.target.value)}
                        disabled={integrationStatus.google}
                      />
                      <p className="text-sm text-muted-foreground">
                        Leave empty to create a new sheet automatically
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        onClick={handleGoogleAuth}
                        disabled={integrationStatus.google || isLoading.google}
                        className="flex-1"
                      >
                        {isLoading.google ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : integrationStatus.google ? (
                          <CheckCircle className="h-4 w-4 mr-2" />
                        ) : (
                          <FileSpreadsheet className="h-4 w-4 mr-2" />
                        )}
                        {integrationStatus.google ? "Connected" : "Connect Google Sheets"}
                      </Button>
                      
                      {integrationStatus.google && (
                        <Button 
                          variant="outline" 
                          onClick={() => exportSummary("google")}
                        >
                          Export Now
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Notion Integration */}
              {(selectedType === "notion" || selectedType === "both") && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
                      Notion Integration
                      {integrationStatus.notion && (
                        <CheckCircle className="h-5 w-5 ml-2 text-green-600" />
                      )}
                    </CardTitle>
                    <CardDescription>
                      Provide your Notion integration token and database ID
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Setup Instructions:</strong>
                        <ol className="list-decimal list-inside mt-2 space-y-1">
                          <li>Go to <a href="https://www.notion.so/my-integrations" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">notion.so/my-integrations</a></li>
                          <li>Create a new integration and copy the token</li>
                          <li>Share your database with the integration</li>
                          <li>Copy the database ID from the URL</li>
                        </ol>
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="notion-token">Integration Token</Label>
                        <Input
                          id="notion-token"
                          type="password"
                          placeholder="secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                          value={notionToken}
                          onChange={(e) => setNotionToken(e.target.value)}
                          disabled={integrationStatus.notion}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="database-id">Database ID</Label>
                        <Input
                          id="database-id"
                          placeholder="a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6"
                          value={notionDatabaseId}
                          onChange={(e) => setNotionDatabaseId(e.target.value)}
                          disabled={integrationStatus.notion}
                        />
                        <p className="text-sm text-muted-foreground">
                          Found in your database URL: notion.so/[workspace]/[DATABASE_ID]
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        onClick={handleNotionAuth}
                        disabled={integrationStatus.notion || isLoading.notion}
                        className="flex-1"
                      >
                        {isLoading.notion ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : integrationStatus.notion ? (
                          <CheckCircle className="h-4 w-4 mr-2" />
                        ) : (
                          <BookOpen className="h-4 w-4 mr-2" />
                        )}
                        {integrationStatus.notion ? "Connected" : "Connect Notion"}
                      </Button>
                      
                      {integrationStatus.notion && (
                        <Button 
                          variant="outline" 
                          onClick={() => exportSummary("notion")}
                        >
                          Export Now
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Summary Preview */}
          <Card className="border-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-primary" />
                Daily Summary Preview
              </CardTitle>
              <CardDescription>
                This is how your summary will appear in your connected services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 p-4 bg-muted/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Daily Development Summary - {new Date().toLocaleDateString()}</h4>
                  <Badge variant="secondary">Today</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-lg">25</div>
                    <div className="text-muted-foreground">Commits</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg">1,247</div>
                    <div className="text-muted-foreground">Lines Added</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg">432</div>
                    <div className="text-muted-foreground">Lines Deleted</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg">18</div>
                    <div className="text-muted-foreground">Files Modified</div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h5 className="font-medium mb-2">Summary</h5>
                  <p className="text-sm text-muted-foreground">
                    Excellent productivity today with significant progress on the payment gateway service. 
                    Implemented comprehensive error handling and Stripe webhook integration. The TypeScript 
                    migration is proceeding smoothly with improved type safety across the codebase.
                  </p>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Key Highlights</h5>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Stripe webhook integration completed</li>
                    <li>• Enhanced error handling mechanisms</li>
                    <li>• TypeScript migration progress</li>
                    <li>• Security improvements deployed</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Summary */}
          {(integrationStatus.google || integrationStatus.notion) && (
            <Card>
              <CardHeader>
                <CardTitle>Integration Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-3">
                  {integrationStatus.google && (
                    <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span className="font-medium">Google Sheets Connected</span>
                      </div>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        Active
                      </Badge>
                    </div>
                  )}
                  
                  {integrationStatus.notion && (
                    <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="font-medium">Notion Connected</span>
                      </div>
                      <Badge variant="outline" className="text-blue-600 border-blue-600">
                        Active
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};