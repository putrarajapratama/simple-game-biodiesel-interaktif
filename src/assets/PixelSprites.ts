import Phaser from 'phaser';

type Palette = Record<string, string>;

const PALETTE: Palette = {
  '.': 'transparent',
  'K': '#111827', // crisp dark pixel outline
  'H': '#6b4226', // hair base
  'h': '#4a2c18', // hair shadow
  'S': '#f4bd92', // skin
  's': '#dc9666', // skin shadow
  'W': '#f8fafc', // white shirt / suit / glass highlight
  'w': '#cbd5e1', // light grey shading
  'A': '#e0f2fe', // hazmat ice-blue tint
  'a': '#bae6fd', // hazmat deeper ice-blue
  'G': '#64748b', // grey pants / metal
  'g': '#475569', // dark metal
  'B': '#1e293b', // dark slate / shoes
  'R': '#ef4444', // red emblem / methanol / APAR
  'r': '#b91c1c', // dark red
  'C': '#38bdf8', // cyan visor / mask / H2O
  'c': '#0284c7', // deep visor blue / gloves
  'b': '#1d4ed8', // blue base
  'Y': '#facc15', // biodiesel gold / hard hat
  'y': '#ca8a04', // waste cooking oil amber
  'O': '#f97316', // orange flame / marker
  'E': '#22c55e', // green B100 / LCD
  'e': '#15803d', // dark green
  'P': '#a855f7', // purple KOH cap
  'M': '#78350f', // glycerol / pipet bulb
  'L': '#e2e8f0', // glass / silver
};

function drawGrid(
  scene: Phaser.Scene,
  key: string,
  grid: string[],
  scale = 3,
): void {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }

  const height = grid.length;
  const width = grid[0].length;
  const canvasTex = scene.textures.createCanvas(key, width * scale, height * scale);
  if (!canvasTex) return;

  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < height; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = PALETTE[ch];
      if (!color || color === 'transparent') continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  canvasTex.refresh();
}

// 18x22 high-detail student sprite matching reference image 1
function buildStudentFrame(step: 0 | 1 | 2): string[] {
  const armL = step === 1 ? 'W' : 'S';
  const armR = step === 2 ? 'W' : 'S';
  const l1 = step === 1 ? 'G' : 'B';
  const l2 = step === 2 ? 'G' : 'B';

  return [
    '.....KKKKKKKK.....',
    '....KHHHHHHHHK....',
    '...KHHHhHHhHHHK...',
    '..KHHHHhHHhHHHHK..',
    '..KHHhSSSSSShHHK..',
    '..KHSSSSSSSSSSHK..',
    '..KHSSKSSSSKSSHK..',
    '..KHSSKSSSSKSSHK..',
    '..KSSSSSSSSSSSSK..',
    '...KSSssssssSSK...',
    '...KKKWWWWWWKKK...',
    '..KWWwWWWWWWwWWK..',
    `.K${armL}KWWWWWWWRbWK${armR}K.`,
    `.KSKWWWWWWWWWWKSK.`,
    '.KKKWWWWWWWWWWKKK.',
    '...KGGGGGGGGGGK...',
    '...KGGGGKKGGGGK...',
    '...KGGGKKKKGGGK...',
    `...K${l1}GK....KG${l2}K...`,
    `...K${l1}BK....KB${l2}K...`,
    `..KBBBK....KBBBK..`,
    '..KKKKK....KKKKK..',
  ];
}

// 18x22 high-detail white-blue Hazmat / APD sprite matching reference image 1
function buildHazmatFrame(step: 0 | 1 | 2): string[] {
  const armL = step === 1 ? 'W' : 'c';
  const armR = step === 2 ? 'W' : 'c';
  const l1 = step === 1 ? 'a' : 'W';
  const l2 = step === 2 ? 'a' : 'W';

  return [
    '.....KKKKKKKK.....',
    '....KAAWWWWAAK....',
    '...KAAWWWWWWAAK...',
    '..KAAccccccccAAK..',
    '..KAcWCCCCCCWcAK..',
    '..KAcWWcWWcWWcAK..',
    '..KAcWWWWWWWWcAK..',
    '..KAAcCCCCCCcAAK..',
    '..KAAcCCCCCCcAAK..',
    '...KKAAAAAAAAKK...',
    '...KKAWWWWWWAKK...',
    '..KAAWWWWWWWWAAK..',
    `.K${armL}KAAWWWWWWWWAAK${armR}K.`,
    `.KcKAAWWWWWWWWAAKcK.`,
    '.KKKAAWWWWWWWWAAKKK.',
    '...KAAWWWWWWWWAAK...',
    '...KAAWWKKWWAAK...',
    '...KAAWKKKKWAAK...',
    `...K${l1}AK....KA${l2}K...`,
    `...K${l1}WK....KW${l2}K...`,
    `..KAAWK....KWAAK..`,
    '..KKKKK....KKKKK..',
  ];
}

export function generatePixelTextures(scene: Phaser.Scene): void {
  // Character walk cycles
  ([0, 1, 2] as const).forEach((frame) => {
    drawGrid(scene, `student_${frame}`, buildStudentFrame(frame), 3);
    drawGrid(scene, `hazmat_${frame}`, buildHazmatFrame(frame), 3);
  });

  if (!scene.anims.exists('walk_student')) {
    scene.anims.create({
      key: 'walk_student',
      frames: [{ key: 'student_1' }, { key: 'student_0' }, { key: 'student_2' }, { key: 'student_0' }],
      frameRate: 8,
      repeat: -1,
    });
  }
  if (!scene.anims.exists('walk_hazmat')) {
    scene.anims.create({
      key: 'walk_hazmat',
      frames: [{ key: 'hazmat_1' }, { key: 'hazmat_0' }, { key: 'hazmat_2' }, { key: 'hazmat_0' }],
      frameRate: 8,
      repeat: -1,
    });
  }

  // Animated Bunsen Burner (2 frames)
  drawGrid(
    scene,
    'equip_bunsen_0',
    [
      '....KK....',
      '...KOYK...',
      '...KOYK...',
      '...KCCK...',
      '...KLLK...',
      '...KLLK...',
      '..KbbbbK..',
      '.KKKKKKKK.',
    ],
    4,
  );
  drawGrid(
    scene,
    'equip_bunsen_1',
    [
      '...KYYK...',
      '...KOYK...',
      '..KOOYYK..',
      '...KCCK...',
      '...KLLK...',
      '...KLLK...',
      '..KbbbbK..',
      '.KKKKKKKK.',
    ],
    4,
  );
  if (!scene.anims.exists('bunsen_flame')) {
    scene.anims.create({
      key: 'bunsen_flame',
      frames: [{ key: 'equip_bunsen_0' }, { key: 'equip_bunsen_1' }],
      frameRate: 6,
      repeat: -1,
    });
  }

  // Floating orange pointer
  drawGrid(
    scene,
    'marker_arrow',
    [
      'KKKKKKKKKK',
      'KOOOOOOOOK',
      '.KOOOOOOK.',
      '..KOOOOK..',
      '...KOOK...',
      '....KK....',
    ],
    3,
  );

  // Metal 3-bay APD Locker matching image 4
  drawGrid(
    scene,
    'prop_locker',
    [
      'KKKKKKKKKKKKKKKKKKKKKKKK',
      'KGGGGGGGGGGGGGGGGGGGGGGK',
      'KGgKKGYYKGwRKKGgKKCCKRKK',
      'KGgKKWWWWWWWWKGgKKcBKbYK',
      'KGgKKWWWWWWWWKGgKKcBKYEK',
      'KGgKKWWWWWWWWKGgKKBBKYEK',
      'KGgKKwWWWWWWwKGgKKRRKbbK',
      'KGgKKKBBKKBBKKGgKKGgKKGK',
      'KKKKKKKKKKKKKKKKKKKKKKKK',
    ],
    5,
  );

  // Detailed Lab Equipment matching images 2 & 3
  drawGrid(
    scene,
    'equip_beaker',
    [
      '.KKKKKKKKKK.',
      'KLLWWWWWWLLK',
      '.KL......LK.',
      '.KL....wwLK.',
      '.KLWW..wwLK.',
      '.KLCCCCCCLK.',
      '.KLCCCCCCLK.',
      '.KLLLLLLLLK.',
      '..KKKKKKKK..',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_water_pump',
    [
      '...KKKKKK...',
      '..KBBBBBBK..',
      '.KBggWWggBK.',
      'KCBggggggBCK',
      'KC.KBBBBK.CK',
      '...KBBBBK.CK',
      '..KKKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_lakmus',
    [
      '.KKKKKKKKKK.',
      'KWWbbWRRWWWK',
      'KWWbbWRRWWWK',
      'KWWbbWRRWWWK',
      'KWWbbWRRWWWK',
      '.KKKKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_scale',
    [
      '..KKKKKKKK..',
      '.KLLLLLLLLK.',
      '.KLGLLLLGLK.',
      '.KLGLLLLGLK.',
      '.KLLGGGGLLK.',
      'KKLLLLLLLLKK',
      'KLLEEEEEELLK',
      'KLEcbbbbccLK',
      'KKKKKKKKKKKK',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_three_neck',
    [
      '....KKKK....',
      '.KK.KLLK.KK.',
      'KLLKKLLKKLLK',
      '.KLLLLLLLLK.',
      '.KLyyyyyyLK.',
      'KLLYYYYYYLLK',
      'KLLYYYYYYLLK',
      '.KKKKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_stirrer',
    [
      '...KKKKKK...',
      '..KLLCCLLK..',
      '..KLLCCLLK..',
      '..KKKKKKKK..',
      '.KLLLLLLLLK.',
      'KbbbbbbbbbbK',
      'KbEEbbOObbGK',
      'KKKKKKKKKKKK',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_separator',
    [
      '.KK..KKKK...',
      '.KB.KLLLLK..',
      '.KBKLLYYLLK.',
      '.KBKLLYYLLK.',
      '.KB.KLMMLK..',
      '.KB..KRRK...',
      '.KB..KLLK...',
      'KKKKKKKKKK..',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_pipet',
    [
      '......KKK.',
      '.....KMMMK',
      '....KMMMK.',
      '...KLLLK..',
      '..KLLLK...',
      '.KLLK.....',
      'KKK.......',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_thermometer',
    [
      '..KKK..',
      '.KLLLK.',
      '.KLRKK.',
      '.KLRKK.',
      '.KLRKK.',
      'KLRRRLK',
      '.KKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_test_rack',
    [
      '.KKKKKKKKKK.',
      '.KLRLGLCLYK.',
      '.KLRLGLCLYK.',
      'KKKKKKKKKKKK',
      '.KB......BK.',
      'KKKKKKKKKKKK',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_wash_bottle',
    [
      '..KKKKKK....',
      '.KK....K....',
      '..KCCCCK....',
      '.KCCCCCCK...',
      '.KCCWWCCK...',
      '.KCCCCCCK...',
      '.KKKKKKKK...',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_jelantah',
    [
      '.KKKKKKKKK..',
      '.KBBKyyyyK..',
      'KyyyyyyyyyK.',
      'KyyWWWWWyyK.',
      'KyyWWWWWyyK.',
      'KyyyyyyyyyK.',
      '.KKKKKKKKK..',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_methanol',
    [
      '..KKKKKK..',
      '..KRRRRK..',
      '.KLLLLLLK.',
      '.KRRRRRRK.',
      '.KRRORRRK.',
      '.KLLLLLLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_koh',
    [
      '..KKKKKK..',
      '..KPPPPK..',
      '.KLLLLLLK.',
      '.KPWWWWPK.',
      '.KPPPPPPK.',
      '.KLLLLLLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'equip_b100',
    [
      '..KKKKKK..',
      '..KBBBBK..',
      '.KEEEEEEK.',
      '.KEWWWWEEK',
      '.KEEEEEEK.',
      '.KEEEEEEK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  // Wall decorations matching image 3
  drawGrid(
    scene,
    'decor_extinguisher',
    [
      '..KKKK..',
      '.KBBBBK.',
      '.KRRRRK.',
      '.KRWWRK.',
      '.KRRRRK.',
      '.KRRRRK.',
      '.KKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'decor_hazard',
    [
      '..KK..KK..',
      '.KOOKKRRK.',
      '.KOOKKRRK.',
      '..KK..KK..',
      '.KWWKKEEK.',
      '.KWWKKEEK.',
      '..KK..KK..',
    ],
    4,
  );

  drawGrid(
    scene,
    'decor_cabinet',
    [
      'KKKKKKKKKKKKKK',
      'KGGGGGGGGGGGGK',
      'KGKCCKKRRKKPKK',
      'KGGGGGGGGGGGGK',
      'KGKYYKKEEKKMMK',
      'KGGGGGGGGGGGGK',
      'KKKKKKKKKKKKKK',
    ],
    4,
  );

  // APD Icons
  drawGrid(
    scene,
    'icon_coat',
    [
      '..KKK..KKK..',
      '.KWWKKKKWWK.',
      'KWWWWWWWWWWK',
      'KWWKWWWWKWWK',
      'KWWKWwWWKWWK',
      '.KKKWWWWKKK.',
      '...KWWWWK...',
      '...KKKKKK...',
    ],
    4,
  );

  drawGrid(
    scene,
    'icon_gloves',
    [
      '...KK.KK....',
      '..KCCKCCK...',
      '.KCCCCCCCK..',
      'KCCCCCCCCCK.',
      '.KCCCCCCCK..',
      '..KKKKKKK...',
    ],
    4,
  );

  drawGrid(
    scene,
    'icon_goggles',
    [
      '.KKKKKKKKKK.',
      'KCCCCCCCCCCK',
      'KCWCCKKCCWCK',
      'KCCCCKKCCCCK',
      '.KKKK..KKKK.',
    ],
    4,
  );

  // Carryable items
  drawGrid(
    scene,
    'item_methoxide',
    [
      '.KKKKKKKK.',
      '.KL....LK.',
      '.KLCCCCLK.',
      '.KLyyyyLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_reacted',
    [
      '..KKKK..',
      '.KLLLLK.',
      'KLYYYYLK',
      'KLYMMYLK',
      '.KKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_raw_biodiesel',
    [
      '.KKKKKKKK.',
      '.KL....LK.',
      '.KLYYYYLK.',
      '.KLYyyYLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_ready_biodiesel',
    [
      '..KKKK..',
      '.KBBBBK.',
      '.KEEEEK.',
      '.KEWWEEK',
      '.KKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_report',
    [
      '.KKKKKKKK.',
      '.KWWWWWWK.',
      '.KWKKKKWK.',
      '.KWGGGGWK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  // Extra item textures for 2-stage flow
  drawGrid(
    scene,
    'item_reacted1',
    [
      '..KKKKKK..',
      '.KLOOOOLK.',
      'KLYYYYYYLK',
      'KLYMMYYYLK',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_raw_oil_mix',
    [
      '.KKKKKKKK.',
      '.KLCCCCLK.',
      '.KLYYYYLK.',
      '.KLYyyYLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  drawGrid(
    scene,
    'item_filtered',
    [
      '.KKKKKKKK.',
      '.KLyyyyLK.',
      '.KLYyyYLK.',
      '.KLYyyYLK.',
      '.KKKKKKKK.',
    ],
    4,
  );

  // Clean lab floor tiles
  if (!scene.textures.exists('lab_floor')) {
    const tex = scene.textures.createCanvas('lab_floor', 32, 32);
    if (tex) {
      const ctx = tex.getContext();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(1, 1, 30, 30);
      ctx.fillStyle = '#d4dde8';
      ctx.fillRect(2, 2, 13, 13);
      ctx.fillRect(17, 17, 13, 13);
      tex.refresh();
    }
  }

  if (!scene.textures.exists('test_floor')) {
    const tex = scene.textures.createCanvas('test_floor', 32, 32);
    if (tex) {
      const ctx = tex.getContext();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(1, 1, 30, 30);
      ctx.fillStyle = '#bfdbfe';
      ctx.fillRect(2, 2, 13, 13);
      ctx.fillRect(17, 17, 13, 13);
      tex.refresh();
    }
  }
}

export function getScientistTextureKey(
  coat: boolean,
  gloves: boolean,
  goggles: boolean,
): string {
  return coat && gloves && goggles ? 'hazmat_0' : 'student_0';
}

export function getCarryTextureKey(item: string | null): string | null {
  switch (item) {
    case 'raw_oil_mix':
      return 'item_methoxide';
    case 'reacted1_mix':
      return 'item_reacted';
    case 'filtered_mix':
      return 'item_raw_biodiesel';
    case 'reacted2_mix':
      return 'item_raw_biodiesel';
    case 'raw_biodiesel':
      return 'item_raw_biodiesel';
    case 'ready_biodiesel':
      return 'item_ready_biodiesel';
    case 'lab_report':
      return 'item_report';
    default:
      return null;
  }
}
