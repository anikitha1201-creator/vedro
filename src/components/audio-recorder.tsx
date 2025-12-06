'use client';

import * as React from 'react';
import { Mic, Play, Square, Trash2, Waves } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';

type RecordingStatus = 'idle' | 'recording' | 'stopped' | 'playing';

interface AudioRecorderProps {
  initialAudioUrl?: string;
  onSave: (audioUrl: string) => void;
}

export function AudioRecorder({ initialAudioUrl, onSave }: AudioRecorderProps) {
  const [status, setStatus] = React.useState<RecordingStatus>('idle');
  const [audioUrl, setAudioUrl] = React.useState<string | undefined>(initialAudioUrl);
  const [hasPermission, setHasPermission] = React.useState(false);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if(initialAudioUrl) {
      setStatus('stopped');
    }
    // Check for microphone permission on component mount
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => setHasPermission(true))
      .catch(() => setHasPermission(false));
  }, [initialAudioUrl]);
  
  const getMimeType = () => {
    const types = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav'];
    for (const type of types) {
        if (MediaRecorder.isTypeSupported(type)) {
            return type;
        }
    }
    return undefined;
  }


  const startRecording = async () => {
    if (!hasPermission) {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasPermission(true);
      } catch (err) {
        toast({
          variant: 'destructive',
          title: 'Microphone permission denied',
          description: 'Please allow microphone access in your browser settings to record audio.',
        });
        return;
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus('recording');
      audioChunksRef.current = [];
      
      const mimeType = getMimeType();
      if (!mimeType) {
        throw new Error('No supported audio format found for recording.');
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const newAudioUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(newAudioUrl);
        setStatus('stopped');
        onSave(newAudioUrl); // Propagate up for "secure storage"
        stream.getTracks().forEach(track => track.stop()); // Stop the stream and microphone indicator
      };

      mediaRecorder.start();
    } catch (err) {
      console.error('Error starting recording:', err);
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: 'Could not start audio recording. Please check your microphone.',
      });
      setStatus('idle');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const playAudio = () => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setStatus('playing');
    }
  };
  
  const handleAudioEnded = () => {
    setStatus('stopped');
  };

  const deleteAudio = () => {
    setAudioUrl(undefined);
    setStatus('idle');
    onSave(''); // Propagate empty URL
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current = null;
    }
    audioChunksRef.current = [];
  };

  const renderControls = () => {
    if (status === 'recording') {
      return (
        <Button onClick={stopRecording} variant="destructive" size="sm">
          <Square className="mr-2 h-4 w-4" /> Stop
        </Button>
      );
    }
    if (status === 'stopped' || status === 'playing') {
      return (
        <div className="flex items-center gap-2">
          <Button onClick={playAudio} size="sm" variant="outline" disabled={status === 'playing'}>
            <Play className="mr-2 h-4 w-4" /> Play Narration
          </Button>
          <Button onClick={deleteAudio} variant="ghost" size="icon">
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      );
    }
    return (
      <Button onClick={startRecording} size="sm" variant="outline" disabled={!hasPermission}>
        <Mic className="mr-2 h-4 w-4" /> Record Narration
      </Button>
    );
  };

  return (
    <div className="flex items-center gap-4 w-full">
      <Waves className="h-5 w-5 text-muted-foreground" />
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">
          {status === 'recording' ? 'Recording your thoughts...' : 'Personal Narration'}
        </p>
        <p className="text-xs text-muted-foreground">
          {status === 'recording'
            ? 'Press stop when you are finished.'
            : audioUrl 
            ? 'Your story is recorded. Press play to listen.'
            : 'Capture your voice and feelings.'
          }
        </p>
      </div>
      {renderControls()}
      {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={handleAudioEnded} />}
    </div>
  );
}
