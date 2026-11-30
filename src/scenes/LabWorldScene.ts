import Phaser from 'phaser';
import { getCarryTextureKey, getScientistTextureKey } from '../assets/PixelSprites';
import { CURRICULUM_STEPS } from '../data/CurriculumData';
import { CARRY_ITEM_LABELS, gameState } from '../state/GameState';
import { createPixelButton, sfx } from '../ui/PixelUI';
import { StationModal } from '../ui/StationModal';

interface LabStation {
  step: number;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  placedIcon?: Phaser.GameObjects.Image;
}

export class LabWorldScene extends Phaser.Scene {
  private readonly worldW = 1440;
  private readonly worldH = 900;

  private player!: Phaser.Physics.Arcade.Sprite;
  private playerLabel!: Phaser.GameObjects.Text;
  private playerClassLabel!: Phaser.GameObjects.Text;
  private playerCarryIcon!: Phaser.GameObjects.Image;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };

  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private stations: LabStation[] = [];
  private activeMarker!: Phaser.GameObjects.Image;
  private activeHalo!: Phaser.GameObjects.Rectangle;
  private interactPrompt!: Phaser.GameObjects.Text;
  private modal!: StationModal;

  private hudStepText!: Phaser.GameObjects.Text;
  private hudCarryText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private bottomHintText!: Phaser.GameObjects.Text;
  private interactBtn!: Phaser.GameObjects.Container;
  private nearestStation: LabStation | null = null;
  private finishObjects: Phaser.GameObjects.GameObject[] = [];
  private finishVisible = false;

  constructor() {
    super('LabWorldScene');
  }

  create(): void {
    this.stations = [];
    this.finishObjects = [];
    this.finishVisible = false;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);

    this.drawRoomsAndDecor();
    this.walls = this.physics.add.staticGroup();
    this.buildWalls();
    this.buildStations();

    // Player starts near Loker APD
    this.player = this.physics.add
      .sprite(205, 240, getScientistTextureKey(false, false, false))
      .setScale(1.45)
      .setDepth(20);
    this.player.setCollideWorldBounds(true);
    this.player.setSize(26, 22);
    this.player.setOffset(14, 42);

    this.physics.add.collider(this.player, this.walls);

    const displayName = gameState.data.playerName || 'Praktikan';
    const displayClass = gameState.data.playerClass || 'Kelas X SMK';

    this.playerLabel = this.add
      .text(205, 172, displayName, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#facc15',
        fontStyle: 'bold',
        backgroundColor: '#0f172a',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.playerClassLabel = this.add
      .text(205, 188, displayClass, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#e2e8f0',
        backgroundColor: '#1e293b',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.playerCarryIcon = this.add
      .image(235, 230, 'item_raw_oil_mix')
      .setScale(0.9)
      .setVisible(false)
      .setDepth(26);

    // Highlight halo around active table
    this.activeHalo = this.add
      .rectangle(160, 128, 175, 85, 0xfacc15, 0.14)
      .setStrokeStyle(3, 0xf97316)
      .setDepth(10);
    this.tweens.add({
      targets: this.activeHalo,
      alpha: { from: 0.25, to: 0.85 },
      duration: 650,
      yoyo: true,
      repeat: -1,
    });

    // Floating orange pointer
    this.activeMarker = this.add.image(160, 75, 'marker_arrow').setDepth(35);
    this.tweens.add({
      targets: this.activeMarker,
      y: '-=10',
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.interactPrompt = this.add
      .text(0, 0, '[E] INTERAKSI', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#0f172a',
        backgroundColor: '#facc15',
        fontStyle: 'bold',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(36)
      .setVisible(false);

    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
    }

    this.createHUD();
    this.modal = new StationModal(this, {
      onClose: () => {},
      onStateChanged: () => this.refreshVisualState(),
      onGameFinished: () => this.showFinalCertificate(),
    });

    this.refreshVisualState();
  }

  private drawRoomsAndDecor(): void {
    // Main lab floor
    this.add.tileSprite(this.worldW / 2, this.worldH / 2, this.worldW, this.worldH, 'lab_floor');
    // Test room floor
    this.add.tileSprite(1240, 680, 390, 410, 'test_floor');

    // Top wall dado band
    this.add.rectangle(this.worldW / 2, 68, this.worldW, 44, 0x94a3b8).setDepth(2);
    this.add.rectangle(this.worldW / 2, 88, this.worldW, 6, 0x475569).setDepth(2);

    // Safety stripe for test room entry
    this.add.rectangle(1052, 650, 16, 120, 0xfacc15, 0.9).setStrokeStyle(2, 0x1e293b).setDepth(4);

    // --- Room Labels ---
    const roomLabelStyle = { fontFamily: 'monospace', fontSize: '13px', color: '#0f172a', fontStyle: 'bold' };
    this.add.text(60, 54, 'AREA LOKER APD', roomLabelStyle).setDepth(3);
    this.add.text(380, 54, 'RUANG PRAKTIKUM BIODIESEL — MEJA 1 s/d 5', { ...roomLabelStyle, fontSize: '14px' }).setDepth(3);
    this.add.text(1080, 462, 'RUANG UJI KUALITAS LAB', { ...roomLabelStyle, color: '#0c4a6e' }).setDepth(3);

    // Entry hint sign
    this.add.text(1010, 650, 'MASUK\nRUANG UJI\n→', {
      fontFamily: 'monospace', fontSize: '11px', color: '#0369a1', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5).setDepth(5);

    // Whiteboard
    this.add.rectangle(600, 102, 260, 68, 0xf8fafc).setStrokeStyle(3, 0x334155).setDepth(5);
    this.add.text(600, 102, 'BIODIESEL 2 TAHAP\nMinyak + Methoxide(80%) → Reaksi 1\nSaring → Methoxide(20%) → Reaksi 2', {
      fontFamily: 'monospace', fontSize: '10px', color: '#0f172a', align: 'center',
    }).setOrigin(0.5).setDepth(6);

    // Easter Egg Plaque on the lab wall (Kelompok 9)
    const eggNote = this.add.rectangle(802, 102, 122, 62, 0xfef08a)
      .setStrokeStyle(2, 0xca8a04)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });
    this.add.circle(802, 74, 4, 0xef4444).setDepth(7); // pushpin
    this.add.text(802, 103, '★ KELOMPOK 9 ★\nPutra Raja P.\nCello Saputra\nChaikal Arda A.', {
      fontFamily: 'monospace', fontSize: '8px', color: '#713f12', fontStyle: 'bold', align: 'center', lineSpacing: 2,
    }).setOrigin(0.5).setDepth(6);
    eggNote.on('pointerdown', () => {
      sfx.success();
      this.bottomHintText.setText('★ EASTER EGG! Game oleh Kelompok 9: Putra Raja Pratama, Cello Saputra, Chaikal Arda Ananta.');
    });

    // Chemical Cabinets & Wall Props
    this.add.image(910, 102, 'decor_cabinet').setScale(1.45).setDepth(5);
    this.add.image(1010, 102, 'decor_cabinet').setScale(1.45).setDepth(5);
    this.add.image(400, 95, 'decor_hazard').setScale(1.25).setDepth(5);
    this.add.image(1125, 95, 'decor_extinguisher').setScale(1.35).setDepth(5);

    // Safety Poster
    this.add.rectangle(1280, 98, 155, 56, 0xfef9c3).setStrokeStyle(2, 0xca8a04).setDepth(5);
    this.add.text(1280, 98, '⚠ UTAMAKAN K3!\nWajib APD Lengkap\nSNI 7182:2015', {
      fontFamily: 'monospace', fontSize: '10px', color: '#713f12', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5).setDepth(6);

    // Step flow diagram on left wall
    this.add.rectangle(90, 500, 150, 320, 0x1e293b, 0.9).setStrokeStyle(2, 0x38bdf8).setDepth(5);
    this.add.text(90, 356, 'ALUR\nPRAKTIKUM', {
      fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5).setDepth(6);
    const steps = ['0.APD', '1.Persiapan', '2.Trans.1(80%)', '3.Penyaringan', '4.Trans.2(20%)', '5.Cuci+Kering', '6.Uji Lab'];
    steps.forEach((s, i) => {
      this.add.text(90, 382 + i * 40, s, {
        fontFamily: 'monospace', fontSize: '10px', color: i < 2 ? '#facc15' : '#94a3b8', align: 'center',
      }).setOrigin(0.5).setDepth(6);
      if (i < steps.length - 1) {
        this.add.text(90, 406 + i * 40, '↓', { fontFamily: 'monospace', fontSize: '12px', color: '#475569' }).setOrigin(0.5).setDepth(6);
      }
    });

    // Decorative lab sink
    this.add.rectangle(1385, 230, 74, 48, 0xe2e8f0).setStrokeStyle(3, 0x475569).setDepth(8);
    this.add.rectangle(1385, 230, 52, 30, 0x94a3b8).setStrokeStyle(2, 0x64748b).setDepth(9);
    this.add.text(1385, 262, 'WASTAFEL', { fontFamily: 'monospace', fontSize: '10px', color: '#1e293b' }).setOrigin(0.5).setDepth(9);

    // Decorative plants
    [{ x: 180, y: 820 }, { x: 870, y: 820 }, { x: 1400, y: 820 }, { x: 1400, y: 400 }].forEach((p) => {
      this.add.rectangle(p.x, p.y + 10, 24, 18, 0x9a3412).setStrokeStyle(2, 0x111827).setDepth(8);
      this.add.circle(p.x, p.y - 4, 14, 0x16a34a).setStrokeStyle(2, 0x14532d).setDepth(9);
      this.add.circle(p.x - 5, p.y - 8, 8, 0x22c55e).setDepth(9);
    });

    // Test room wall props
    this.add.image(1120, 490, 'decor_cabinet').setScale(1.35).setDepth(5);
    this.add.image(1340, 490, 'decor_hazard').setScale(1.2).setDepth(5);
    this.add.image(1410, 490, 'decor_extinguisher').setScale(1.35).setDepth(5);
  }

  private addWallRect(x: number, y: number, w: number, h: number): void {
    const rect = this.add.rectangle(x, y, w, h, 0x334155).setStrokeStyle(2, 0x1e293b).setDepth(10);
    this.physics.add.existing(rect, true);
    this.walls.add(rect);
  }

  private buildWalls(): void {
    this.addWallRect(this.worldW / 2, 24, this.worldW, 48);
    this.addWallRect(this.worldW / 2, this.worldH - 24, this.worldW, 48);
    this.addWallRect(16, this.worldH / 2, 32, this.worldH);
    this.addWallRect(this.worldW - 16, this.worldH / 2, 32, this.worldH);

    // Divider between APD area and main lab
    this.addWallRect(295, 400, 26, 480);

    // Test room divider wall with doorway at y=600..720
    this.addWallRect(1052, 468, 490, 26);
    this.addWallRect(1052, 540, 26, 140);  // top part
    this.addWallRect(1052, 780, 26, 240);  // bottom part
  }

  private buildTable(
    step: number,
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color: number,
    stripColor: number,
    props: Array<{ key: string; dx: number; dy: number; scale?: number; anim?: string }>,
    itemKey: string,
    stepLabel: string,
  ): void {
    // Table legs
    this.add.rectangle(x - w / 2 + 14, y + h / 2 + 8, 10, 16, 0x64748b).setStrokeStyle(2, 0x1e293b).setDepth(10);
    this.add.rectangle(x + w / 2 - 14, y + h / 2 + 8, 10, 16, 0x64748b).setStrokeStyle(2, 0x1e293b).setDepth(10);

    // Table body with colored top strip
    const table = this.add.rectangle(x, y, w, h, 0xf1f5f9).setStrokeStyle(3, 0x334155).setDepth(11);
    this.add.rectangle(x, y - h / 2 + 8, w, 14, color).setStrokeStyle(1, stripColor).setDepth(12);
    this.physics.add.existing(table, true);
    this.walls.add(table);

    // Step label badge on table strip
    this.add.text(x, y - h / 2 + 8, stepLabel, {
      fontFamily: 'monospace', fontSize: '10px', color: '#fff', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(13);

    // Equipment sprites
    props.forEach((p) => {
      if (p.anim) {
        const spr = this.add.sprite(x + p.dx, y + p.dy, p.key).setScale(p.scale ?? 1).setDepth(12);
        spr.play(p.anim);
      } else {
        this.add.image(x + p.dx, y + p.dy, p.key).setScale(p.scale ?? 1).setDepth(12);
      }
    });

    // Name label
    this.add.text(x, y + h / 2 - 12, name, {
      fontFamily: 'monospace', fontSize: '10px', color: '#0f172a',
      backgroundColor: '#e2e8f0', fontStyle: 'bold', padding: { x: 4, y: 1 },
    }).setOrigin(0.5).setDepth(13);

    // Stools
    [-55, 0, 55].forEach((dx) => {
      this.add.circle(x + dx, y + h / 2 + 28, 11, 0x1e293b).setStrokeStyle(2, 0x475569).setDepth(9);
    });

    // Placed item icon
    const placedIcon = this.add
      .image(x + w / 2 - 22, y - h / 2 + 24, itemKey)
      .setScale(0.9)
      .setVisible(false)
      .setDepth(14);

    this.stations.push({ step, name, x, y, w, h, placedIcon });
  }

  private buildStations(): void {
    // === STATION 0: APD LOCKER ===
    this.add.image(160, 128, 'prop_locker').setScale(1.4).setDepth(11);
    const lockerCollider = this.add.rectangle(160, 128, 160, 62, 0x000000, 0).setDepth(11);
    this.physics.add.existing(lockerCollider, true);
    this.walls.add(lockerCollider);
    this.add.text(160, 174, 'APD & LOKER KESELAMATAN', {
      fontFamily: 'monospace', fontSize: '10px', color: '#0f172a',
      backgroundColor: '#e2e8f0', fontStyle: 'bold', padding: { x: 4, y: 1 },
    }).setOrigin(0.5).setDepth(12);
    this.stations.push({ step: 0, name: 'LOKER APD', x: 160, y: 128, w: 165, h: 64 });

    // ============================================================
    // MAIN LAB — 5 tables in a 3-2 grid layout
    // ============================================================

    // Row 1: Meja 1 (Persiapan), Meja 2 (Trans.1), Meja 3 (Penyaringan)
    this.buildTable(
      1, 'I. PERSIAPAN BAHAN', 430, 290, 230, 78, 0x0369a1, 0x38bdf8,
      [
        { key: 'equip_jelantah', dx: -86, dy: -12, scale: 1.0 },
        { key: 'equip_koh', dx: -48, dy: -12, scale: 0.95 },
        { key: 'equip_methanol', dx: -10, dy: -12, scale: 0.95 },
        { key: 'equip_scale', dx: 42, dy: -12, scale: 1.05 },
        { key: 'equip_beaker', dx: 90, dy: -10, scale: 0.9 },
      ],
      'item_raw_oil_mix', 'MEJA 1',
    );

    this.buildTable(
      2, 'II. TRANS. TAHAP 1 (80%)', 740, 290, 240, 78, 0xc2410c, 0xf97316,
      [
        { key: 'equip_three_neck', dx: -78, dy: -14, scale: 1.05 },
        { key: 'equip_water_pump', dx: -24, dy: -8, scale: 0.95 },
        { key: 'equip_stirrer', dx: 30, dy: -12, scale: 1.0 },
        { key: 'equip_thermometer', dx: 76, dy: -12, scale: 0.9 },
        { key: 'equip_bunsen_0', dx: 102, dy: -12, scale: 0.85, anim: 'bunsen_flame' },
      ],
      'item_reacted1', 'MEJA 2',
    );

    this.buildTable(
      3, 'III. PENYARINGAN', 1010, 290, 210, 78, 0x7c3aed, 0xa78bfa,
      [
        { key: 'equip_separator', dx: -58, dy: -14, scale: 1.1 },
        { key: 'equip_pipet', dx: 2, dy: -10, scale: 0.95 },
        { key: 'equip_beaker', dx: 58, dy: -10, scale: 1.0 },
      ],
      'item_filtered', 'MEJA 3',
    );

    // Row 2: Meja 4 (Trans.2 + Pisah Gliserol), Meja 5 (Cuci+Kering)
    this.buildTable(
      4, 'IV. TRANS. TAHAP 2 (20%) + PISAH', 560, 560, 260, 78, 0x92400e, 0xf59e0b,
      [
        { key: 'equip_three_neck', dx: -88, dy: -14, scale: 1.05 },
        { key: 'equip_stirrer', dx: -30, dy: -12, scale: 1.0 },
        { key: 'equip_separator', dx: 30, dy: -14, scale: 1.1 },
        { key: 'equip_bunsen_0', dx: 90, dy: -12, scale: 0.85, anim: 'bunsen_flame' },
      ],
      'item_raw_biodiesel', 'MEJA 4',
    );

    this.buildTable(
      5, 'V. PENCUCIAN & PENGERINGAN', 870, 560, 240, 78, 0x065f46, 0x34d399,
      [
        { key: 'equip_wash_bottle', dx: -88, dy: -12, scale: 1.0 },
        { key: 'equip_lakmus', dx: -44, dy: -8, scale: 0.9 },
        { key: 'equip_stirrer', dx: 10, dy: -12, scale: 1.0 },
        { key: 'equip_bunsen_0', dx: 60, dy: -12, scale: 0.85, anim: 'bunsen_flame' },
        { key: 'equip_b100', dx: 98, dy: -12, scale: 1.0 },
      ],
      'item_ready_biodiesel', 'MEJA 5',
    );

    // === STATION 6: RUANG UJI LAB ===
    this.buildTable(
      6, 'MEJA UJI KUALITAS (SNI)', 1240, 680, 220, 82, 0x1e3a5f, 0x60a5fa,
      [
        { key: 'equip_test_rack', dx: -58, dy: -12, scale: 1.1 },
        { key: 'equip_lakmus', dx: 2, dy: -10, scale: 0.95 },
        { key: 'equip_b100', dx: 56, dy: -12, scale: 1.05 },
      ],
      'item_report', 'MEJA UJI',
    );
  }

  private createHUD(): void {
    const { width, height } = this.scale;

    this.add
      .rectangle(width / 2, 24, width, 48, 0x090d16, 0.94)
      .setStrokeStyle(2, 0x38bdf8, 0.5)
      .setScrollFactor(0)
      .setDepth(100);

    this.hudStepText = this.add
      .text(14, 12, 'LANGKAH 0/6', {
        fontFamily: 'monospace', fontSize: '13px', color: '#38bdf8', fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(101);

    this.hudCarryText = this.add
      .text(300, 12, 'DIBAWA: Kosong', {
        fontFamily: 'monospace', fontSize: '12px', color: '#facc15',
      })
      .setScrollFactor(0)
      .setDepth(101);

    this.hudScoreText = this.add
      .text(width - 185, 12, 'SKOR: 0', {
        fontFamily: 'monospace', fontSize: '13px', color: '#4ade80', fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(101);

    createPixelButton(
      this, width - 80, 24, '[?] PANDUAN',
      () => { if (!this.modal.isOpen() && !this.finishVisible) this.modal.openFlowGuide(); },
      { width: 128, height: 30, bgColor: 0x1e3a5f, borderColor: 0x60a5fa, fontSize: '11px', scrollFactor: 0, depth: 102 },
    );

    this.add
      .rectangle(width / 2, height - 28, width, 56, 0x090d16, 0.94)
      .setStrokeStyle(2, 0x475569)
      .setScrollFactor(0)
      .setDepth(100);

    this.bottomHintText = this.add
      .text(16, height - 40, '', {
        fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0', wordWrap: { width: width - 220 },
      })
      .setScrollFactor(0)
      .setDepth(101);

    this.interactBtn = createPixelButton(
      this, width - 90, height - 28, '[E] INTERAKSI',
      () => this.tryInteractNearest(),
      { width: 150, height: 36, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 102 },
    );
  }

  private refreshVisualState(): void {
    const { labCoat, gloves, goggles } = gameState.data.apd;
    this.player.setTexture(getScientistTextureKey(labCoat, gloves, goggles));

    const carryTex = getCarryTextureKey(gameState.data.carrying);
    if (carryTex && gameState.data.carrying) {
      this.playerCarryIcon.setTexture(carryTex).setVisible(true);
      this.hudCarryText.setText(`DIBAWA: ${CARRY_ITEM_LABELS[gameState.data.carrying]}`);
    } else {
      this.playerCarryIcon.setVisible(false);
      this.hudCarryText.setText('DIBAWA: Kosong');
    }

    this.hudScoreText.setText(`SKOR: ${gameState.data.score}`);

    const stepIdx = Math.min(gameState.data.step, CURRICULUM_STEPS.length - 1);
    const guide = CURRICULUM_STEPS[stepIdx];
    this.hudStepText.setText(`LANGKAH ${gameState.data.step}/6 — ${guide.shortTitle}`);

    if (gameState.data.step < 7) {
      this.bottomHintText.setText(`▶ ${guide.taskHint}`);
      const targetStation = this.stations.find((s) => s.step === gameState.data.step);
      if (targetStation) {
        this.activeHalo.setPosition(targetStation.x, targetStation.y).setSize(targetStation.w + 16, targetStation.h + 16).setVisible(true);
        this.activeMarker.setPosition(targetStation.x, targetStation.y - targetStation.h / 2 - 28).setVisible(true);
      }
    } else {
      this.activeHalo.setVisible(false);
      this.activeMarker.setVisible(false);
      this.bottomHintText.setText('Praktikum selesai! Sertifikat Biodiesel B100 telah diterima. Selamat!');
    }

    this.stations.forEach((st) => {
      if (!st.placedIcon) return;
      const isPlaced = Boolean(gameState.data.placedAtStep[st.step]) && !gameState.data.completedStep[st.step];
      st.placedIcon.setVisible(isPlaced);
    });
  }

  update(): void {
    if (this.modal.isOpen() || this.finishVisible) {
      this.player.setVelocity(0, 0);
      this.player.anims.stop();
      return;
    }

    const speed = 230;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.keys.a.isDown) vx = -speed;
    else if (this.cursors.right.isDown || this.keys.d.isDown) vx = speed;

    if (this.cursors.up.isDown || this.keys.w.isDown) vy = -speed;
    else if (this.cursors.down.isDown || this.keys.s.isDown) vy = speed;

    if (vx !== 0 && vy !== 0) { vx *= 0.7071; vy *= 0.7071; }

    this.player.setVelocity(vx, vy);

    const hasAPD = gameState.isAPDComplete();
    if (vx !== 0 || vy !== 0) {
      if (vx < 0) this.player.setFlipX(true);
      else if (vx > 0) this.player.setFlipX(false);
      this.player.play(hasAPD ? 'walk_hazmat' : 'walk_student', true);
    } else {
      this.player.anims.stop();
      this.player.setTexture(hasAPD ? 'hazmat_0' : 'student_0');
    }

    this.playerLabel.setPosition(this.player.x, this.player.y - 68);
    this.playerClassLabel.setPosition(this.player.x, this.player.y - 52);
    this.playerCarryIcon.setPosition(this.player.x + (this.player.flipX ? -26 : 26), this.player.y - 4);

    this.nearestStation = null;
    let bestDist = 135;
    for (const st of this.stations) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, st.x, st.y);
      if (d < bestDist) { bestDist = d; this.nearestStation = st; }
    }

    if (this.nearestStation) {
      this.interactPrompt
        .setPosition(this.nearestStation.x, this.nearestStation.y + this.nearestStation.h / 2 + 20)
        .setVisible(true);
      this.interactBtn.setAlpha(1);
    } else {
      this.interactPrompt.setVisible(false);
      this.interactBtn.setAlpha(0.45);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.e) || Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.tryInteractNearest();
    }
  }

  private tryInteractNearest(): void {
    if (this.modal.isOpen() || this.finishVisible || !this.nearestStation) return;

    const targetStep = this.nearestStation.step;
    const currentStep = gameState.data.step;

    if (targetStep > currentStep) {
      sfx.error();
      const needed = CURRICULUM_STEPS[currentStep];
      this.bottomHintText.setText(`BELUM! Selesaikan dulu: ${needed.shortTitle}.`);
      return;
    }

    if (targetStep < currentStep && gameState.data.completedStep[targetStep]) {
      sfx.click();
      this.bottomHintText.setText(`${this.nearestStation.name} sudah selesai ✓. Lanjut ke ${CURRICULUM_STEPS[currentStep].shortTitle}!`);
      return;
    }

    sfx.click();
    this.modal.openStation(targetStep);
  }

  private showFinalCertificate(): void {
    const { width, height } = this.scale;
    this.finishObjects.forEach((o) => o.destroy());
    this.finishObjects = [];
    this.finishVisible = true;

    const backdrop = this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.84).setScrollFactor(0).setDepth(250).setInteractive();
    const card = this.add.rectangle(width / 2, height / 2, 640, 425, 0x0f172a).setStrokeStyle(4, 0x4ade80).setScrollFactor(0).setDepth(251);

    const titleTxt = this.add.text(width / 2, height / 2 - 172, '🏆 SERTIFIKAT PRAKTIKUM BIODIESEL 🏆', {
      fontFamily: 'monospace', fontSize: '18px', color: '#facc15', fontStyle: 'bold',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(252);

    const subtitleTxt = this.add.text(width / 2, height / 2 - 142, 'Pembuatan Biodiesel Dua Tahap dari Minyak Jelantah', {
      fontFamily: 'monospace', fontSize: '12px', color: '#94a3b8',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(252);

    const summary = this.add.text(width / 2, height / 2 - 36, [
      `Nama Praktikan : ${gameState.data.playerName || 'Praktikan'}`,
      `Kelas          : ${gameState.data.playerClass || '-'}`,
      `Status         : LULUS STANDAR SNI 7182:2015`,
      `Skor Akhir     : ${gameState.data.score} poin`,
      `Kesalahan Lab  : ${gameState.data.mistakes}x`,
      `Konversi Thn 1 : 80% Methoxide (Reaksi Utama)`,
      `Konversi Thn 2 : 20% Methoxide (Konversi Lanjut)`,
      `Viskositas     : ${gameState.data.viscosityValue} cSt | pH: ${gameState.data.finalPh} | Titik Nyala: ${gameState.data.flashPointValue}°C`,
    ].join('\n'), {
      fontFamily: 'monospace', fontSize: '13px', color: '#e2e8f0', lineSpacing: 7,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(252);

    const replayBtn = createPixelButton(
      this, width / 2, height / 2 + 124, 'ULANGI PRAKTIKUM',
      () => this.scene.start('MenuScene'),
      { width: 240, height: 42, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, scrollFactor: 0, depth: 253 },
    );

    const creditTxt = this.add.text(
      width / 2,
      height / 2 + 178,
      'Dibuat oleh Kelompok 9: Putra Raja Pratama • Cello Saputra • Chaikal Arda Ananta',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15' },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(252);

    this.finishObjects.push(backdrop, card, titleTxt, subtitleTxt, summary, replayBtn, creditTxt);
  }
}
