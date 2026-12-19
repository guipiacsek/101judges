import type { Metadata } from 'next';
import Match from '@/components/Match';

export const metadata: Metadata = {
  title: 'Which judge are you? · 101 Judges',
  description: 'Answer 8 quick questions and meet the AI judge who thinks like you.',
};

export default function Page() {
  return <Match locale="en" />;
}
