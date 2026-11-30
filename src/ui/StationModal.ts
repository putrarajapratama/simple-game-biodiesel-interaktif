import Phaser from 'phaser';
import { getScientistTextureKey } from '../assets/PixelSprites';
import { CURRICULUM_STEPS } from '../data/CurriculumData';
import { gameState } from '../state/GameState';
import { createPixelButton, sfx } from './PixelUI';

export interface ModalCallbacks {
  onClose: () => void;
  onStateChanged: () => void;
  onGameFinished: () => void;
}

export class StationModal {
  private scene: Phaser.Scene;
  private callbacks: ModalCallbacks;
  private uiObjects: Phaser.GameObjects.GameObject[] = [];
  private activeTimer?: Phaser.Time.TimerEvent;
  private openFlag = false;

  constructor(scene: Phaser.Scene, callbacks: ModalCallbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
  }

  public isOpen(): boolean {
    return this.openFlag;
  }

  private clearTimer(): void {
    if (this.activeTimer) {
      this.activeTimer.remove(false);
      this.activeTimer = undefined;
    }
  }

  private clearUI(): void {
    this.clearTimer();
    this.uiObjects.forEach((obj) => obj.destroy());
    this.uiObjects = [];
  }

  public close(): void {
    this.clearUI();
    this.openFlag = false;
    this.callbacks.onClose();
  }

  private track<T extends Phaser.GameObjects.GameObject>(obj: T, depth = 202): T {
    if ('setScrollFactor' in obj && typeof (obj as unknown as { setScrollFactor: (x: number) => void }).setScrollFactor === 'function') {
      (obj as unknown as { setScrollFactor: (x: number) => void }).setScrollFactor(0);
    }
    if ('setDepth' in obj && typeof (obj as unknown as { setDepth: (d: number) => void }).setDepth === 'function') {
      (obj as unknown as { setDepth: (d: number) => void }).setDepth(depth);
    }
    this.uiObjects.push(obj);
    return obj;
  }

  private buildShell(title: string, subtitle: string, width = 860, height = 475): { cx: number; cy: number } {
    this.clearUI();
    this.openFlag = true;

    const { width: sw, height: sh } = this.scene.scale;
    const cx = sw / 2;
    const cy = sh / 2;

    this.track(this.scene.add.rectangle(cx, cy, sw, sh, 0x020617, 0.84).setInteractive(), 200);
    this.track(this.scene.add.rectangle(cx, cy, width, height, 0x0f172a, 0.98).setStrokeStyle(4, 0x38bdf8), 201);

    this.track(
      this.scene.add.text(cx - width / 2 + 24, cy - height / 2 + 16, title, {
        fontFamily: 'monospace', fontSize: '16px', color: '#facc15', fontStyle: 'bold',
      }),
      202,
    );
    this.track(
      this.scene.add.text(cx - width / 2 + 24, cy - height / 2 + 39, subtitle, {
        fontFamily: 'monospace', fontSize: '11px', color: '#94a3b8', wordWrap: { width: width - 130 },
      }),
      202,
    );

    this.track(
      createPixelButton(
        this.scene, cx + width / 2 - 48, cy - height / 2 + 28, 'TUTUP',
        () => this.close(),
        { width: 74, height: 30, bgColor: 0x7f1d1d, hoverColor: 0xb91c1c, borderColor: 0xf87171, fontSize: '11px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );

    return { cx, cy };
  }

  private addWhyBox(x: number, y: number, stepIdx: number, w = 285, h = 340): void {
    const guide = CURRICULUM_STEPS[stepIdx];
    this.track(this.scene.add.rectangle(x, y, w, h, 0x1e293b, 0.96).setStrokeStyle(2, 0x22c55e), 202);
    this.track(
      this.scene.add.text(x - w / 2 + 12, y - h / 2 + 12, `JELAJAH KRITIS:\n${guide.whyTitle}`, {
        fontFamily: 'monospace', fontSize: '11px', color: '#4ade80', fontStyle: 'bold', wordWrap: { width: w - 24 },
      }),
      203,
    );
    this.track(
      this.scene.add.text(
        x - w / 2 + 12, y - h / 2 + 50,
        guide.whyPoints.map((p) => `• ${p}`).join('\n\n'),
        { fontFamily: 'monospace', fontSize: '10px', color: '#e2e8f0', wordWrap: { width: w - 24 }, lineSpacing: 2 },
      ),
      203,
    );
  }

  private createHoldButton(
    x: number, y: number, label: string,
    onHoldTick: () => void, onRelease: () => void,
    options?: { width?: number; height?: number; bgColor?: number; borderColor?: number; fontSize?: string },
  ): Phaser.GameObjects.Text {
    const w = options?.width ?? 230;
    const h = options?.height ?? 38;
    const bg = options?.bgColor ?? 0x1d4ed8;
    const border = options?.borderColor ?? 0x60a5fa;

    const rect = this.track(
      this.scene.add.rectangle(x, y, w, h, bg).setStrokeStyle(3, border).setInteractive({ useHandCursor: true }),
      205,
    );
    const txt = this.track(
      this.scene.add.text(x, y, label, {
        fontFamily: 'monospace', fontSize: options?.fontSize ?? '11px', color: '#f8fafc', fontStyle: 'bold',
      }).setOrigin(0.5),
      206,
    );

    let holding = false;
    let holdTimer: Phaser.Time.TimerEvent | undefined;

    const stopHold = () => {
      if (!holding) return;
      holding = false;
      rect.setFillStyle(bg);
      if (holdTimer) { holdTimer.remove(false); holdTimer = undefined; }
      onRelease();
    };

    rect.on('pointerdown', () => {
      holding = true;
      rect.setFillStyle(0x2563eb);
      onHoldTick();
      holdTimer = this.scene.time.addEvent({ delay: 75, loop: true, callback: () => { if (holding) onHoldTick(); } });
    });
    rect.on('pointerup', stopHold);
    rect.on('pointerout', stopHold);
    return txt;
  }

  public openFlowGuide(): void {
    const { cx, cy } = this.buildShell(
      'PANDUAN ALUR PRAKTIKUM BIODIESEL 2 TAHAP',
      'Ikuti 7 langkah berurutan dari APD hingga Uji Lab SNI',
    );

    CURRICULUM_STEPS.forEach((g, idx) => {
      const y = cy - 155 + idx * 50;
      const done = gameState.data.completedStep[g.step];
      const active = gameState.data.step === g.step;
      const color = done ? '#4ade80' : active ? '#facc15' : '#94a3b8';
      const prefix = done ? '[✓]' : active ? '[▶]' : '[ ]';

      this.track(this.scene.add.text(cx - 400, y, `${prefix} ${g.shortTitle}`, {
        fontFamily: 'monospace', fontSize: '12px', color, fontStyle: 'bold',
      }), 203);
      this.track(this.scene.add.text(cx - 400, y + 16, `    ${g.taskHint}`, {
        fontFamily: 'monospace', fontSize: '10px', color: '#cbd5e1', wordWrap: { width: 790 },
      }), 203);
    });
  }

  public openStation(stationStep: number): void {
    switch (stationStep) {
      case 0: this.openAPDModal(); break;
      case 1: this.openPrepModal(); break;
      case 2: this.openTrans1Modal(); break;
      case 3: this.openFilterModal(); break;
      case 4: this.openTrans2Modal(); break;
      case 5: this.openWashDryModal(); break;
      case 6: this.openLabTestModal(); break;
    }
  }

  // =========================================================================
  // STEP 0: DRAG & DROP APD
  // =========================================================================
  private openAPDModal(): void {
    const { cx, cy } = this.buildShell(
      'LANGKAH 0: LOKER APD KESELAMATAN',
      'Seret (Drag) perlengkapan APD ke siswa SMK atau klik kartu hingga lengkap!',
    );
    this.addWhyBox(cx + 260, cy + 16, 0);

    const { labCoat, gloves, goggles } = gameState.data.apd;
    const dropZone = this.track(this.scene.add.rectangle(cx - 320, cy + 10, 148, 225, 0x1e293b).setStrokeStyle(3, 0x38bdf8), 202);
    const charSprite = this.track(
      this.scene.add.sprite(cx - 320, cy + 4, getScientistTextureKey(labCoat, gloves, goggles)).setScale(2.5),
      203,
    );
    charSprite.play(gameState.isAPDComplete() ? 'walk_hazmat' : 'walk_student');

    this.track(this.scene.add.text(cx - 320, cy + 100, gameState.isAPDComplete() ? 'HAZMAT APD ✓' : 'SISWA SMK', {
      fontFamily: 'monospace', fontSize: '12px', color: gameState.isAPDComplete() ? '#4ade80' : '#facc15', fontStyle: 'bold',
    }).setOrigin(0.5), 203);

    const items: Array<{ key: 'labCoat' | 'gloves' | 'goggles'; label: string; icon: string }> = [
      { key: 'labCoat', label: 'Jas Lab', icon: 'icon_coat' },
      { key: 'gloves', label: 'Sarung Tangan', icon: 'icon_gloves' },
      { key: 'goggles', label: 'Kacamata Safety', icon: 'icon_goggles' },
    ];

    const equipItem = (key: 'labCoat' | 'gloves' | 'goggles') => {
      if (gameState.data.apd[key]) return;
      gameState.data.apd[key] = true;
      gameState.addScore(20);
      sfx.success();
      if (gameState.isAPDComplete()) {
        gameState.data.completedStep[0] = true;
        gameState.data.step = 1;
      }
      this.callbacks.onStateChanged();
      this.openAPDModal();
    };

    items.forEach((item, i) => {
      const y = cy - 68 + i * 74;
      const equipped = gameState.data.apd[item.key];
      const card = this.track(
        this.scene.add.rectangle(cx - 105, y, 215, 60, equipped ? 0x14532d : 0x1e293b)
          .setStrokeStyle(2, equipped ? 0x4ade80 : 0x64748b),
        202,
      );
      const icon = this.track(this.scene.add.image(cx - 175, y, item.icon).setScale(1.05), 206);
      this.track(this.scene.add.text(cx - 135, y - 12, item.label, { fontFamily: 'monospace', fontSize: '12px', color: '#f8fafc', fontStyle: 'bold' }), 203);
      this.track(this.scene.add.text(cx - 135, y + 8, equipped ? 'DIPAKAI ✓' : 'Seret ke Siswa / Klik', { fontFamily: 'monospace', fontSize: '10px', color: equipped ? '#4ade80' : '#38bdf8' }), 203);

      if (!equipped) {
        icon.setInteractive({ useHandCursor: true, draggable: true });
        this.scene.input.setDraggable(icon);
        const origX = icon.x; const origY = icon.y;
        icon.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => icon.setPosition(dx, dy));
        icon.on('dragend', () => {
          if (Phaser.Math.Distance.Between(icon.x, icon.y, dropZone.x, dropZone.y) < 120) equipItem(item.key);
          else icon.setPosition(origX, origY);
        });
        card.setInteractive({ useHandCursor: true }).on('pointerdown', () => equipItem(item.key));
      }
    });

    if (gameState.isAPDComplete()) {
      this.track(this.scene.add.text(cx - 400, cy + 150, '✓ APD Lengkap! Tutup lalu berjalan ke MEJA 1: Persiapan & Rasio Bahan.', {
        fontFamily: 'monospace', fontSize: '12px', color: '#4ade80', fontStyle: 'bold',
      }), 204);
    }
  }

  // =========================================================================
  // STEP 1: INTERACTIVE RATIO ADJUSTMENT (MINYAK : METHANOL : KOH) + SPLIT 80/20
  // =========================================================================
  private openPrepModal(): void {
    const { cx, cy } = this.buildShell(
      'LANGKAH 1 — MEJA 1: PENYESUAIAN RASIO MINYAK, METHANOL & KOH',
      'Pilih volume Minyak Jelantah, lalu sesuaikan Methanol (20% vol minyak) & KOH (1% massa) + bagi 80%:20%!',
    );
    this.addWhyBox(cx + 260, cy + 16, 1);

    // Oil preset volumes for SMK stoichiometry:
    // Rules: Methanol = 20% of Oil mL, KOH = 1% (0.01 g per mL oil for clean calculation)
    const oilOptions = [100, 150, 200, 250];
    let oilMl = gameState.data.ratioResult?.oilMl ?? 100;
    let methMl = gameState.data.ratioResult?.methanolMl ?? 10;
    let kohG = gameState.data.ratioResult?.kohGrams ?? 0.5;
    let ratioLocked = Boolean(gameState.data.completedStep[1]);

    const targetMeth = () => Math.round(oilMl * 0.20); // 20% volume
    const targetKoh = () => Number((oilMl * 0.01).toFixed(1)); // 1% = 1g per 100mL

    const status = this.track(this.scene.add.text(cx - 405, cy - 150,
      'ATURAN PRAKTIKUM: Methanol = 20% dari Vol Minyak  |  KOH = 1% dari Minyak (1g / 100mL)',
      { fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8', wordWrap: { width: 510 } },
    ), 203);

    // 1. Oil Volume Selector Buttons
    this.track(this.scene.add.text(cx - 405, cy - 118, '1) PILIH VOLUME MINYAK JELANTAH (mL):', {
      fontFamily: 'monospace', fontSize: '11px', color: '#facc15', fontStyle: 'bold',
    }), 203);

    const oilValText = this.track(this.scene.add.text(cx - 120, cy - 118, `${oilMl} mL`, {
      fontFamily: 'monospace', fontSize: '13px', color: '#fde047', fontStyle: 'bold',
    }), 203);

    const calcBox = this.track(this.scene.add.text(cx - 405, cy + 72, '', {
      fontFamily: 'monospace', fontSize: '11px', color: '#e2e8f0', backgroundColor: '#1e293b',
      padding: { x: 10, y: 8 }, wordWrap: { width: 500 },
    }), 203);

    const methLabel = this.track(this.scene.add.text(cx - 405, cy - 35, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#38bdf8', fontStyle: 'bold',
    }), 203);

    const kohLabel = this.track(this.scene.add.text(cx - 405, cy + 20, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#c084fc', fontStyle: 'bold',
    }), 203);

    const updateCalcText = () => {
      const tMeth = targetMeth();
      const tKoh = targetKoh();
      const methOk = methMl === tMeth;
      const kohOk = Math.abs(kohG - tKoh) < 0.05;

      oilValText.setText(`${oilMl} mL`);
      methLabel.setText(`2) METHANOL : ${methMl} mL  (Target: ${tMeth} mL) ${methOk ? '✓ PAS!' : ''}`)
        .setColor(methOk ? '#4ade80' : '#38bdf8');
      kohLabel.setText(`3) KATALIS KOH: ${kohG.toFixed(1)} g  (Target: ${tKoh.toFixed(1)} g) ${kohOk ? '✓ PAS!' : ''}`)
        .setColor(kohOk ? '#4ade80' : '#c084fc');

      const s1Meth = (methMl * 0.8).toFixed(1);
      const s1Koh = (kohG * 0.8).toFixed(2);
      const s2Meth = (methMl * 0.2).toFixed(1);
      const s2Koh = (kohG * 0.2).toFixed(2);

      calcBox.setText(
        `PEMBAGIAN METHOXIDE (80% + 20%):\n` +
        `• Tahap 1 (80%): ${s1Meth} mL Methanol + ${s1Koh} g KOH\n` +
        `• Tahap 2 (20%): ${s2Meth} mL Methanol + ${s2Koh} g KOH\n` +
        `Status Rasio: ${methOk && kohOk ? '✓ SEMPURNA! Klik CAMPUR & AMBIL.' : 'Sesuaikan tombol - / + hingga PAS!'}`
      );
    };

    oilOptions.forEach((opt, i) => {
      this.track(
        createPixelButton(
          this.scene, cx - 360 + i * 74, cy - 84, `${opt} mL`,
          () => {
            if (ratioLocked) return;
            oilMl = opt;
            sfx.click();
            updateCalcText();
          },
          { width: 68, height: 28, bgColor: 0x854d0e, hoverColor: 0xa16207, borderColor: 0xfacc15, fontSize: '11px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
    });

    // Methanol +/- buttons (step by 5 or 1)
    [
      { label: '-10', delta: -10, dx: -115 },
      { label: '-5', delta: -5, dx: -55 },
      { label: '+5', delta: 5, dx: 5 },
      { label: '+10', delta: 10, dx: 65 },
    ].forEach((b) => {
      this.track(
        createPixelButton(
          this.scene, cx + b.dx, cy - 28, b.label,
          () => {
            if (ratioLocked) return;
            methMl = Math.max(0, Math.min(100, methMl + b.delta));
            sfx.click();
            updateCalcText();
          },
          { width: 52, height: 26, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '11px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
    });

    // KOH +/- buttons (step by 0.5 or 0.1)
    [
      { label: '-0.5', delta: -0.5, dx: -115 },
      { label: '-0.1', delta: -0.1, dx: -55 },
      { label: '+0.1', delta: 0.1, dx: 5 },
      { label: '+0.5', delta: 0.5, dx: 65 },
    ].forEach((b) => {
      this.track(
        createPixelButton(
          this.scene, cx + b.dx, cy + 27, b.label,
          () => {
            if (ratioLocked) return;
            kohG = Math.max(0, Math.min(5.0, Number((kohG + b.delta).toFixed(1))));
            sfx.click();
            updateCalcText();
          },
          { width: 52, height: 26, bgColor: 0x6b21a8, borderColor: 0xc084fc, fontSize: '11px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
    });

    updateCalcText();

    // Confirm & Pick Up button
    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 168,
        ratioLocked ? 'SUDAH DIAMBIL ✓' : '4. CAMPUR METHOXIDE & AMBIL BAHAN → MEJA 2',
        () => {
          const tMeth = targetMeth();
          const tKoh = targetKoh();
          if (methMl !== tMeth || Math.abs(kohG - tKoh) >= 0.05) {
            sfx.error();
            gameState.addMistake(5);
            status.setText(`Rasio salah! Untuk ${oilMl} mL minyak, butuh ${tMeth} mL Methanol dan ${tKoh.toFixed(1)} g KOH.`).setColor('#f87171');
            return;
          }
          ratioLocked = true;
          gameState.data.ratioResult = { oilMl, methanolMl: methMl, kohGrams: kohG };
          gameState.data.carrying = 'raw_oil_mix';
          gameState.data.completedStep[1] = true;
          gameState.data.step = 2;
          gameState.addScore(50);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
        },
        { width: 495, height: 42, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }

  // =========================================================================
  // STEP 2: TRANSESTERIFIKASI TAHAP 1 (80% METHOXIDE + HEAT CONTROL)
  // =========================================================================
  private openTrans1Modal(): void {
    const ratio = gameState.data.ratioResult ?? { oilMl: 100, methanolMl: 20, kohGrams: 1.0 };
    const target80Meth = (ratio.methanolMl * 0.8).toFixed(1);
    const target80Koh = (ratio.kohGrams * 0.8).toFixed(2);

    const { cx, cy } = this.buildShell(
      'LANGKAH 2 — MEJA 2: TRANSESTERIFIKASI TAHAP 1 (80% METHOXIDE)',
      `Gunakan 80% Methoxide (${target80Meth} mL Methanol + ${target80Koh} g KOH), nyalakan Water Pump, jaga 60°C!`,
    );
    this.addWhyBox(cx + 260, cy + 16, 2);

    const placed = Boolean(gameState.data.placedAtStep[2]);
    const info = this.track(this.scene.add.text(cx - 405, cy - 148,
      placed
        ? `1) Tuang 80% Methoxide  2) Nyalakan Water Pump  3) Jaga suhu 58-62°C sambil aduk (Stirr)!`
        : 'Taruh Minyak Jelantah + Methoxide dari Meja 1 ke dalam Labu Leher Tiga.',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15', wordWrap: { width: 510 } },
    ), 203);

    if (!placed) {
      this.track(this.scene.add.image(cx - 180, cy - 10, 'equip_three_neck').setScale(2.4), 203);
      this.track(
        createPixelButton(
          this.scene, cx - 180, cy + 95, 'TARUH MINYAK & METHOXIDE KE LABU',
          () => {
            if (gameState.data.carrying !== 'raw_oil_mix') {
              sfx.error();
              info.setText('Kamu belum membawa campuran dari Meja 1!').setColor('#f87171');
              return;
            }
            gameState.data.carrying = null;
            gameState.data.placedAtStep[2] = true;
            sfx.success();
            this.callbacks.onStateChanged();
            this.openTrans1Modal();
          },
          { width: 350, height: 44, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '12px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
      return;
    }

    let pctPoured = 0; // target 80%
    let poured80 = false;
    let pumpOn = false;
    let temp = 30;
    let progress = gameState.data.completedStep[2] ? 100 : 0;

    const flask = this.track(this.scene.add.image(cx - 340, cy - 15, 'equip_three_neck').setScale(2.0), 203);
    const pourStatus = this.track(this.scene.add.text(cx - 250, cy - 95, `Dosis Methoxide: ${pctPoured}% / 80%`, {
      fontFamily: 'monospace', fontSize: '12px', color: '#c084fc', fontStyle: 'bold',
    }), 203);
    const tempTxt = this.track(this.scene.add.text(cx - 250, cy - 70, `Suhu Water Bath: ${temp}°C (Target: 60°C)`, {
      fontFamily: 'monospace', fontSize: '12px', color: '#facc15', fontStyle: 'bold',
    }), 203);
    const progTxt = this.track(this.scene.add.text(cx - 250, cy - 45, `Konversi Tahap 1: ${progress}%`, {
      fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0', fontStyle: 'bold',
    }), 203);

    // 1. Hold to pour 80% (if > 85%, warning!)
    this.createHoldButton(
      cx - 140, cy + 5, '1. TAHAN: TUANG 80% METHOXIDE (LEPAS DI 80%)',
      () => {
        if (poured80) return;
        pctPoured += 5;
        if (pctPoured > 100) pctPoured = 0;
        pourStatus.setText(`Dosis Methoxide: ${pctPoured}% / 80%`).setColor(pctPoured >= 75 && pctPoured <= 85 ? '#4ade80' : '#c084fc');
        sfx.playTone(300 + pctPoured * 3, 0.04, 'sine', 0.02);
      },
      () => {
        if (poured80) return;
        if (pctPoured >= 75 && pctPoured <= 85) {
          pctPoured = 80;
          poured80 = true;
          pourStatus.setText('Dosis Methoxide: 80% ✓ (Sisa 20% disimpan utk Tahap 2!)').setColor('#4ade80');
          sfx.success();
          info.setText('✓ Tepat 80% Methoxide! Sekarang nyalakan Water Pump & panaskan 60°C.').setColor('#4ade80');
        } else if (pctPoured > 0) {
          sfx.error();
          gameState.addMistake(5);
          pctPoured = 0;
          pourStatus.setText('Dosis harus 75-85% (80%)! Tahan lagi.').setColor('#f87171');
        }
      },
      { width: 320, height: 34, bgColor: 0x6b21a8, borderColor: 0xc084fc },
    );

    // 2. Water Pump button
    const pumpBtn = this.track(
      createPixelButton(
        this.scene, cx - 220, cy + 50, '2. PUMP: MATI',
        () => {
          pumpOn = !pumpOn;
          sfx.click();
          const rect = pumpBtn.list[0] as Phaser.GameObjects.Rectangle;
          const txt = pumpBtn.list[1] as Phaser.GameObjects.Text;
          rect.setFillStyle(pumpOn ? 0x0284c7 : 0x334155);
          txt.setText(pumpOn ? '2. PUMP: NYALA ✓' : '2. PUMP: MATI');
        },
        { width: 155, height: 34, bgColor: 0x334155, borderColor: 0x38bdf8, fontSize: '11px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );

    // 3. Temp - / +
    this.track(createPixelButton(this.scene, cx - 100, cy + 50, 'SUHU -5°', () => {
      temp = Math.max(25, temp - 5);
      sfx.click();
      tempTxt.setText(`Suhu Water Bath: ${temp}°C (Target: 60°C)`).setColor(temp >= 58 && temp <= 62 ? '#4ade80' : '#facc15');
    }, { width: 78, height: 34, fontSize: '11px', scrollFactor: 0, depth: 205 }), 205);

    this.track(createPixelButton(this.scene, cx - 15, cy + 50, 'SUHU +5°', () => {
      temp = Math.min(80, temp + 5);
      sfx.click();
      tempTxt.setText(`Suhu Water Bath: ${temp}°C (Target: 60°C)`).setColor(temp >= 58 && temp <= 62 ? '#4ade80' : temp > 65 ? '#f87171' : '#facc15');
    }, { width: 78, height: 34, bgColor: 0xc2410c, borderColor: 0xf97316, fontSize: '11px', scrollFactor: 0, depth: 205 }), 205);

    // 4. Magnetic Stirrer
    this.createHoldButton(
      cx - 140, cy + 96, '3. TAHAN: MAGNETIC STIRRER (REAKSI TAHAP 1)',
      () => {
        if (progress >= 100) return;
        if (!poured80) { sfx.error(); info.setText('Tuang 80% Methoxide dulu!').setColor('#f87171'); return; }
        if (!pumpOn) { sfx.error(); info.setText('Nyalakan Water Pump dulu!').setColor('#f87171'); return; }
        if (temp < 58 || temp > 62) { sfx.error(); info.setText('Atur suhu ke 60°C dulu!').setColor('#f87171'); return; }
        progress = Math.min(100, progress + 10);
        progTxt.setText(`Konversi Tahap 1: ${progress}%`);
        flask.setAngle(flask.angle === 5 ? -5 : 5);
        sfx.playTone(350 + progress * 3, 0.04, 'sine', 0.02);
        if (progress === 100) {
          flask.setAngle(0);
          sfx.success();
          info.setText('✓ Reaksi Tahap 1 (80%) selesai! Ambil hasil untuk dibawa ke PENYARINGAN (Meja 3).').setColor('#4ade80');
        }
      },
      () => flask.setAngle(0),
      { width: 320, height: 36, bgColor: 0x1d4ed8, borderColor: 0x60a5fa },
    );

    // 5. Pick up
    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 158, 'AMBIL HASIL REAKSI TAHAP 1 → MEJA 3 (PENYARINGAN)',
        () => {
          if (progress < 100) { sfx.error(); info.setText('Selesaikan reaksi Tahap 1 hingga 100% dulu!').setColor('#f87171'); return; }
          gameState.data.carrying = 'reacted1_mix';
          gameState.data.completedStep[2] = true;
          gameState.data.step = 3;
          gameState.addScore(50);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
        },
        { width: 495, height: 40, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }

  // =========================================================================
  // STEP 3: PENYARINGAN (DRAG KERTAS SARING + TUANG PERLAHAN ANTI-MELUAP)
  // =========================================================================
  private openFilterModal(): void {
    const { cx, cy } = this.buildShell(
      'LANGKAH 3 — MEJA 3: PENYARINGAN RESIDU & SABUN',
      'Pasang Kertas Saring ke corong dengan DRAG, lalu tuang cairan perlahan (jangan sampai meluap!)',
    );
    this.addWhyBox(cx + 260, cy + 16, 3);

    const placed = Boolean(gameState.data.placedAtStep[3]);
    const info = this.track(this.scene.add.text(cx - 405, cy - 148,
      placed
        ? '1) SERET Kertas Saring ke atas Corong Kaca  2) Klik/Tahan tuang perlahan sampai 100% tersaring!'
        : 'Taruh Hasil Reaksi Tahap 1 di atas meja penyaringan.',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15', wordWrap: { width: 510 } },
    ), 203);

    if (!placed) {
      this.track(this.scene.add.image(cx - 180, cy - 10, 'equip_separator').setScale(2.3), 203);
      this.track(
        createPixelButton(
          this.scene, cx - 180, cy + 95, 'TARUH HASIL REAKSI TAHAP 1',
          () => {
            if (gameState.data.carrying !== 'reacted1_mix') {
              sfx.error();
              info.setText('Kamu belum membawa Hasil Reaksi Tahap 1 dari Meja 2!').setColor('#f87171');
              return;
            }
            gameState.data.carrying = null;
            gameState.data.placedAtStep[3] = true;
            sfx.success();
            this.callbacks.onStateChanged();
            this.openFilterModal();
          },
          { width: 350, height: 44, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '12px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
      return;
    }

    let filterFitted = false;
    let filteredPct = gameState.data.completedStep[3] ? 100 : 0;
    let overflowLevel = 0; // if pours continuously without pause > 60, overflow resets slightly!

    const funnelZone = this.track(this.scene.add.rectangle(cx - 310, cy + 5, 110, 140, 0x1e293b).setStrokeStyle(2, 0x38bdf8), 202);
    this.track(this.scene.add.image(cx - 310, cy + 5, 'equip_separator').setScale(2.1), 203);

    const filterPaper = this.track(
      this.scene.add.image(cx - 170, cy - 55, 'equip_lakmus').setScale(1.4).setTint(0xf8fafc)
        .setInteractive({ useHandCursor: true, draggable: true }),
      206,
    );
    this.scene.input.setDraggable(filterPaper);
    this.track(this.scene.add.text(cx - 170, cy - 22, 'KERTAS SARING\n(Seret ke Corong)', {
      fontFamily: 'monospace', fontSize: '10px', color: '#e2e8f0', align: 'center',
    }).setOrigin(0.5), 203);

    const progLabel = this.track(this.scene.add.text(cx - 210, cy + 25,
      `Tersaring: ${filteredPct}%\nTekanan Meluap: 0%`,
      { fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0', lineSpacing: 6 },
    ), 203);

    const origFx = filterPaper.x; const origFy = filterPaper.y;
    filterPaper.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => {
      if (!filterFitted) filterPaper.setPosition(dx, dy);
    });
    filterPaper.on('dragend', () => {
      if (filterFitted) return;
      if (Phaser.Math.Distance.Between(filterPaper.x, filterPaper.y, funnelZone.x, funnelZone.y) < 95) {
        filterFitted = true;
        filterPaper.setPosition(funnelZone.x, funnelZone.y - 38).setTint(0x4ade80);
        sfx.success();
        info.setText('✓ Kertas Saring terpasang! Tahan TUANG PERLAHAN dan lepaskan sejenak bila tekanan tinggi!').setColor('#4ade80');
      } else {
        filterPaper.setPosition(origFx, origFy);
      }
    });

    // Overflow decays when NOT holding
    this.activeTimer = this.scene.time.addEvent({
      delay: 150,
      loop: true,
      callback: () => {
        if (overflowLevel > 0) {
          overflowLevel = Math.max(0, overflowLevel - 10);
          progLabel.setText(`Tersaring: ${filteredPct}%\nTekanan Meluap: ${overflowLevel}%`)
            .setColor(overflowLevel > 70 ? '#f87171' : '#e2e8f0');
        }
      },
    });

    this.createHoldButton(
      cx - 110, cy + 88, 'TAHAN: TUANG CAIRAN PERLAHAN',
      () => {
        if (!filterFitted) { sfx.error(); info.setText('Seret Kertas Saring ke atas corong dulu!').setColor('#f87171'); return; }
        if (filteredPct >= 100) return;

        overflowLevel = Math.min(100, overflowLevel + 18);
        if (overflowLevel >= 95) {
          sfx.error();
          gameState.addMistake(5);
          overflowLevel = 30;
          filteredPct = Math.max(0, filteredPct - 15);
          info.setText('MELUAP! Lepas tombol sesekali supaya cairan turun melewati kertas saring!').setColor('#f87171');
        } else {
          filteredPct = Math.min(100, filteredPct + 8);
          sfx.playTone(300 + filteredPct * 2, 0.04, 'triangle', 0.018);
          if (filteredPct === 100) {
            sfx.success();
            info.setText('✓ Penyaringan selesai! Sisa sabun tertahan. Ambil untuk Transesterifikasi Tahap 2!').setColor('#4ade80');
          }
        }
        progLabel.setText(`Tersaring: ${filteredPct}%\nTekanan Meluap: ${overflowLevel}%`)
          .setColor(overflowLevel > 70 ? '#f87171' : '#4ade80');
      },
      () => {},
      { width: 260, height: 38, bgColor: 0x7c3aed, borderColor: 0xa78bfa },
    );

    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 158, 'AMBIL HASIL SARINGAN → KE MEJA 4 (TRANS. TAHAP 2)',
        () => {
          if (filteredPct < 100) { sfx.error(); info.setText('Selesaikan penyaringan sampai 100% dulu!').setColor('#f87171'); return; }
          gameState.data.carrying = 'filtered_mix';
          gameState.data.completedStep[3] = true;
          gameState.data.step = 4;
          gameState.addScore(45);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
        },
        { width: 495, height: 40, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }

  // =========================================================================
  // STEP 4: TRANSESTERIFIKASI TAHAP 2 (20% METHOXIDE) + PEMISAHAN GLISEROL
  // =========================================================================
  private openTrans2Modal(): void {
    const ratio = gameState.data.ratioResult ?? { oilMl: 100, methanolMl: 20, kohGrams: 1.0 };
    const s2Meth = (ratio.methanolMl * 0.2).toFixed(1);
    const s2Koh = (ratio.kohGrams * 0.2).toFixed(2);

    const { cx, cy } = this.buildShell(
      'LANGKAH 4 — MEJA 4: TRANSESTERIFIKASI TAHAP 2 (20%) & PISAH GLISEROL',
      `Tambahkan sisa 20% Methoxide (${s2Meth} mL Methanol + ${s2Koh} g KOH), aduk 60°C, lalu buang Gliserol!`,
    );
    this.addWhyBox(cx + 260, cy + 16, 4);

    const placed = Boolean(gameState.data.placedAtStep[4]);
    const info = this.track(this.scene.add.text(cx - 405, cy - 148,
      placed
        ? '1) Tambahkan 20% sisa Methoxide  2) Aduk 60°C (100%)  3) Tahan keran buang Gliserol hingga 0%!'
        : 'Taruh Hasil Penyaringan dari Meja 3 ke reaktor Tahap 2.',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15', wordWrap: { width: 510 } },
    ), 203);

    if (!placed) {
      this.track(this.scene.add.image(cx - 180, cy - 10, 'equip_three_neck').setScale(2.3), 203);
      this.track(
        createPixelButton(
          this.scene, cx - 180, cy + 95, 'TARUH HASIL SARINGAN KE LABU TAHAP 2',
          () => {
            if (gameState.data.carrying !== 'filtered_mix') {
              sfx.error();
              info.setText('Kamu belum membawa Hasil Saringan dari Meja 3!').setColor('#f87171');
              return;
            }
            gameState.data.carrying = null;
            gameState.data.placedAtStep[4] = true;
            sfx.success();
            this.callbacks.onStateChanged();
            this.openTrans2Modal();
          },
          { width: 350, height: 44, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '12px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
      return;
    }

    let added20 = false;
    let react2Pct = 0;
    let glycerolPct = 100;
    let allDone = Boolean(gameState.data.completedStep[4]);

    this.track(this.scene.add.rectangle(cx - 335, cy - 10, 72, 130, 0x1e293b).setStrokeStyle(3, 0x94a3b8), 202);
    this.track(this.scene.add.rectangle(cx - 335, cy - 35, 64, 65, 0xeab308, 0.92), 203); // Biodiesel layer
    const glycRect = this.track(this.scene.add.rectangle(cx - 335, cy + 28, 64, 48, 0x78350f, 0.96), 203); // Glycerol layer

    const statusTxt = this.track(this.scene.add.text(cx - 275, cy - 88,
      'Reaksi Tahap 2 (20%): 0%\nLapisan Gliserol    : 100%',
      { fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0', lineSpacing: 8 },
    ), 203);

    this.track(
      createPixelButton(
        this.scene, cx - 140, cy - 18, `1. TAMBAHKAN SISA 20% METHOXIDE (${s2Meth} mL)`,
        () => {
          if (added20) return;
          added20 = true;
          sfx.success();
          info.setText('✓ 20% Methoxide ditambahkan! Sekarang aduk reaksi Tahap 2 hingga 100%.').setColor('#4ade80');
        },
        { width: 325, height: 34, bgColor: 0x92400e, borderColor: 0xf59e0b, fontSize: '11px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );

    this.createHoldButton(
      cx - 140, cy + 30, '2. TAHAN: ADUK & REAKSI 60°C (TAHAP 2)',
      () => {
        if (!added20) { sfx.error(); info.setText('Tambahkan sisa 20% Methoxide dulu!').setColor('#f87171'); return; }
        if (react2Pct >= 100) return;
        react2Pct = Math.min(100, react2Pct + 12);
        statusTxt.setText(`Reaksi Tahap 2 (20%): ${react2Pct}%\nLapisan Gliserol    : ${glycerolPct}%`);
        sfx.playTone(380 + react2Pct * 3, 0.04, 'sine', 0.02);
        if (react2Pct === 100) {
          sfx.success();
          info.setText('✓ Konversi >97% tercapai! Sekarang tahan keran buang GLISEROL hingga 0%.').setColor('#4ade80');
        }
      },
      () => {},
      { width: 325, height: 36, bgColor: 0x1d4ed8, borderColor: 0x60a5fa },
    );

    this.createHoldButton(
      cx - 140, cy + 80, '3. TAHAN: BUKA KERAN BUANG GLISEROL',
      () => {
        if (react2Pct < 100) { sfx.error(); info.setText('Selesaikan reaksi Tahap 2 hingga 100% dulu!').setColor('#f87171'); return; }
        if (allDone) return;
        glycerolPct = Math.max(0, glycerolPct - 10);
        glycRect.height = Math.max(2, (48 * glycerolPct) / 100);
        glycRect.setAlpha(glycerolPct === 0 ? 0.1 : 0.96);
        statusTxt.setText(`Reaksi Tahap 2 (20%): 100%\nLapisan Gliserol    : ${glycerolPct}%`);
        sfx.playTone(250 + (100 - glycerolPct) * 2, 0.04, 'sine', 0.02);
        if (glycerolPct === 0) {
          allDone = true;
          sfx.success();
          info.setText('✓ Gliserol terpisah bersih! Ambil Biodiesel Mentah menuju Meja 5 (Pencucian).').setColor('#4ade80');
        }
      },
      () => {},
      { width: 325, height: 36, bgColor: 0x78350f, borderColor: 0xf59e0b },
    );

    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 158, 'AMBIL BIODIESEL MENTAH → KE MEJA 5 (PENCUCIAN)',
        () => {
          if (!allDone) { sfx.error(); info.setText('Kuras lapisan gliserol hingga 0% dulu!').setColor('#f87171'); return; }
          gameState.data.carrying = 'raw_biodiesel';
          gameState.data.completedStep[4] = true;
          gameState.data.step = 5;
          gameState.addScore(55);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
        },
        { width: 495, height: 40, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }

  // =========================================================================
  // STEP 5: PENCUCIAN 50°C (LAKMUS pH 7) & PENGERINGAN 100°C
  // =========================================================================
  private openWashDryModal(): void {
    const { cx, cy } = this.buildShell(
      'LANGKAH 5 — MEJA 5: PENCUCIAN AIR HANGAT 50°C & PENGERINGAN 100°C',
      'Cuci 2x air hangat 50°C, SERET Kertas Lakmus ke beaker hingga pH 7, lalu tahan Bunsen 100°C!',
    );
    this.addWhyBox(cx + 260, cy + 16, 5);

    const placed = Boolean(gameState.data.placedAtStep[5]);
    const info = this.track(this.scene.add.text(cx - 405, cy - 148,
      placed
        ? '1) Cuci air hangat 50°C (2x)  2) Seret Kertas Lakmus ke beaker  3) Tahan Bunsen 100°C!'
        : 'Taruh Biodiesel Mentah dari Meja 4 ke stasiun pencucian.',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15', wordWrap: { width: 510 } },
    ), 203);

    if (!placed) {
      this.track(this.scene.add.image(cx - 180, cy - 10, 'equip_wash_bottle').setScale(2.2), 203);
      this.track(
        createPixelButton(
          this.scene, cx - 180, cy + 95, 'TARUH BIODIESEL MENTAH KE MEJA 5',
          () => {
            if (gameState.data.carrying !== 'raw_biodiesel') {
              sfx.error();
              info.setText('Kamu belum membawa Biodiesel Mentah dari Meja 4!').setColor('#f87171');
              return;
            }
            gameState.data.carrying = null;
            gameState.data.placedAtStep[5] = true;
            sfx.success();
            this.callbacks.onStateChanged();
            this.openWashDryModal();
          },
          { width: 350, height: 44, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '12px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
      return;
    }

    let washCount = 0;
    let phVerified = false;
    let waterPct = 100;
    let driedOk = Boolean(gameState.data.completedStep[5]);

    const sampleBeaker = this.track(this.scene.add.image(cx - 335, cy + 5, 'equip_beaker').setScale(1.8), 203);
    const lakmusPaper = this.track(
      this.scene.add.image(cx - 255, cy - 35, 'equip_lakmus').setScale(1.3)
        .setInteractive({ useHandCursor: true, draggable: true }),
      206,
    );
    this.scene.input.setDraggable(lakmusPaper);

    const phText = this.track(this.scene.add.text(cx - 205, cy - 68, 'Status pH : Belum dicek\nKadar Air : 100%', {
      fontFamily: 'monospace', fontSize: '12px', color: '#f87171', lineSpacing: 6,
    }), 203);

    const origLx = lakmusPaper.x; const origLy = lakmusPaper.y;
    lakmusPaper.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => lakmusPaper.setPosition(dx, dy));
    lakmusPaper.on('dragend', () => {
      const dist = Phaser.Math.Distance.Between(lakmusPaper.x, lakmusPaper.y, sampleBeaker.x, sampleBeaker.y);
      lakmusPaper.setPosition(origLx, origLy);
      if (dist < 90) {
        if (washCount < 2) {
          sfx.error();
          phText.setText(`Status pH : ${washCount === 0 ? 'pH 9 (Basa!)' : 'pH 8 (Cuci 1x lagi)'}\nKadar Air : ${waterPct}%`).setColor('#f87171');
          info.setText('Cuci Air Hangat 50°C sebanyak 2x dulu supaya sisa KOH larut!').setColor('#f87171');
        } else {
          phVerified = true;
          sfx.success();
          lakmusPaper.setTint(0x4ade80);
          phText.setText(`Status pH : 7 Netral ✓\nKadar Air : ${waterPct}%`).setColor('#4ade80');
          info.setText('✓ Lakmus pH 7 (Netral)! Sekarang tahan BUNSEN 100°C sampai kadar air 0%.').setColor('#4ade80');
        }
      }
    });

    this.track(
      createPixelButton(
        this.scene, cx - 100, cy + 5, '1. CUCI AIR HANGAT 50°C (2x)',
        () => {
          if (washCount >= 2) return;
          washCount += 1;
          sfx.click();
          info.setText(washCount === 1
            ? 'Bilasan 1 selesai! Klik CUCI 1x lagi lalu SERET Kertas Lakmus ke beaker.'
            : '✓ Bilasan 2 selesai! SERET Kertas Lakmus ke atas beaker untuk cek pH 7!').setColor(washCount === 2 ? '#4ade80' : '#facc15');
        },
        { width: 245, height: 36, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '11px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );

    this.createHoldButton(
      cx - 100, cy + 55, '2. TAHAN: BUNSEN 100°C (KERINGKAN)',
      () => {
        if (!phVerified) { sfx.error(); info.setText('Seret Kertas Lakmus ke beaker untuk verifikasi pH 7 dulu!').setColor('#f87171'); return; }
        if (driedOk) return;
        waterPct = Math.max(0, waterPct - 10);
        phText.setText(`Status pH : 7 Netral ✓\nKadar Air : ${waterPct}%`);
        sfx.playTone(400 + (100 - waterPct) * 3, 0.04, 'triangle', 0.02);
        if (waterPct === 0) {
          driedOk = true;
          sfx.success();
          info.setText('✓ Biodiesel B100 Kering & Murni! Ambil botol dan jalan masuk ke RUANG UJI LAB!').setColor('#4ade80');
        }
      },
      () => {},
      { width: 245, height: 38, bgColor: 0xc2410c, borderColor: 0xf97316 },
    );

    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 158, 'AMBIL BOTOL BIODIESEL B100 → KE RUANG UJI LAB',
        () => {
          if (!driedOk) { sfx.error(); info.setText('Keringkan hingga kadar air 0% dulu!').setColor('#f87171'); return; }
          gameState.data.carrying = 'ready_biodiesel';
          gameState.data.completedStep[5] = true;
          gameState.data.step = 6;
          gameState.addScore(50);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
        },
        { width: 495, height: 40, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }

  // =========================================================================
  // STEP 6: RUANG UJI LAB (TARUH B100 -> SCAN SNI -> AMBIL SERTIFIKAT)
  // =========================================================================
  private openLabTestModal(): void {
    const { cx, cy } = this.buildShell(
      'LANGKAH 6 — RUANG UJI LAB: VERIFIKASI SNI 7182:2015',
      'Taruh Botol Biodiesel B100 di Meja Uji, jalankan 3 instrumen uji kualitas, lalu ambil Sertifikat!',
    );
    this.addWhyBox(cx + 260, cy + 16, 6);

    const placed = Boolean(gameState.data.placedAtStep[6]);
    let testPct = 0;
    let tested = false;

    const info = this.track(this.scene.add.text(cx - 405, cy - 148,
      placed
        ? 'Tahan tombol SCAN INSTRUMEN UJI sampai 3 parameter SNI terukur 100%!'
        : 'Taruh Botol Biodiesel B100 yang kamu bawa ke Rak Tabung Uji Lab.',
      { fontFamily: 'monospace', fontSize: '11px', color: '#facc15', wordWrap: { width: 510 } },
    ), 203);

    const resultText = this.track(this.scene.add.text(cx - 405, cy - 82,
      'Progress Scan : 0%\nMenunggu pembacaan Viskometer, pH Meter, & Titik Nyala...',
      { fontFamily: 'monospace', fontSize: '12px', color: '#cbd5e1', lineSpacing: 8 },
    ), 203);

    if (!placed) {
      this.track(this.scene.add.image(cx - 180, cy + 10, 'equip_test_rack').setScale(2.3), 203);
      this.track(
        createPixelButton(
          this.scene, cx - 180, cy + 105, 'TARUH BOTOL BIODIESEL B100 DI MEJA UJI',
          () => {
            if (gameState.data.carrying !== 'ready_biodiesel') {
              sfx.error();
              info.setText('Kamu belum membawa Botol Biodiesel B100 dari Meja 5!').setColor('#f87171');
              return;
            }
            gameState.data.carrying = null;
            gameState.data.placedAtStep[6] = true;
            sfx.success();
            this.callbacks.onStateChanged();
            this.openLabTestModal();
          },
          { width: 350, height: 44, bgColor: 0x0369a1, borderColor: 0x38bdf8, fontSize: '12px', scrollFactor: 0, depth: 205 },
        ),
        205,
      );
      return;
    }

    this.createHoldButton(
      cx - 165, cy + 50, 'TAHAN: SCAN INSTRUMEN UJI KUALITAS SNI',
      () => {
        if (tested) return;
        testPct = Math.min(100, testPct + 10);
        sfx.playTone(500 + testPct * 4, 0.04, 'sine', 0.02);
        if (testPct < 100) {
          resultText.setText(`Progress Scan : ${testPct}%\nMengukur viskositas kinematik, pH, dan titik nyala...`);
        } else {
          tested = true;
          sfx.success();
          resultText.setText([
            'HASIL UJI KUALITAS BIODIESEL (SNI 7182:2015):',
            `• Viskositas 40°C : ${gameState.data.viscosityValue} cSt  (Syarat: 2.3–6.0 cSt) ✓`,
            `• pH Biodiesel    : ${gameState.data.finalPh} Netral      (Syarat: 6.5–7.5) ✓`,
            `• Titik Nyala     : ${gameState.data.flashPointValue}°C       (Syarat: ≥ 100°C) ✓`,
          ].join('\n')).setColor('#4ade80');
          info.setText('✓ SEMUA PARAMETER LULUS SNI! Klik AMBIL SERTIFIKAT untuk menyelesaikan praktikum!').setColor('#4ade80');
        }
      },
      () => {},
      { width: 360, height: 42, bgColor: 0x0369a1, borderColor: 0x38bdf8 },
    );

    this.track(
      createPixelButton(
        this.scene, cx - 155, cy + 158, 'AMBIL SERTIFIKAT HASIL UJI BIODIESEL B100',
        () => {
          if (!tested) { sfx.error(); info.setText('Tahan tombol SCAN INSTRUMEN UJI hingga 100% dulu!').setColor('#f87171'); return; }
          gameState.data.completedStep[6] = true;
          gameState.data.step = 7;
          gameState.addScore(100);
          sfx.success();
          this.callbacks.onStateChanged();
          this.close();
          this.callbacks.onGameFinished();
        },
        { width: 495, height: 42, bgColor: 0x15803d, hoverColor: 0x16a34a, borderColor: 0x4ade80, fontSize: '12px', scrollFactor: 0, depth: 205 },
      ),
      205,
    );
  }
}
