let audioCtx = null;
let bgmTimer = null;
let bgmTocando = false;
let bgmHabilitado = true;
let passoMelodia = 0;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const criarBufferRuido = (ctx, duracaoSegundos) => {
  const tamanho = Math.max(1, Math.floor(ctx.sampleRate * duracaoSegundos));
  const buffer = ctx.createBuffer(1, tamanho, ctx.sampleRate);
  const canal = buffer.getChannelData(0);
  for (let i = 0; i < tamanho; i++) {
    canal[i] = Math.random() * 2 - 1;
  }
  return buffer;
};

// Som alegre ao apertar START
export const tocarStart = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [440, 554.37, 659.25]; // Lá4, Dó#5, Mi5
  const agora = ctx.currentTime;

  notas.forEach((freq, i) => {
    const inicio = agora + i * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.001, inicio);
    gain.gain.linearRampToValueAtTime(0.11, inicio + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(inicio);
    osc.stop(inicio + 0.2);
  });
};

// Som de líquido sendo despejado (ruído filtrado + micro-bolhas)
export const tocarDespejar = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const agora = ctx.currentTime;
  const duracao = 0.45;

  const ruido = ctx.createBufferSource();
  ruido.buffer = criarBufferRuido(ctx, duracao);

  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.Q.setValueAtTime(1.4, agora);
  filtro.frequency.setValueAtTime(520, agora);
  filtro.frequency.exponentialRampToValueAtTime(1150, agora + duracao);

  const ganhoRuido = ctx.createGain();
  ganhoRuido.gain.setValueAtTime(0.001, agora);
  ganhoRuido.gain.linearRampToValueAtTime(0.11, agora + 0.05);
  ganhoRuido.gain.setValueAtTime(0.09, agora + duracao * 0.65);
  ganhoRuido.gain.exponentialRampToValueAtTime(0.001, agora + duracao);

  ruido.connect(filtro);
  filtro.connect(ganhoRuido);
  ganhoRuido.connect(ctx.destination);

  ruido.start(agora);
  ruido.stop(agora + duracao + 0.02);

  const temposBolha = [0.06, 0.15, 0.24, 0.33];
  temposBolha.forEach((offset, idx) => {
    const t = agora + offset;
    const osc = ctx.createOscillator();
    const gainBolha = ctx.createGain();

    osc.type = 'sine';
    const baseFreq = 340 + idx * 75 + Math.random() * 50;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, t + 0.06);

    gainBolha.gain.setValueAtTime(0.001, t);
    gainBolha.gain.linearRampToValueAtTime(0.035, t + 0.015);
    gainBolha.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gainBolha);
    gainBolha.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  });
};

// Clique curto para desfazer ou limpar
export const tocarClique = (tom = 260) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const agora = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(tom, agora);
  osc.frequency.exponentialRampToValueAtTime(tom * 0.75, agora + 0.08);

  gain.gain.setValueAtTime(0.08, agora);
  gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(agora);
  osc.stop(agora + 0.1);
};

// Aviso/erro quando erra ou passa da meta
export const tocarErro = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const agora = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(230, agora);
  osc.frequency.linearRampToValueAtTime(155, agora + 0.22);

  gain.gain.setValueAtTime(0.08, agora);
  gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.24);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(agora);
  osc.stop(agora + 0.25);
};

// Som de vitória ao abrir o quadro de Vitória
export const tocarVitoria = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notas = [523.25, 659.25, 783.99, 1046.5]; // Dó5, Mi5, Sol5, Dó6
  const agora = ctx.currentTime;

  notas.forEach((freq, i) => {
    const inicio = agora + i * 0.085;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.001, inicio);
    gain.gain.linearRampToValueAtTime(0.14, inicio + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(inicio);
    osc.stop(inicio + 0.3);
  });
};

// Som especial, animado e mais longo para a vitória final e encerramento
export const tocarVitoriaFinal = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const passos = [
    { freq: 523.25, delay: 0.0, dur: 0.14, ganho: 0.13 },  // Dó5
    { freq: 659.25, delay: 0.09, dur: 0.14, ganho: 0.13 }, // Mi5
    { freq: 783.99, delay: 0.18, dur: 0.14, ganho: 0.14 }, // Sol5
    { freq: 880.0, delay: 0.27, dur: 0.16, ganho: 0.14 },  // Lá5
    { freq: 783.99, delay: 0.38, dur: 0.14, ganho: 0.13 }, // Sol5
    { freq: 1046.5, delay: 0.48, dur: 0.44, ganho: 0.16 }, // Dó6
  ];

  const agora = ctx.currentTime;

  passos.forEach(({ freq, delay, dur, ganho }, idx) => {
    const inicio = agora + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.001, inicio);
    gain.gain.linearRampToValueAtTime(ganho, inicio + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(inicio);
    osc.stop(inicio + dur + 0.02);

    if (idx === passos.length - 1) {
      const brilho = ctx.createOscillator();
      const gainBrilho = ctx.createGain();
      brilho.type = 'sine';
      brilho.frequency.setValueAtTime(freq * 2, inicio + 0.03);

      gainBrilho.gain.setValueAtTime(0.0008, inicio + 0.03);
      gainBrilho.gain.linearRampToValueAtTime(0.06, inicio + 0.05);
      gainBrilho.gain.exponentialRampToValueAtTime(0.0008, inicio + dur + 0.05);

      brilho.connect(gainBrilho);
      gainBrilho.connect(ctx.destination);
      brilho.start(inicio + 0.03);
      brilho.stop(inicio + dur + 0.07);
    }
  });
};

// Som festivo de celebração exclusivo para a tela de encerramento ("concluido")
export const tocarCelebracaoFinal = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const agora = ctx.currentTime;

  const tocarPulso = (freq, delay, duracao, ganho, tipo = 'triangle') => {
    const inicio = agora + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.0008, inicio);
    gain.gain.linearRampToValueAtTime(ganho, inicio + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, inicio + duracao);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  };

  // 1. Chamada festiva inicial (acorde Dó maior arpejado)
  tocarPulso(523.25, 0.0, 0.14, 0.11, 'triangle');   // Dó5
  tocarPulso(659.25, 0.07, 0.14, 0.11, 'triangle');  // Mi5
  tocarPulso(783.99, 0.14, 0.18, 0.12, 'triangle');  // Sol5

  // 2. Corrida ascendente alegre
  tocarPulso(659.25, 0.28, 0.11, 0.11, 'triangle');  // Mi5
  tocarPulso(783.99, 0.36, 0.11, 0.12, 'triangle');  // Sol5
  tocarPulso(880.0, 0.44, 0.11, 0.12, 'triangle');   // Lá5
  tocarPulso(987.77, 0.52, 0.12, 0.13, 'triangle');  // Si5

  // 3. Acorde final de celebração (Dó6 + Sol6 + Mi7 suave)
  tocarPulso(1046.5, 0.64, 0.65, 0.16, 'triangle');  // Dó6
  tocarPulso(1567.98, 0.66, 0.62, 0.07, 'sine');     // Sol6 (brilho)
  tocarPulso(2637.02, 0.68, 0.55, 0.04, 'sine');     // Mi7 (cintilação)
};

// Musiquinha de fundo
const NOTAS_FOFAS = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.0, 783.99,
  523.25, 659.25, 783.99, 1046.5,
  880.0, 783.99, 659.25, 587.33,
];

const tocarNotaFundo = (freq) => {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running' || !bgmHabilitado) return;

  const agora = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, agora);

  // Volume bem baixinho (era 0.018, agora 0.006)
  gain.gain.setValueAtTime(0.0001, agora);
  gain.gain.linearRampToValueAtTime(0.004, agora + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, agora + 0.42);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(agora);
  osc.stop(agora + 0.45);
};

export const iniciarMusicaFundo = () => {
  bgmHabilitado = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (bgmTocando) return;
  bgmTocando = true;

  const tick = () => {
    if (!bgmHabilitado) return;
    if (ctx.state === 'running') {
      const nota = NOTAS_FOFAS[passoMelodia % NOTAS_FOFAS.length];
      tocarNotaFundo(nota);
      passoMelodia += 1;
    }
  };

  tick();
  bgmTimer = setInterval(tick, 460);
};

export const pararMusicaFundo = () => {
  bgmHabilitado = false;
  bgmTocando = false;
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
};