import Phaser from 'phaser';
import { generatePixelTextures } from '../assets/PixelSprites';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    generatePixelTextures(this);
    this.scene.start('IdentityScene');
  }
}
