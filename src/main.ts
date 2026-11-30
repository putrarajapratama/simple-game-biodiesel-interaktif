import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { IdentityScene } from './scenes/IdentityScene';
import { LabWorldScene } from './scenes/LabWorldScene';
import { MenuScene } from './scenes/MenuScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 540,
  backgroundColor: '#0f172a',
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, IdentityScene, MenuScene, LabWorldScene],
};

new Phaser.Game(config);
