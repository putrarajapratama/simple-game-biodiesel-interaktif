export type CarryItemId =
  | null
  | 'raw_oil_mix'       // step 1 → step 2
  | 'reacted1_mix'      // step 2 → step 3 (filtered)
  | 'filtered_mix'      // step 3 → step 4
  | 'reacted2_mix'      // step 4 → step 5
  | 'raw_biodiesel'     // step 5 → step 6
  | 'ready_biodiesel';  // step 6 → step 7 (Ruang Uji)

export const CARRY_ITEM_LABELS: Record<Exclude<CarryItemId, null>, string> = {
  raw_oil_mix:      'Campuran Minyak + Methoxide 80%',
  reacted1_mix:     'Hasil Reaksi Tahap 1',
  filtered_mix:     'Hasil Penyaringan',
  reacted2_mix:     'Hasil Reaksi Tahap 2',
  raw_biodiesel:    'Biodiesel Mentah (kotor)',
  ready_biodiesel:  'Botol Biodiesel B100 Siap Uji',
};

export interface APDState {
  labCoat: boolean;
  gloves: boolean;
  goggles: boolean;
}

export interface RatioData {
  oilMl: number;    // target 100 mL
  methanolMl: number; // target 20 mL  (20% dari minyak, rasio molar 6:1)
  kohGrams: number;   // target 1.0 g  (1% dari massa minyak)
}

export interface GameData {
  playerName: string;
  playerClass: string;
  step: number;
  // 0: APD, 1: Persiapan, 2: Trans.1, 3: Penyaringan, 4: Trans.2, 5: Cuci, 6: Ruang Uji, 7: Selesai
  apd: APDState;
  carrying: CarryItemId;
  placedAtStep: Record<number, boolean>;
  completedStep: Record<number, boolean>;
  score: number;
  mistakes: number;
  // step 1 ratio result
  ratioResult: RatioData | null;
  // step 2: how much KOH+methanol used (80%)
  trans1KohUsed: number;
  trans1MethanolUsed: number;
  // step 4: remaining 20%
  trans2Done: boolean;
  // quality values
  purityScore: number;
  viscosityValue: number;
  flashPointValue: number;
  finalPh: number;
}

class GameStateManager {
  public data: GameData = this.createInitialState();

  private createInitialState(keepIdentity = false): GameData {
    return {
      playerName: keepIdentity ? this.data.playerName : '',
      playerClass: keepIdentity ? this.data.playerClass : '',
      step: 0,
      apd: { labCoat: false, gloves: false, goggles: false },
      carrying: null,
      placedAtStep: {},
      completedStep: {},
      score: 0,
      mistakes: 0,
      ratioResult: null,
      trans1KohUsed: 0,
      trans1MethanolUsed: 0,
      trans2Done: false,
      purityScore: 95,
      viscosityValue: 4.1,
      flashPointValue: 138,
      finalPh: 7,
    };
  }

  public reset(): void {
    this.data = this.createInitialState(Boolean(this.data?.playerName));
  }

  public addScore(points: number): void {
    this.data.score = Math.max(0, this.data.score + points);
  }

  public addMistake(penalty = 5): void {
    this.data.mistakes += 1;
    this.data.score = Math.max(0, this.data.score - penalty);
  }

  public isAPDComplete(): boolean {
    const { labCoat, gloves, goggles } = this.data.apd;
    return labCoat && gloves && goggles;
  }
}

export const gameState = new GameStateManager();
