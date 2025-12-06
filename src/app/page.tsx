'use client';

import * as React from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getVedroResponse } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function Home() {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const newHistory = [...messages, userMessage];

    const result = await getVedroResponse({ history: newHistory });

    setIsLoading(false);

    if (result.success && result.response) {
      const modelMessage: Message = { role: 'model', content: result.response };
      setMessages(prev => [...prev, modelMessage]);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Something went wrong.',
      });
      // remove user message if there was an error
      setMessages(prev => prev.slice(0, prev.length -1));
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-20 items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-headline font-bold tracking-wider">VEDRO</h1>
            <p className="text-xs text-muted-foreground italic">Ancient wisdom meets modern intelligence.</p>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="container py-8 space-y-6">
            {messages.length === 0 && (
                <div className="flex items-start gap-4 fade-in-up justify-start">
                    <Avatar>
                        <AvatarFallback>V</AvatarFallback>
                    </Avatar>
                    <Card className="p-4 bg-muted">
                        <p className="text-muted-foreground">
                            Welcome. What is on your mind?
                        </p>
                    </Card>
                </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-start gap-4 fade-in-up',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
                style={{animationDelay: `${index * 100}ms`}}
              >
                {message.role === 'model' && (
                  <Avatar>
                    <AvatarFallback>V</AvatarFallback>
                  </Avatar>
                )}
                <Card
                  className={cn(
                    'max-w-prose p-4',
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  )}
                >
                  <p className="whitespace-pre-wrap font-body">{message.content}</p>
                </Card>
                 {message.role === 'user' && (
                  <Avatar>
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isLoading && (
              <div className="flex items-start gap-4 justify-start fade-in-up">
                <Avatar>
                  <AvatarFallback>V</AvatarFallback>
                </Avatar>
                <Card className="bg-muted p-4">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 bg-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="h-2 w-2 bg-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="h-2 w-2 bg-foreground rounded-full animate-pulse"></div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="border-t bg-background">
          <div className="container py-4">
            <form onSubmit={handleSendMessage} className="flex items-center gap-4">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Speak your mind..."
                className="flex-1"
                disabled={isLoading}
              />
              <Button type="submit" disabled={isLoading || !input.trim()}>
                <Send className="mr-2 h-4 w-4" /> Send
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
