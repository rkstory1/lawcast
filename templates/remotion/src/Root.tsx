import React from 'react';
import { Composition } from 'remotion';
import { CastTest } from './film/CastTest';
import { Video } from './film/Video';
import { FaceTest, HairTest, HandTest, PenTest, PoseTest, ShopTest } from './engine/PoseTest';
import TL from './timeline.json';

// Short = 1080x1920 (title, square panel, words under it). Long = 1920x1080 (the panel fills the frame). CastTest = the cast sheet.
const len = Math.ceil((TL as any).end * 30);
export const Root = () => <>
  <Composition id="Short" component={Video} durationInFrames={len} fps={30} width={1080} height={1920} defaultProps={{ layers: 3, clean: false }} />
  <Composition id="Long" component={Video} durationInFrames={len} fps={30} width={1920} height={1080} defaultProps={{ layers: 3, clean: false }} />
  <Composition id="CastTest" component={CastTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="FaceTest" component={FaceTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="HairTest" component={HairTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="HandTest" component={HandTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="PenTest" component={PenTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="PoseTest" component={PoseTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="ShopTest" component={ShopTest} durationInFrames={90} fps={30} width={1920} height={1080} />
</>;
