'use dom';

import { IS_DOM, useDOMImperativeHandle, type DOMImperativeFactory, type DOMProps } from 'expo/dom';
import { useEffect, useRef, useState, type Ref } from 'react';

import { createShrine } from './scene';

export type ShrineAct = 'diya' | 'phool' | 'jal' | 'ghanti' | 'aarti';
export type ShrineHandle = { perform: (act: string) => void };

type Props = {
  /** Painting to enshrine; leave empty for the shivling. */
  image?: string;
  /** The image is a transparent murti cut-out: stand it on the altar without a frame. */
  cutout?: boolean;
  /** Open with the lamps already burning (today's diya was offered). */
  lit?: boolean;
  onAction?: (act: string) => Promise<void> | void;
  onReady?: () => Promise<void> | void;
  onFail?: () => Promise<void> | void;
  ref?: Ref<ShrineHandle>;
  dom?: DOMProps;
};

/**
 * The 3D garbhagriha. Runs as a DOM component: inside a WebView on phones,
 * as a plain canvas on the web, with the same three.js code in both.
 */
export default function Shrine3D({ image, cutout, lit, onAction, onReady, onFail, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shrine = useRef<{ perform: (a: string) => void; dispose: () => void } | null>(null);
  const [failed, setFailed] = useState(false);
  // the scene is built once, so it calls back through refs that always hold the latest handlers
  const handlers = useRef({ onAction, onReady });
  useEffect(() => {
    handlers.current = { onAction, onReady };
  });

  useDOMImperativeHandle(
    ref as unknown as Ref<DOMImperativeFactory>,
    () => ({
      perform: (...args) => shrine.current?.perform(String(args[0])),
    }),
    [],
  );

  useEffect(() => {
    if (!canvas.current) return;
    if (IS_DOM) {
      // inside the WebView the page itself must fill the screen
      document.documentElement.style.height = '100%';
      document.body.style.cssText = 'margin:0;height:100%;background:#0b0302;overflow:hidden';
    }
    try {
      shrine.current = createShrine(canvas.current, {
        image,
        cutout,
        lit,
        onAction: (a: string) => handlers.current.onAction?.(a),
        onReady: () => handlers.current.onReady?.(),
      });
    } catch {
      requestAnimationFrame(() => setFailed(true));
      onFail?.();
    }
    return () => shrine.current?.dispose();
    // the scene is built once per deity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: '#0b0302', overflow: 'hidden' }}>
      <canvas ref={canvas} style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }} />
      {failed ? (
        <p style={{ position: 'absolute', left: 20, right: 20, top: '40%', color: '#F6E6CF', textAlign: 'center', fontSize: 18, fontFamily: 'system-ui' }}>
          इस फ़ोन पर 3D मंदिर नहीं चल पा रहा।
        </p>
      ) : null}
    </div>
  );
}
