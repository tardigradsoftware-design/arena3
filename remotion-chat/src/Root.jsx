import React from 'react';
import { Composition } from 'remotion';
import { ChatVideo, FPS, VIDEO_DURATION } from './video.jsx';
import bankaStory from './banka-story.json';
import santajStory from './santaj-story.json';
import maasStory from './maas-story.json';
import dugunStory from './dugun-story.json';
import yatirimStory from './yatirim-story.json';
import patronStory from './patron-story.json';
import yapayzekaStory from './yapayzeka-story.json';

const sampleStory = {
  fps: FPS,
  durationInFrames: 180,
  messages: [
    {id: 's01', startFrame: 12, side: 'out', time: '03:14', text: 'Oğlum, telefonumdan gece saat üçte birisi mesaj atmış!', sender: 'Mert'},
    {id: 's02', startFrame: 72, side: 'in', time: '03:14', text: 'Kime atmış?', sender: 'Ali'},
    {id: 's03', startFrame: 108, side: 'out', time: '03:14', text: 'Eski sevgilime... Üstelik seni özledim yazmış!', sender: 'Mert'},
  ],
};

export const RemotionRoot = () => (
  <>
    <Composition
      id="MertAliPhoneShort"
      component={ChatVideo}
      durationInFrames={VIDEO_DURATION}
      fps={FPS}
      width={720}
      height={1280}
    />
    <Composition
      id="MertAliSample"
      component={ChatVideo}
      durationInFrames={sampleStory.durationInFrames}
      fps={FPS}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: sampleStory, uiSounds: true, contactName: 'Ali'}}
    />
    <Composition
      id="BankaSirriShort"
      component={ChatVideo}
      durationInFrames={bankaStory.durationInFrames}
      fps={bankaStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: bankaStory, uiSounds: true, contactName: bankaStory.contactName}}
    />
    <Composition
      id="SantajTersKoseShort"
      component={ChatVideo}
      durationInFrames={santajStory.durationInFrames}
      fps={santajStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: santajStory, uiSounds: true, contactName: santajStory.contactName}}
    />
    <Composition
      id="MaasParaBiriktirmeShort"
      component={ChatVideo}
      durationInFrames={maasStory.durationInFrames}
      fps={maasStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: maasStory, uiSounds: true, contactName: maasStory.contactName}}
    />
    <Composition
      id="EskiSevgiliDugunShort"
      component={ChatVideo}
      durationInFrames={dugunStory.durationInFrames}
      fps={dugunStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: dugunStory, uiSounds: true, contactName: dugunStory.contactName}}
    />
    <Composition
      id="YatirimciMertoShort"
      component={ChatVideo}
      durationInFrames={yatirimStory.durationInFrames}
      fps={yatirimStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: yatirimStory, uiSounds: true, contactName: yatirimStory.contactName}}
    />
    <Composition
      id="PatronIstenCikaramazShort"
      component={ChatVideo}
      durationInFrames={patronStory.durationInFrames}
      fps={patronStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: patronStory, uiSounds: true, contactName: patronStory.contactName}}
    />
    <Composition
      id="YapayZekaSevgiliShort"
      component={ChatVideo}
      durationInFrames={yapayzekaStory.durationInFrames}
      fps={yapayzekaStory.fps}
      width={720}
      height={1280}
      defaultProps={{dialogueSrc: null, storyData: yapayzekaStory, uiSounds: true, contactName: yapayzekaStory.contactName}}
    />
  </>
);
