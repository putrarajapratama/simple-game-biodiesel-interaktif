import Phaser from 'phaser';
import { gameState } from '../state/GameState';
import { sfx } from '../ui/PixelUI';

export class IdentityScene extends Phaser.Scene {
  private overlayEl?: HTMLDivElement;

  constructor() {
    super('IdentityScene');
  }

  create(): void {
    const { width, height } = this.scale;

    this.add.tileSprite(width / 2, height / 2, width, height, 'lab_floor').setTint(0x334155);

    this.removeOverlay();

    const overlay = document.createElement('div');
    overlay.id = 'identity-overlay';
    overlay.style.cssText = [
      'position: fixed',
      'inset: 0',
      'display: flex',
      'align-items: center',
      'justify-content: center',
      'z-index: 1000',
      'padding: 16px',
      'pointer-events: auto',
    ].join(';');

    overlay.innerHTML = `
      <form id="identity-form" style="
        width: 100%;
        max-width: 480px;
        background: rgba(15, 23, 42, 0.97);
        border: 4px solid #38bdf8;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
        padding: 28px 30px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        font-family: monospace;
        color: #e2e8f0;
        box-sizing: border-box;
      ">
        <div style="text-align: center;">
          <div style="font-size: 24px; font-weight: bold; color: #facc15; letter-spacing: 1px;">
            BIODIESEL LAB SIMULATOR
          </div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 6px;">
            Masukkan Nama &amp; Kelas sebelum masuk ke laboratorium
          </div>
        </div>

        <div style="
          background: #1e293b;
          border: 2px solid #334155;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        ">
          <div style="display: flex; flex-direction: column; gap: 6px;">
            <label for="input-name" style="font-size: 12px; color: #facc15; font-weight: bold;">
              NAMA LENGKAP
            </label>
            <input
              id="input-name"
              type="text"
              maxlength="24"
              placeholder="Contoh: Putra Pratama"
              autocomplete="off"
              style="
                width: 100%;
                padding: 10px 12px;
                background: #0f172a;
                color: #f8fafc;
                border: 2px solid #475569;
                font-family: monospace;
                font-size: 14px;
                outline: none;
                box-sizing: border-box;
              "
            />
          </div>

          <div style="display: flex; flex-direction: column; gap: 6px;">
            <label for="input-class" style="font-size: 12px; color: #38bdf8; font-weight: bold;">
              KELAS
            </label>
            <input
              id="input-class"
              type="text"
              maxlength="18"
              placeholder="Contoh: X PPLG 1"
              autocomplete="off"
              style="
                width: 100%;
                padding: 10px 12px;
                background: #0f172a;
                color: #f8fafc;
                border: 2px solid #475569;
                font-family: monospace;
                font-size: 14px;
                outline: none;
                box-sizing: border-box;
              "
            />
          </div>
        </div>

        <div id="form-error" style="
          min-height: 16px;
          font-size: 12px;
          color: #f87171;
          font-weight: bold;
          text-align: center;
        "></div>

        <button
          type="submit"
          style="
            width: 100%;
            padding: 12px 16px;
            background: #15803d;
            color: #f8fafc;
            border: 3px solid #4ade80;
            font-family: monospace;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
            letter-spacing: 0.5px;
          "
        >
          LANJUT KE MENU PRAKTIKUM →
        </button>

        <div style="
          text-align: center;
          font-size: 10px;
          color: #94a3b8;
          border-top: 1px solid #334155;
          padding-top: 10px;
          line-height: 1.5;
        ">
          <span style="color: #facc15; font-weight: bold;">Karya Kelompok 9:</span>
          Putra Raja Pratama • Cello Saputra • Chaikal Arda Ananta
        </div>
      </form>
    `;

    document.body.appendChild(overlay);
    this.overlayEl = overlay;

    const form = overlay.querySelector('#identity-form') as HTMLFormElement | null;
    const nameInput = overlay.querySelector('#input-name') as HTMLInputElement | null;
    const classInput = overlay.querySelector('#input-class') as HTMLInputElement | null;
    const errorDiv = overlay.querySelector('#form-error') as HTMLDivElement | null;

    if (nameInput && gameState.data.playerName) {
      nameInput.value = gameState.data.playerName;
    }
    if (classInput && gameState.data.playerClass) {
      classInput.value = gameState.data.playerClass;
    }

    [nameInput, classInput].forEach((el) => {
      el?.addEventListener('focus', () => {
        el.style.borderColor = '#38bdf8';
      });
      el?.addEventListener('blur', () => {
        el.style.borderColor = '#475569';
      });
      el?.addEventListener('keydown', (ev: KeyboardEvent) => {
        ev.stopPropagation();
      });
    });

    form?.addEventListener('submit', (ev: Event) => {
      ev.preventDefault();
      const nameVal = (nameInput?.value ?? '').trim();
      const classVal = (classInput?.value ?? '').trim();

      if (!nameVal || !classVal) {
        sfx.error();
        if (errorDiv) {
          errorDiv.textContent = '⚠ Nama Lengkap dan Kelas wajib diisi!';
        }
        return;
      }

      sfx.success();
      gameState.data.playerName = nameVal;
      gameState.data.playerClass = classVal;
      this.removeOverlay();
      this.scene.start('MenuScene');
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.removeOverlay());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.removeOverlay());

    nameInput?.focus();
  }

  private removeOverlay(): void {
    if (this.overlayEl) {
      this.overlayEl.remove();
      this.overlayEl = undefined;
    }
  }
}
