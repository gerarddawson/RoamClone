import { Button } from "@/components/ui/button";
import { FileText, Link2, Calendar, Network } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Your Personal Knowledge Base
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A powerful note-taking app with bidirectional linking, daily notes, 
              and graph visualization. All your thoughts, connected.
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Get Started
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 text-left">
            <div className="p-6 rounded-lg border bg-card space-y-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Bidirectional Links</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Connect ideas with [[wiki-style]] links. See what links to each note automatically.
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Daily Notes</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Capture daily thoughts with auto-generated daily notes. Navigate between days effortlessly.
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card space-y-2">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Graph View</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Visualize connections between your notes with an interactive graph.
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card space-y-2">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Live Editing</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                See links render inline as you type. Auto-save keeps your work safe.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-6 px-4">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>Built with Replit Auth • Your notes are private and secure</p>
        </div>
      </footer>
    </div>
  );
}
