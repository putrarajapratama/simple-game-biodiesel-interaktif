import Phaser from 'phaser';
import { gameState } from '../state/GameState';
import { createPixelButton, sfx } from '../ui/PixelUI';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create(): void {
    const { width, height } = this.scale;
    gameState.reset();

    this.add.tileSprite(width / 2, height / 2, width, height, 'lab_floor').setTint(0x334155);

    this.add
      .rectangle(width / 2, height / 2 - 4, 860, 470, 0x0f172a, 0.95)
      .setStrokeStyle(4, 0x38bdf8);

    this.add
      .text(width / 2, 62, 'BIODIESEL LAB SIMULATOR', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#facc15',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 95, 'Praktikum Pembuatan Biodiesel Dua Tahap dari Minyak Jelantah (SMK)', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    // Show Siswa -> APD Hazmat transformation preview (left column)
    const student = this.add.sprite(135, 220, 'student_0').setScale(2.35);
    const hazmat = this.add.sprite(230, 220, 'hazmat_0').setScale(2.35);
    student.play('walk_student');
    hazmat.play('walk_hazmat');

    this.add
      .text(182, 305, 'Siswa SMK  →  APD Lab', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#38bdf8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    // Identity summary badge on left column
    const playerName = gameState.data.playerName || 'Praktikan';
    const playerClass = gameState.data.playerClass || 'Kelas X SMK';

    this.add
      .rectangle(182, 362, 232, 62, 0x1e293b, 0.95)
      .setStrokeStyle(2, 0x475569);

    this.add
      .text(182, 350, playerName, {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#facc15',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(182, 372, playerClass, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const lines = [
      'ALUR PRAKTIKUM BERURUTAN (2 TAHAP):',
      '0. Loker APD      : Seret/Pakai Jas Lab, Sarung Tangan, Kacamata',
      '1. Meja 1         : Atur rasio Minyak, Methanol (20%) & KOH (1%)',
      '2. Meja 2         : Transesterifikasi Tahap 1 (80% Methoxide, 60°C)',
      '3. Meja 3         : Penyaringan residu & sabun (Kertas Saring)',
      '4. Meja 4         : Transesterifikasi Tahap 2 (20%) & Pisah Gliserol',
      '5. Meja 5         : Cuci Air Hangat 50°C (pH 7) & Keringkan 100°C',
      '6. Ruang Uji Lab  : Uji Viskositas, pH, Titik Nyala & Sertifikat SNI',
      '',
      'KONTROL: [W A S D] / [Panah] Berjalan  |  [E] / [Spasi] Interaksi',
    ];

    this.add.text(322, 146, lines.join('\n'), {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#e2e8f0',
      lineSpacing: 8,
    });

    createPixelButton(
      this,
      width / 2 - 140,
      442,
      '← GANTI NAMA / KELAS',
      () => {
        sfx.click();
        this.scene.start('IdentityScene');
      },
      {
        width: 220,
        height: 44,
        bgColor: 0x334155,
        hoverColor: 0x475569,
        borderColor: 0x94a3b8,
        fontSize: '12px',
        scrollFactor: 0,
      },
    );

    createPixelButton(
      this,
      width / 2 + 120,
      442,
      'MASUK KE LABORATORIUM →',
      () => {
        sfx.success();
        this.scene.start('LabWorldScene');
      },
      {
        width: 280,
        height: 44,
        bgColor: 0x15803d,
        hoverColor: 0x16a34a,
        borderColor: 0x4ade80,
        fontSize: '14px',
        scrollFactor: 0,
      },
    );

    this.add
      .text(
        width / 2,
        484,
        'Credit Kelompok 9: Putra Raja Pratama  •  Cello Saputra  •  Chaikal Arda Ananta',
        {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: '#94a3b8',
        },
      )
      .setOrigin(0.5);
  }
}
