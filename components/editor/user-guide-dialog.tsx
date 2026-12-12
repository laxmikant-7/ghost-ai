"use client";

import { useState } from "react";
import {
  BookOpen,
  Check,
  CircleHelp,
  MousePointer2,
  Network,
  PanelsTopLeft,
  Save,
  Share2,
  Sparkles,
  TableProperties,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface GuideSectionProps {
  children: React.ReactNode;
  icon: React.ReactNode;
  title: string;
}

interface ShortcutRowProps {
  action: string;
  keys: string[];
}

function ShortcutRow({ action, keys }: ShortcutRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-surface-border/70 py-2.5 last:border-0">
      <span className="text-sm text-copy-secondary">{action}</span>
      <span className="flex shrink-0 items-center gap-1">
        {keys.map((key) => (
          <kbd
            className="rounded-lg border border-subtle-border bg-subtle px-2 py-1 font-mono text-[0.7rem] text-copy-primary"
            key={key}
          >
            {key}
          </kbd>
        ))}
      </span>
    </div>
  );
}

function GuideSection({ children, icon, title }: GuideSectionProps) {
  return (
    <section className="group relative overflow-hidden rounded-3xl border border-surface-border/80 bg-surface/95 p-5 shadow-xl transition-colors duration-200 hover:border-brand/35 hover:bg-elevated sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-dim text-brand ring-1 ring-brand/20 transition-transform duration-200 group-hover:scale-105">
          {icon}
        </div>
        <h3 className="text-[0.95rem] font-semibold tracking-tight text-copy-primary">{title}</h3>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function UserGuideDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        aria-label="Open Ghost AI user guide"
        className="gap-2 px-3"
        onClick={() => setOpen(true)}
        size="default"
        variant="outline"
      >
        <BookOpen aria-hidden="true" className="h-5 w-5" />
        <span className="hidden sm:inline">Guide</span>
      </Button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent className="flex max-h-[min(92dvh,60rem)] w-[min(94vw,80rem)] max-w-6xl flex-col overflow-hidden rounded-3xl border-surface-border bg-base p-0 shadow-2xl">
          <DialogHeader className="shrink-0 border-b border-surface-border bg-surface/90 px-6 py-6 pr-14 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-dim text-brand ring-1 ring-brand/25">
                <BookOpen aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-brand">Workspace handbook</p>
                <DialogTitle className="text-xl tracking-tight text-copy-primary">Ghost AI user guide</DialogTitle>
                <DialogDescription className="mt-1 text-copy-muted">
                  Build, collaborate, and save system designs on the shared canvas.
                </DialogDescription>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-copy-muted">
              {["Canvas", "Shortcuts", "Collaboration", "Autosave", "AI Workspace"].map((topic) => (
                <span className="rounded-full border border-surface-border bg-elevated px-3 py-1.5" key={topic}>
                  {topic}
                </span>
              ))}
            </div>
          </DialogHeader>

          <div className="min-h-0 overflow-y-auto bg-base/60 px-6 py-6 sm:px-8 sm:py-8">
            <div className="grid gap-5 xl:grid-cols-2">
              <GuideSection icon={<PanelsTopLeft className="h-4 w-4" />} title="Start with a project">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Open the Projects panel to create a new project or switch between workspaces.</li>
                  <li>My Projects contains projects you own. Shared contains projects other people have shared with you.</li>
                  <li>Owners can rename or delete their projects. Use the project name in the navbar to confirm which workspace is active.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<MousePointer2 className="h-4 w-4" />} title="Edit the canvas">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Drag a shape from the bottom shape panel onto the canvas to create a node.</li>
                  <li>Drag nodes to reposition them. Select a node to resize it or choose a color from its floating toolbar.</li>
                  <li>Double-click a node label to edit it. Click away or press Escape to finish.</li>
                  <li>Use the four connection dots around a node to connect it to another node.</li>
                  <li>Double-click a connecting line to add or edit its label. Press Enter, Escape, or click away to save it.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<Network className="h-4 w-4" />} title="Keyboard shortcuts">
                <div className="rounded-2xl border border-surface-border/70 bg-base/40 px-3 divide-y divide-surface-border/70">
                  <ShortcutRow action="Zoom in" keys={["+", "="]} />
                  <ShortcutRow action="Zoom out" keys={["-"]} />
                  <ShortcutRow action="Undo" keys={["Ctrl/Cmd", "Z"]} />
                  <ShortcutRow action="Redo" keys={["Ctrl/Cmd", "Shift", "Z"]} />
                  <ShortcutRow action="Redo (alternative)" keys={["Ctrl/Cmd", "Y"]} />
                  <ShortcutRow action="Select multiple nodes" keys={["Shift", "Drag"]} />
                  <ShortcutRow action="Delete selected nodes or edges" keys={["Delete", "Backspace"]} />
                </div>
                <p className="mt-3 text-xs leading-5 text-copy-muted">
                  Shortcuts are ignored while you are typing in a text field. In the AI prompt, Enter sends and Shift+Enter adds a new line.
                </p>
              </GuideSection>

              <GuideSection icon={<TableProperties className="h-4 w-4" />} title="Select, navigate, and recover">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Hold Shift and drag across the canvas to select every node or edge touched by the selection box.</li>
                  <li>Press Delete or Backspace to remove the selected items and their connected edges.</li>
                  <li>Use the bottom-left controls for zoom, Fit view, Undo, and Redo.</li>
                  <li>Undo and Redo are shared through the collaborative room history, so use them carefully while working with others.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<WandSparkles className="h-4 w-4" />} title="Use starter templates">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Choose Templates in the navbar to browse pre-built system designs with previews.</li>
                  <li>Importing a template replaces the current canvas contents, so save or finish the current design first.</li>
                  <li>The imported nodes and edges are written into the shared room and fit to view automatically.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<Save className="h-4 w-4" />} title="Autosave and saved state">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Canvas changes are saved automatically after a short pause. No manual save action is required.</li>
                  <li>The navbar status shows Saved, Saving, or Save error.</li>
                  <li>When a room starts empty, the latest saved canvas is loaded automatically. Existing collaborative room content is never replaced by that load.</li>
                  <li>If Save error appears, keep the workspace open and make another edit after checking your connection; the next debounced change retries the save.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<Share2 className="h-4 w-4" />} title="Collaborate and share">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Use Share to invite collaborators by email or copy the current project link.</li>
                  <li>Presence avatars and cursors show who is currently in the room.</li>
                  <li>Canvas nodes, edges, labels, colors, positions, and templates are shared in real time.</li>
                  <li>Only project owners can add or remove collaborators or change access. Edit collaborators can change the canvas and use AI actions; view-only collaborators can review and download without making changes.</li>
                </ul>
              </GuideSection>

              <GuideSection icon={<Sparkles className="h-4 w-4" />} title="AI Workspace and Specs">
                <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-copy-secondary marker:text-brand">
                  <li>Open AI from the navbar to access AI Architect and Specs.</li>
                  <li>Choose a starter prompt or describe the architecture you want in the composer. Enter sends; Shift+Enter creates a new line.</li>
                  <li>The Specs tab lists saved technical specifications. Select one to preview its Markdown content or use its download action to save the file.</li>
                  <li>AI generation and spec persistence run through the connected backend workflows; the Specs list requires the project-spec metadata endpoint.</li>
                </ul>
              </GuideSection>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-3xl border border-brand/30 bg-accent-dim p-5 text-sm text-copy-secondary shadow-lg">
              <CircleHelp aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <p className="leading-6">
                Tip: start with a template when you want a quick foundation, then rename nodes, connect services, add edge labels, and share the room for review.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 text-xs text-copy-muted">
              {[
                "Real-time collaboration",
                "Six node shapes",
                "Inline labels",
                "Automatic saving",
                "Starter templates",
              ].map((feature) => (
                <span className="inline-flex items-center gap-1 rounded-full border border-surface-border bg-surface px-2.5 py-1.5" key={feature}>
                  <Check aria-hidden="true" className="h-3 w-3 text-success" />
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
