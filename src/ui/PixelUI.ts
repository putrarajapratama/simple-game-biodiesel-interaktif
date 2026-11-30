import Phaser from 'phaser';
import { gameState } from '../state/GameState';

class RetroSound {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTone(
    freq: number,
    duration = 0.08,
    type: OscillatorType = 'square',
    volume = 0.05,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  public click(): void {
    this.playTone(540, 0.05, 'square', 0.04);
  }

  public success(): void {
    this.playTone(523, 0.07, 'square', 0.05);
    setTimeout(() => this.playTone(659, 0.07, 'square', 0.05), 75);
    setTimeout(() => this.playTone(784, 0.14, 'square', 0.05), 150);
  }

  public error(): void {
    this.playTone(220, 0.12, 'sawtooth', 0.05);
    setTimeout(() => this.playTone(170, 0.18, 'sawtooth', 0.05), 120);
  }
}

export const sfx = new RetroSound();

export function createPixelButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  options?: {
    width?: number;
    height?: number;
    bgColor?: number;
    hoverColor?: number;
    borderColor?: number;
    fontSize?: string;
    disabled?: boolean;
    scrollFactor?: number;
    depth?: number;
  },
): Phaser.GameObjects.Container {
  const w = options?.width ?? 220;
  const h = options?.height ?? 44;
  const bg = options?.bgColor ?? 0x1e3a5f;
  const hover = options?.hoverColor ?? 0x2563eb;
  const border = options?.borderColor ?? 0x60a5fa;
  const fontSize = options?.fontSize ?? '14px';
  const sf = options?.scrollFactor ?? 1;
  const depth = options?.depth ?? 30;

  // Bind interactive hit area directly on the Rectangle so scrollFactor(0) is 100% accurate
  const rect = scene.add
    .rectangle(0, 0, w, h, bg)
    .setStrokeStyle(3, border)
    .setScrollFactor(sf);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: 'monospace',
      fontSize,
      color: '#f8fafc',
      fontStyle: 'bold',
    })
    .setOrigin(0.5)
    .setScrollFactor(sf);

  const container = scene.add
    .container(x, y, [rect, text])
    .setSize(w, h)
    .setDepth(depth)
    .setScrollFactor(sf);

  if (!options?.disabled) {
    rect.setInteractive({ useHandCursor: true });
    rect.on('pointerover', () => {
      rect.setFillStyle(hover);
      text.setScale(1.03);
    });
    rect.on('pointerout', () => {
      rect.setFillStyle(bg);
      text.setScale(1);
    });
    rect.on('pointerdown', () => {
      sfx.click();
      onClick();
    });
  } else {
    rect.setFillStyle(0x334155);
    rect.setStrokeStyle(2, 0x475569);
    text.setColor('#94a3b8');
  }

  return container;
}

export function drawLabBackground(scene: Phaser.Scene): void {
  const { width, height } = scene.scale;
  scene.add.tileSprite(width / 2, height / 2, width, height, 'lab_floor').setTint(0x334155);
}

export function createTopHUD(
  scene: Phaser.Scene,
  stageLabel: string,
  stepNumber: number,
  totalSteps = 5,
): { scoreText: Phaser.GameObjects.Text } {
  const { width } = scene.scale;

  scene.add
    .rectangle(width / 2, 24, width, 48, 0x090d16, 0.94)
    .setStrokeStyle(2, 0x38bdf8, 0.5)
    .setDepth(50)
    .setScrollFactor(0);

  scene.add
    .text(16, 14, `TAHAP ${stepNumber}/${totalSteps}: ${stageLabel}`, {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#38bdf8',
      fontStyle: 'bold',
    })
    .setDepth(51)
    .setScrollFactor(0);

  const scoreText = scene.add
    .text(width - 16, 14, `SKOR: ${gameState.data.score}`, {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#facc15',
      fontStyle: 'bold',
    })
    .setOrigin(1, 0)
    .setDepth(51)
    .setScrollFactor(0);

  return { scoreText };
}
