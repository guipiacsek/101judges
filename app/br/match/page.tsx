import type { Metadata } from 'next';
import Match from '@/components/Match';

export const metadata: Metadata = {
  title: 'Qual juiz é você? · 101 Judges',
  description: 'Responda 8 perguntas rápidas e conheça o juiz de IA que pensa como você.',
};

export default function Page() {
  return <Match locale="pt" />;
}
