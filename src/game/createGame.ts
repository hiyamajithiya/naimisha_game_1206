import * as Phaser from 'phaser';
import { ForestScene } from './ForestScene';
import { HubScene } from './HubScene';
import { VIEW } from './map';

export function createGame(parent: HTMLElement, which: 'hub' | 'forest') {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW.w,
    height: VIEW.h,
    backgroundColor: '#183B32',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false },
    // ENVELOP: the 16:9 view always covers the whole stage; on wider or taller screens its edges are cropped, never letterboxed.
    scale: { mode: Phaser.Scale.ENVELOP, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: which === 'hub' ? HubScene : ForestScene,
  });
}
