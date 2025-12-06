'use client';

import * as React from 'react';
import {
  Send,
  Plus,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  X,
  Trash2,
} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {getVedroResponse} from './actions';
import {useToast} from '@/hooks/use-toast';
import {Card} from '@/components/ui/card';
import {ScrollArea} from '@/components/ui/scroll-area';
import {Avatar, AvatarFallback} from '@/components/ui/avatar';
import {cn} from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type Message = {
  role: 'user' | 'model';
  content: string;
};

type Chat = {
  id: string;
  messages: Message[];
};

type AttachedFile = {
  name: string;
  dataUri: string;
  type: string;
};

export default function Home() {
  const [chats, setChats] = React.useState<Chat[]>([]);
  const [currentChatIndex, setCurrentChatIndex] = React.useState(0);
  const [input, setInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [attachedFile, setAttachedFile] = React.useState<AttachedFile | null>(
    null
  );
  const {toast} = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Load chats from local storage on initial render
  React.useEffect(() => {
    try {
      const savedChats = localStorage.getItem('vedro-chats');
      if (savedChats) {
        const parsedChats: Chat[] = JSON.parse(savedChats);
        if (parsedChats.length > 0) {
          setChats(parsedChats);
          setCurrentChatIndex(parsedChats.length - 1);
        } else {
          startNewChat();
        }
      } else {
        startNewChat();
      }
    } catch (error) {
      console.error('Failed to parse chats from localStorage', error);
      startNewChat();
    }
  }, []);

  // Save chats to local storage whenever they change
  React.useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem('vedro-chats', JSON.stringify(chats));
    }
  }, [chats]);

  // Reset input fields when chat changes
  React.useEffect(() => {
    setInput('');
    setAttachedFile(null);
  }, [currentChatIndex]);

  const startNewChat = () => {
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      messages: [],
    };
    const newChats = [...chats, newChat];
    setChats(newChats);
    setCurrentChatIndex(newChats.length - 1);
  };

  const clearCurrentChat = () => {
    const newChats = [...chats];
    const currentChat = newChats[currentChatIndex];
    if (currentChat) {
      newChats[currentChatIndex] = {...currentChat, messages: []};
      setChats(newChats);
    }
  };

  const navigateChat = (direction: 'previous' | 'next') => {
    if (direction === 'previous' && currentChatIndex > 0) {
      setCurrentChatIndex(currentChatIndex - 1);
    } else if (direction === 'next' && currentChatIndex < chats.length - 1) {
      setCurrentChatIndex(currentChatIndex + 1);
    }
  };

  const currentMessages = chats[currentChatIndex]?.messages || [];

  const updateCurrentChatMessages = (
    newMessages: Message[] | ((prevMessages: Message[]) => Message[])
  ) => {
    const newChats = [...chats];
    const currentChat = newChats[currentChatIndex];
    if (currentChat) {
      const updatedMessages =
        typeof newMessages === 'function'
          ? newMessages(currentChat.messages)
          : newMessages;
      newChats[currentChatIndex] = {...currentChat, messages: updatedMessages};
      setChats(newChats);
    }
  };

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        '[data-radix-scroll-area-viewport]'
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [currentMessages]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        const dataUri = e.target?.result as string;
        setAttachedFile({name: file.name, dataUri, type: file.type});
      };
      reader.readAsDataURL(file);
    }
    // Reset file input to allow re-selection of the same file
    if(event.target) {
      event.target.value = '';
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachedFile) || isLoading) return;

    let content = input;
    if (attachedFile) {
      content = `${input}\n\nFile attached: ${attachedFile.name}`.trim();
    }

    const userMessage: Message = {role: 'user', content};
    const newMessages = [...currentMessages, userMessage];
    updateCurrentChatMessages(newMessages);
    setInput('');
    const fileToSend = attachedFile;
    setAttachedFile(null);
    setIsLoading(true);

    const result = await getVedroResponse({
      history: newMessages,
      fileDataUri: fileToSend?.dataUri,
    });

    setIsLoading(false);

    if (result.success && result.response) {
      const modelMessage: Message = {role: 'model', content: result.response};
      updateCurrentChatMessages(prev => [...prev, modelMessage]);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Something went wrong.',
      });
      // remove user message if there was an error
      updateCurrentChatMessages(prev => prev.slice(0, prev.length - 1));
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-20 items-center justify-center relative">
          <div className="text-center">
            <h1 className="text-3xl font-headline font-bold tracking-wider">
              VEDRO
            </h1>
            <p className="text-xs text-muted-foreground italic">
              Ancient wisdom meets modern intelligence.
            </p>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="container py-8 space-y-6">
            {currentMessages.length === 0 && !isLoading && (
              <div className="flex items-start gap-4 fade-in-up justify-start">
                <Avatar>
                  <AvatarFallback>V</AvatarFallback>
                </Avatar>
                <Card className="p-4 bg-muted">
                  <p className="text-muted-foreground">
                    Hello! I am VEDRO. Ask me any question or provide a file for
                    me to analyze.
                  </p>
                </Card>
              </div>
            )}
            {currentMessages.map((message, index) => (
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
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <p className="whitespace-pre-wrap font-body">
                    {message.content}
                  </p>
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
            {attachedFile && (
              <div className="mb-2 flex items-center justify-between text-sm bg-muted p-2 rounded-md">
                <div className="flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground font-medium truncate">
                    {attachedFile.name}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setAttachedFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-4"
            >
              <label className={cn(
                "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                "h-10 w-10",
                "cursor-pointer"
              )}>
                <Paperclip className="h-4 w-4" />
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isLoading}
                />
                <span className="sr-only">Attach file</span>
              </label>

              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Speak your mind..."
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                type="submit"
                disabled={isLoading || (!input.trim() && !attachedFile)}
              >
                <Send className="mr-2 h-4 w-4" /> Send
              </Button>
            </form>
            <div className="flex justify-center items-center gap-2 mt-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => navigateChat('previous')}
                      disabled={currentChatIndex <= 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="sr-only">Previous Chat</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Previous Chat</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={startNewChat}
                    >
                      <Plus className="h-4 w-4" />
                      <span className="sr-only">New Chat</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>New Chat</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={clearCurrentChat}
                      disabled={currentMessages.length === 0}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Clear Chat</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Clear Chat</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => navigateChat('next')}
                      disabled={currentChatIndex >= chats.length - 1}
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span className="sr-only">Next Chat</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Next Chat</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
