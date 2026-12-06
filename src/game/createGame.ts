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
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: which === 'hub' ? HubScene : ForestScene,
  });
}
