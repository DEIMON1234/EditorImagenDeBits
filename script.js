// 🎨 Referencias a elementos
const canvas = document.getElementById('bitmapCanvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('fileInput');
const colorPicker = document.getElementById('colorPicker');

/* ============================================================
   📌 Utilidades
============================================================ */

// Convierte HEX a RGB
const hexToRgb = hex => {
  const bigint = parseInt(hex.slice(1), 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
};

// Aplica un filtro a toda la imagen
function applyFilter(processPixel) {
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b, a] = [d[i], d[i+1], d[i+2], d[i+3]];
    const { nr, ng, nb, na } = processPixel(r, g, b, a);
    d[i]     = nr;
    d[i + 1] = ng;
    d[i + 2] = nb;
    d[i + 3] = na;
  }
  ctx.putImageData(img, 0, 0);
}

/* ============================================================
   📌 Funciones de edición
============================================================ */

// Patrón inicial
function drawInitialBitmap() {
  const img = ctx.createImageData(canvas.width, canvas.height);
  const d = img.data;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      const shade = Math.floor((x + y) / 3) % 256;
      d[i] = d[i + 1] = d[i + 2] = shade;
      d[i + 3] = 255; // alpha
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Invertir colores
function invertColors() {
  applyFilter((r, g, b, a) => ({
    nr: 255 - r,
    ng: 255 - g,
    nb: 255 - b,
    na: a
  }));
}

// Escala de grises
function grayscale() {
  applyFilter((r, g, b, a) => {
    const avg = (r + g + b) / 3;
    return { nr: avg, ng: avg, nb: avg, na: a };
  });
}

// Sepia
function sepia() {
  applyFilter((r, g, b, a) => {
    return {
      nr: Math.min(0.393 * r + 0.769 * g + 0.189 * b, 255),
      ng: Math.min(0.349 * r + 0.686 * g + 0.168 * b, 255),
      nb: Math.min(0.272 * r + 0.534 * g + 0.131 * b, 255),
      na: a
    };
  });
}

// Brillo (+/- 50 por defecto)
function adjustBrightness(amount = 50) {
  applyFilter((r, g, b, a) => {
    return {
      nr: Math.min(Math.max(r + amount, 0), 255),
      ng: Math.min(Math.max(g + amount, 0), 255),
      nb: Math.min(Math.max(b + amount, 0), 255),
      na: a
    };
  });
}

// Contraste (+/- 40 por defecto)
function adjustContrast(amount = 40) {
  const factor = (259 * (amount + 255)) / (255 * (259 - amount));
  applyFilter((r, g, b, a) => {
    return {
      nr: Math.min(Math.max(factor * (r - 128) + 128, 0), 255),
      ng: Math.min(Math.max(factor * (g - 128) + 128, 0), 255),
      nb: Math.min(Math.max(factor * (b - 128) + 128, 0), 255),
      na: a
    };
  });
}

// Limpiar canvas
function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Exportar a PNG
function exportPNG() {
  const link = document.createElement('a');
  link.download = `bitmap_edit_${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/* ============================================================
   📌 Eventos
============================================================ */

// Cargar imagen
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

// Pintar píxel al hacer clic
canvas.addEventListener('click', e => {
  const { offsetX: x, offsetY: y } = e;
  const rgb = hexToRgb(colorPicker.value);

  const img = ctx.createImageData(1, 1);
  const d = img.data;
  d[0] = rgb.r;
  d[1] = rgb.g;
  d[2] = rgb.b;
  d[3] = 255;

  ctx.putImageData(img, x, y);
});

/* ============================================================
   📌 Inicialización
============================================================ */
drawInitialBitmap();
