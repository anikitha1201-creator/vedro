'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { AddEventDialog } from '@/components/add-event-dialog';
import type { TimelineEvent } from '@/lib/types';
import { TimelineItem } from '@/components/timeline-item';
import { getInsightfulQuestions, getTimelineSummary } from './actions';
import { useToast } from '@/hooks/use-toast';
import { SummaryDialog } from '@/components/summary-dialog';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const [events, setEvents] = React.useState<TimelineEvent[]>(() => [
    {
      id: '1',
      date: new Date('2005-09-01'),
      description: 'Started my first day of school. I was so nervous but also excited to meet new friends. I remember clinging to my mom\'s hand at the gate.',
      questions: [],
      privacy: 'private',
    },
    {
      id: '2',
      date: new Date('2015-06-15'),
      description: 'Graduated from high school. A bittersweet day celebrating with friends and family, but also saying goodbye to a chapter of my life. The future felt vast and unknown.',
      questions: [],
      privacy: 'public',
    },
  ]);
  const [isAddEventOpen, setAddEventOpen] = React.useState(false);
  const [isSummaryOpen, setSummaryOpen] = React.useState(false);
  const [summary, setSummary] = React.useState('');
  const [isSummaryLoading, setSummaryLoading] = React.useState(false);

  const { toast } = useToast();
  const headerImage = PlaceHolderImages.find(img => img.id === 'header-image');

  const handleAddEvent = async (data: {
    date: Date;
    description: string;
  }) => {
    const newEvent: TimelineEvent = {
      id: Date.now().toString(),
      ...data,
      questions: [],
      privacy: 'private',
    };

    setEvents(prevEvents => [newEvent, ...prevEvents].sort((a, b) => b.date.getTime() - a.date.getTime()));
    setAddEventOpen(false);

    toast({
      title: 'Event Added',
      description: 'Your new life event has been recorded.',
    });

    const result = await getInsightfulQuestions({
      eventDescription: data.description,
    });

    if (result.success && result.questions) {
      setEvents(prevEvents =>
        prevEvents.map(event =>
          event.id === newEvent.id
            ? { ...event, questions: result.questions! }
            : event
        )
      );
      toast({
        title: 'Reflection questions are ready',
        description: 'VEDRO has prepared some questions for your new event.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    }
  };

  const handleUpdateEvent = (updatedEvent: TimelineEvent) => {
    setEvents(prevEvents =>
      prevEvents.map(event =>
        event.id === updatedEvent.id ? updatedEvent : event
      )
    );
  };
  
  const handleDeleteEvent = (eventId: string) => {
    setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
    toast({
      title: 'Event Deleted',
      description: 'The event has been removed from your timeline.',
    });
  };

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryOpen(true);
    const result = await getTimelineSummary({
      events: events.map(e => ({ date: e.date.toISOString().split('T')[0], description: e.description })),
    });
    if (result.success) {
      setSummary(result.summary!);
    } else {
      setSummary('There was an error generating your summary. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Summary Error',
        description: result.error,
      });
    }
    setSummaryLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <Button onClick={() => setAddEventOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Event
          </Button>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-8">
          <div className="relative w-full h-48 md:h-64 rounded-lg overflow-hidden mb-12 shadow-lg">
            {headerImage && (
              <Image
                src={headerImage.imageUrl}
                alt={headerImage.description}
                data-ai-hint={headerImage.imageHint}
                fill
                className="object-cover"
                priority
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8">
              <h1 className="text-3xl md:text-5xl font-headline font-bold text-white shadow-xl">
                Your Personal Timeline
              </h1>
              <p className="text-lg text-white/90 mt-2 font-body max-w-2xl">
                A space to reflect on your journey, one event at a time.
              </p>
            </div>
          </div>

          {events.length > 0 ? (
            <div className="relative pl-8">
              <div className="absolute left-[31px] top-4 bottom-4 w-0.5 bg-border -translate-x-1/2" aria-hidden="true" />
              <div className="space-y-12">
                {events.map(event => (
                  <TimelineItem
                    key={event.id}
                    event={event}
                    onUpdate={handleUpdateEvent}
                    onDelete={handleDeleteEvent}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
              <h2 className="text-2xl font-headline font-semibold text-muted-foreground">Your timeline is empty.</h2>
              <p className="mt-2 text-muted-foreground">Start by adding your first significant life event.</p>
              <Button className="mt-6" onClick={() => setAddEventOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Add Your First Event
              </Button>
            </div>
          )}

          {events.length > 1 && (
             <div className="mt-20 text-center">
              <Button size="lg" variant="secondary" onClick={handleGenerateSummary}>
                Reflect on My Journey
              </Button>
            </div>
          )}
        </div>
      </main>
      <AddEventDialog
        isOpen={isAddEventOpen}
        onOpenChange={setAddEventOpen}
        onAddEvent={handleAddEvent}
      />
      <SummaryDialog 
        isOpen={isSummaryOpen}
        onOpenChange={setSummaryOpen}
        summary={summary}
        isLoading={isSummaryLoading}
      />
    </div>
  );
}
