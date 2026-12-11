"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { Bot, FileText, SendHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  content: string;
  id: number;
  role: "assistant" | "user";
}

const starterPrompts = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

let messageId = 0;

function resizeTextarea(textarea: HTMLTextAreaElement) {
  textarea.style.height = "auto";
  const height = Math.min(Math.max(textarea.scrollHeight, 72), 160);
  textarea.style.height = `${height}px`;
  textarea.style.overflowY = textarea.scrollHeight > 160 ? "auto" : "hidden";
}

function ArchitectTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = prompt.trim();

    if (!content) {
      return;
    }

    messageId += 1;
    setMessages((currentMessages) => [
      ...currentMessages,
      { content, id: messageId, role: "user" },
    ]);
    setPrompt("");
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        resizeTextarea(textareaRef.current);
      }
    });
  };

  const handlePromptChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(event.target.value);
    resizeTextarea(event.currentTarget);
  };

  const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const handleStarterPrompt = (starterPrompt: string) => {
    setPrompt(starterPrompt);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        resizeTextarea(textareaRef.current);
        textareaRef.current.focus();
      }
    });
  };

  return (
    <TabsContent className="flex min-h-0 flex-1 flex-col overflow-hidden" value="architect">
      <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ai/20 text-ai-text">
              <Bot aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-medium text-copy-primary">Start designing with Ghost AI</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-copy-muted">
              Describe the system you want to build and Ghost AI will help shape the architecture.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {starterPrompts.map((starterPrompt) => (
                <Button
                  className="h-auto rounded-full bg-subtle px-3 py-1.5 text-xs text-ai-text hover:bg-accent-dim hover:text-brand"
                  key={starterPrompt}
                  onClick={() => handleStarterPrompt(starterPrompt)}
                  type="button"
                  variant="ghost"
                >
                  {starterPrompt}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                className={
                  message.role === "user"
                    ? "ml-auto max-w-[88%] rounded-2xl rounded-br-md border-2 border-brand/50 bg-accent-dim px-3 py-2 text-sm text-copy-primary"
                    : "mr-auto max-w-[88%] rounded-2xl rounded-bl-md border border-surface-border bg-elevated px-3 py-2 text-sm text-ai-text"
                }
                key={message.id}
              >
                {message.content}
              </div>
            ))}
          </div>
        )}
      </div>
      <form className="shrink-0 border-t border-surface-border p-4" onSubmit={handleSubmit}>
        <div className="flex items-end gap-2">
          <Textarea
            aria-label="Message Ghost AI"
            className="min-h-[72px] max-h-40 resize-none overflow-y-hidden border-subtle-border bg-elevated text-copy-primary placeholder:text-copy-muted"
            onChange={handlePromptChange}
            onKeyDown={handlePromptKeyDown}
            placeholder="Describe your architecture..."
            ref={textareaRef}
            rows={3}
            value={prompt}
          />
          <Button
            aria-label="Send message"
            className="mb-0.5 bg-brand text-copy-primary hover:bg-brand/80"
            disabled={!prompt.trim()}
            size="icon"
            type="submit"
          >
            <SendHorizontal aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-[0.65rem] text-copy-faint">Enter to send · Shift+Enter for a new line</p>
      </form>
    </TabsContent>
  );
}

function SpecsTab() {
  return (
    <TabsContent className="min-h-0 flex-1 overflow-y-auto p-4" value="specs">
      <Button className="w-full bg-brand text-copy-primary hover:bg-brand/80" type="button">
        <FileText aria-hidden="true" className="h-4 w-4" />
        Generate Spec
      </Button>
      <article className="mt-4 rounded-2xl border border-surface-border bg-elevated p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-dim text-brand">
            <FileText aria-hidden="true" className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-copy-primary">Architecture specification</h3>
            <p className="mt-2 text-sm leading-6 text-copy-muted">
              A technical overview of services, data flows, and deployment notes will appear here.
            </p>
          </div>
        </div>
        <Button className="mt-4 w-full" disabled type="button" variant="outline">
          Download spec
        </Button>
      </article>
    </TabsContent>
  );
}

export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  return (
    <aside
      aria-hidden={!isOpen}
      aria-label="AI Workspace"
      className={`absolute inset-y-4 right-4 z-30 flex w-[23rem] flex-col overflow-hidden rounded-2xl border border-surface-border bg-base/95 shadow-2xl backdrop-blur transition-all duration-300 ease-out ${
        isOpen ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-[calc(100%+1rem)] opacity-0"
      }`}
    >
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-surface-border px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai/20 text-ai-text">
            <Bot aria-hidden="true" className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-medium text-copy-primary">AI Workspace</h2>
            <p className="mt-0.5 text-xs text-copy-muted">Collaborate with Ghost AI</p>
          </div>
        </div>
        <Button aria-label="Close AI Workspace" onClick={onClose} size="icon-sm" variant="ghost">
          <X aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
      <Tabs className="min-h-0 flex-1 gap-0" defaultValue="architect">
        <TabsList className="mx-4 mt-4 grid w-auto grid-cols-2 rounded-xl bg-subtle p-1">
          <TabsTrigger
            className="text-copy-muted data-active:bg-accent data-active:text-brand"
            value="architect"
          >
            AI Architect
          </TabsTrigger>
          <TabsTrigger
            className="text-copy-muted data-active:bg-accent data-active:text-brand"
            value="specs"
          >
            Specs
          </TabsTrigger>
        </TabsList>
        <ArchitectTab />
        <SpecsTab />
      </Tabs>
    </aside>
  );
}
