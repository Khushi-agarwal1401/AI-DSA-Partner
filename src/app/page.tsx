'use client';

import { TutorWorkspace } from '@/components/TutorWorkspace';
import { Providers } from './providers';

export default function Home() {
  return (
    <Providers>
      <TutorWorkspace />
    </Providers>
  );
}