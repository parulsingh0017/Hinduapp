import { useState } from 'react';
import type { Mode } from '../../engine/types';
import { PickDeck } from '../../ui/PickDeck';

/** Opens straight on a card. Everything else is one tap away. */
export default function Swipe() {
  const [mode, setMode] = useState<Mode>('dine_in');
  return <PickDeck key={mode} mode={mode} onMode={setMode} tabs />;
}
