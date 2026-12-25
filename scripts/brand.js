// Pixel lettering is drawn at integer coordinates to keep the steps crisp at any scale.
const letters = {
  O: ['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
  D: ['1111100','1111110','1100111','1100011','1100011','1100011','1100111','1111110','1111100'],
  B: ['1111110','1111111','1100011','1100011','1111110','1100011','1100011','1111111','1111110'],
  I: ['1111','1111','0110','0110','0110','0110','0110','1111','1111'],
  T: ['11111111','11111111','00011000','00011000','00011000','00011000','00011000','00011000','00011000'],
  S: ['0111111','1111111','1100000','1100000','0111110','0000011','0000011','1111111','1111110'],
  G: ['01111','11000','11000','11011','11001','11001','01111'],
  A: ['01110','11011','11011','11111','11011','11011','11011'],
  M: ['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
  E: ['11111','11000','11000','11110','11000','11000','11111'],
  s: ['01111','11000','11000','01110','00011','00011','11110']
};

function stamp(ctx, rows, x, y, unit, color, stroke = 0) {
  ctx.fillStyle = color;
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      if (row[j] === '1') ctx.fillRect(x+j*unit-stroke, y+i*unit-stroke, unit+2*stroke, unit+2*stroke);
    }
  });
}

function lettering(canvas, small) {
  const ctx = canvas.getContext('2d');
  canvas.width = 560;
  canvas.height = small ? 92 : 198;
  function line(text, unit, gap, y, fill, border = 0) {
    const glyphs = Array.from(text, char => letters[char]);
    const width = glyphs.reduce((sum, rows) => sum + rows[0].length*unit + gap, -gap);
    let x = Math.round((canvas.width - width) / 2);
    for (const rows of glyphs) {
      stamp(ctx, rows, x, y, unit, fill, border);
      x += rows[0].length * unit + gap;
    }
  }
  if (small) {
    line('ODDBITS', 10, 10, 1, '#fff9ef');
    return;
  }
  const face = ctx.createLinearGradient(0, 10, 0, 101);
  [[0,'#fffdf5'],[.46,'#fff9ee'],[.47,'#f1e7ff'],[.85,'#e3ceff'],[.86,'#d7baff'],[1,'#c29bff']]
    .forEach(([at, color]) => face.addColorStop(at, color));
  for (let i=16; i>=0; i--) line('ODDBITS',10,10,10+i,'#180d36',6);
  for (let i=12; i>=0; i--) line('ODDBITS',10,10,10+i,'#57279d',2);
  line('ODDBITS',10,10,15,'#9260de');
  line('ODDBITS',10,10,10,face);
  line('GAMEs',7,18,143,'#28102e',5);
  line('GAMEs',7,18,137,'#311339',4);
  line('GAMEs',7,18,141,'#be4d32');
  line('GAMEs',7,18,136,'#ffb347');
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(280,160);
    ctx.scale(side,1);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(159,-3,58,6);
    ctx.fillRect(159,-3,9,10);
    ctx.fillRect(154,-8,9,12);
    stamp(ctx,['00100','01110','11111','01110','00100'],226,-10,4,'#ffb347');
    ctx.restore();
  }
}
lettering(document.querySelector('#title'),false);
document.querySelectorAll('.word').forEach(canvas => lettering(canvas,true));

const icons = {
  mail: ['111111111111','110000000011','101000000101','100100001001','100010010001','100001100001','100000000001','100000000001','111111111111'],
  play: ['11000000','11110000','11111100','11111111','11111111','11111100','11110000','11000000'],
  down: ['11000000011','01100000110','00110001100','00011011000','11001110011','01100100110','00110001100','00011011000','00001110000','00000100000'],
  chat: ['011111111110','111111111111','111111111111','111001100111','111001100111','111111111111','111111111111','011111111110','001110000000','001100000000'],
  star: ['00000100000','00001110000','00001110000','11111111111','01111111110','00111111100','00111111100','00111011100','01110001110','01000000010'],
  heart: ['01110001110','11111011111','11111111111','11111111111','01111111110','00111111100','00011111000','00001110000','00000100000'],
  music: ['00001111111','00001111111','00001000001','00001000001','00001000001','00001000111','00111001111','01111001111','11111000110','01110000000'],
  brush: ['00000000011','00000000111','00000001110','00000011100','00000111000','00001110000','00110100000','01111000000','01111000000','11110000000'],
  pad: ['0011100011100','0111111111110','1110111111011','1100011101111','1110111111111','1111111111111','1111000001111','1110000000111'],
  mute: ['0000110000000','0001110000000','0011110010001','1111110001010','1111110000100','1111110001010','0011110010001','0001110000000','0000110000000'],
  sound: ['0000110000100','0001110010010','0011110001001','1111110101001','1111110101001','1111110101001','0011110001001','0001110010010','0000110000100']
};

function paintIcon(element, name) {
  const rows = icons[name];
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  canvas.setAttribute('aria-hidden','true');
  stamp(canvas.getContext('2d'),rows,0,0,1,getComputedStyle(element).color);
  element.replaceChildren(canvas);
}
document.querySelectorAll('[data-icon]').forEach(element => paintIcon(element,element.dataset.icon));
