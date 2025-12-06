'use client';

import type { TimelineEvent } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { format } from 'date-fns';
import { AudioRecorder } from './audio-recorder';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Button } from './ui/button';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type TimelineItemProps = {
  event: TimelineEvent;
  onUpdate: (event: TimelineEvent) => void;
  onDelete: (eventId: string) => void;
};

export function TimelineItem({ event, onUpdate, onDelete }: TimelineItemProps) {
  const handlePrivacyChange = (checked: boolean) => {
    onUpdate({ ...event, privacy: checked ? 'public' : 'private' });
  };
  
  const handleAudioSave = (audioUrl: string) => {
    onUpdate({ ...event, audioUrl });
  };

  return (
    <div className="relative animate-in fade-in duration-500">
      <div className="absolute left-0 top-3 h-8 w-8 bg-secondary rounded-full border-4 border-background flex items-center justify-center -translate-x-1/2">
        <div className="h-2 w-2 bg-primary rounded-full" />
      </div>
      <Card className="ml-8 overflow-hidden">
        <CardHeader className="flex-row items-start justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">{format(event.date, 'MMMM d, yyyy')}</CardTitle>
            <CardDescription>{format(event.date, 'eeee')}</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor={`privacy-${event.id}`} className="text-sm font-medium">
                Public
              </Label>
              <Switch
                id={`privacy-${event.id}`}
                checked={event.privacy === 'public'}
                onCheckedChange={handlePrivacyChange}
                aria-label="Toggle event privacy"
              />
            </div>
             <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this event from your timeline.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(event.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardHeader>
        <CardContent>
          <p className="font-body text-base leading-relaxed text-foreground/80 whitespace-pre-wrap">
            {event.description}
          </p>
        </CardContent>
        <CardFooter className="bg-muted/50 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <AudioRecorder initialAudioUrl={event.audioUrl} onSave={handleAudioSave} />
        </CardFooter>
        {event.questions.length > 0 && (
          <div className="p-6 border-t bg-secondary/40">
            <h4 className="font-headline text-lg mb-4 text-secondary-foreground">
              A Quiet Reflection...
            </h4>
            <div className="space-y-3">
              {event.questions.map((q, i) => (
                <p key={i} className="font-body text-secondary-foreground/80 italic">
                  &ldquo;{q}&rdquo;
                </p>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
