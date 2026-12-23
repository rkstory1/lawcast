import React from 'react';
import { Composition } from 'remotion';
import { CastTest } from './film/CastTest';
import { Video } from './film/Video';
import TL from './timeline.json';

// Short = 1080x1920 (title, square panel, words under it). Long = 1920x1080 (the panel fills the frame). CastTest = the cast sheet.
const len = Math.ceil((TL as any).end * 30);
export const Root = () => <>
  <Composition id="Short" component={Video} durationInFrames={len} fps={30} width={1080} height={1920} />
  <Composition id="Long" component={Video} durationInFrames={len} fps={30} width={1920} height={1080} />
  <Composition id="CastTest" component={CastTest} durationInFrames={90} fps={30} width={1920} height={1080} />
</>;
