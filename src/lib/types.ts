export type TimelineEvent = {
  id: string;
  date: Date;
  description: string;
  questions: string[];
  audioUrl?: string;
  privacy: 'private' | 'public';
};
