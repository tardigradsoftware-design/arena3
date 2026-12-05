import React from 'react';
import { Composition } from 'remotion';
import { ChatVideo, FPS, VIDEO_DURATION } from './video.jsx';

export const RemotionRoot = () => (
  <Composition
    id="WhatsAppChatShort"
    component={ChatVideo}
    durationInFrames={VIDEO_DURATION}
    fps={FPS}
    width={720}
    height={1280}
  />
);
