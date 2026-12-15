import React, { useState, useEffect } from 'react';
import {
  tocarStart,
  tocarDespejar,
  tocarClique,
  tocarErro,
  tocarVitoria,
  tocarVitoriaFinal,
  tocarCelebracaoFinal,
  iniciarMusicaFundo,
  pararMusicaFundo,
} from './utils/sound';


// --- Lógica Matemática Exata (Sem Float) ---
const mdc = (a, b) => (b === 0 ? a : mdc(b, a % b));

const simplificar = ({ num, den }) => {
  if (num === 0) return { num: 0, den: 1 };
  const divisor = mdc(Math.abs(num), Math.abs(den));
  return { num: num / divisor, den: den / divisor };
};

const somarLista = (lista) => {
  return lista.reduce(
    (acc, f) =>
      simplificar({
        num: acc.num * f.den + f.num * acc.den,
        den: acc.den * f.den,
      }),
    { num: 0, den: 1 }
  );
};

const comparar = (f1, f2) => {
  const diff = f1.num * f2.den - f2.num * f1.den;
  if (diff < 0) return -1;
  if (diff > 0) return 1;
  return 0;
};


// --- Fases (BNCC EF05MA04) --// 
const FASES = [
  {
    id: 1,
    titulo: 'Experimento 1',
    instrucao: 'Preciso de exatamente metade (1/2) de solução usando frascos de 1/4!',
    meta: { num: 1, den: 2 },
    pecas: [{ num: 1, den: 4, cor: '#3b82f6', borda: '#1d4ed8' }],
  },
  {
    id: 2,
    titulo: 'Experimento 2',
    instrucao: 'Prepare exatamente 2/3 da solução. Nem todos os frascos servem!',
    meta: { num: 2, den: 3 },
    pecas: [
      { num: 1, den: 6, cor: '#a855f7', borda: '#7e22ce' },
      { num: 1, den: 4, cor: '#14b8a6', borda: '#0f766e' },
    ],
  },
  {
    id: 3,
    titulo: 'Experimento 3',
    instrucao: 'Combine frascos diferentes para atingir exatamente 3/4 de solução!',
    meta: { num: 3, den: 4 },
    pecas: [
      { num: 1, den: 2, cor: '#f97316', borda: '#c2410c' },
      { num: 1, den: 8, cor: '#3b82f6', borda: '#1d4ed8' },
    ],
  },
  {
    id: 4,
    titulo: 'Experimento 4',
    instrucao: 'Agora precisamos de exatamente 3/5. Escolha o reagente compatível!',
    meta: { num: 3, den: 5 },
    pecas: [
      { num: 1, den: 10, cor: '#ec4899', borda: '#be185d' },
      { num: 1, den: 4, cor: '#14b8a6', borda: '#0f766e' },
    ],
  },
  {
    id: 5,
    titulo: 'Experimento 5',
    instrucao: 'Desafio final! Combine os frascos para atingir exatamente 5/6 da solução.',
    meta: { num: 5, den: 6 },
    pecas: [
      { num: 1, den: 2, cor: '#f97316', borda: '#c2410c' },
      { num: 1, den: 3, cor: '#8b5cf6', borda: '#6d28d9' },
      { num: 1, den: 12, cor: '#0ea5e9', borda: '#0369a1' },
    ],
  },
];

export default function App() {
  const [tela, setTela] = useState('inicio'); // 'inicio' | 'jogando' | 'concluido'
  const [faseIndex, setFaseIndex] = useState(0);
  const [selecionadas, setSelecionadas] = useState([]);
  const [despejando, setDespejando] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [modalVitoria, setModalVitoria] = useState(false);
  const [somAtivo, setSomAtivo] = useState(true);

  useEffect(() => {
      if (!somAtivo) {
        pararMusicaFundo();
        return;
      }

      const liberarAudio = () => {
        iniciarMusicaFundo();
      };

      iniciarMusicaFundo();
      window.addEventListener('pointerdown', liberarAudio, { once: true });
      window.addEventListener('keydown', liberarAudio, { once: true });

      return () => {
        window.removeEventListener('pointerdown', liberarAudio);
        window.removeEventListener('keydown', liberarAudio);
        pararMusicaFundo();
      };
    }, [somAtivo]);

  useEffect(() => {
      if (!modalVitoria || !somAtivo) return;

      if (faseIndex === FASES.length - 1) {
        tocarVitoriaFinal();
      } else {
        tocarVitoria();
      }
    }, [modalVitoria, somAtivo, faseIndex]);

    useEffect(() => {
    if (tela === 'concluido' && somAtivo) {
      tocarCelebracaoFinal();
    }
  }, [tela, somAtivo]);

  const fase = FASES[faseIndex];
  const totalAtual = somarLista(selecionadas);

  const ALTURA_COPO = 210;
  const LARGURA_COPO = 130;
  const yMeta = ALTURA_COPO - (fase.meta.num / fase.meta.den) * ALTURA_COPO;

  const adicionarPeca = (peca) => {
    if (despejando) return;

    const proximoTotal = somarLista([...selecionadas, peca]);
    if (proximoTotal.num > proximoTotal.den) {
      if (somAtivo) tocarErro();
      setFeedback({
        tipo: 'erro',
        texto: 'Essa dose transborda o frasco! Desfaça ou escolha um frasco menor.',
      });
      return;
    }

    setFeedback(null);
    if (somAtivo) tocarDespejar();
    setDespejando({ ...peca, animId: crypto.randomUUID() });

    setTimeout(() => {
      setSelecionadas((prev) => [...prev, { ...peca, uid: crypto.randomUUID() }]);
    }, 300);

    setTimeout(() => {
      setDespejando(null);
    }, 750);
  };

  const desfazer = () => {
    if (somAtivo) tocarClique(300);
    setFeedback(null);
    setSelecionadas((prev) => prev.slice(0, -1));
  };

  const limpar = () => {
    if (somAtivo) tocarClique(200);
    setFeedback(null);
    setSelecionadas([]);
  };

  const validar = () => {
    const resultado = comparar(totalAtual, fase.meta);
    if (resultado === 0) {
      if (somAtivo) tocarVitoria();
      setFeedback(null);
      setModalVitoria(true);
    } else if (resultado < 0) {
      if (somAtivo) tocarErro();
      setFeedback({
        tipo: 'aviso',
        texto: `Quase lá! Você colocou ${totalAtual.num}/${totalAtual.den}, mas a meta é ${fase.meta.num}/${fase.meta.den}.`,
      });
    } else {
      if (somAtivo) tocarErro();
      setFeedback({
        tipo: 'erro',
        texto: `Passou da meta! ${totalAtual.num}/${totalAtual.den} é maior que ${fase.meta.num}/${fase.meta.den}. Desfaça a última dose.`,
      });
    }
  };

  const proximaFase = () => {
    setModalVitoria(false);
    if (faseIndex + 1 < FASES.length) {
      setFaseIndex((prev) => prev + 1);
      setSelecionadas([]);
      setFeedback(null);
    } else {
      setTela('concluido');
    }
  };

  const reiniciarJogo = () => {
    setFaseIndex(0);
    setSelecionadas([]);
    setFeedback(null);
    setModalVitoria(false);
    setTela('jogando');
  };

  const botaoSom = (
      <button
        onClick={() => setSomAtivo((prev) => !prev)}
        aria-label={somAtivo ? 'Desativar som' : 'Ativar som'}
        title={somAtivo ? 'Desativar som' : 'Ativar som'}
        className="btn-3d fixed top-3 right-3 z-[100] w-11 h-11 flex items-center justify-center rounded-full bg-gradient-to-b from-blue-400 to-blue-600 border-b-4 border-blue-800 ring-2 ring-white text-white shadow-lg cursor-pointer hover:brightness-105"      >
        {somAtivo ? (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
          </svg>
        )}
      </button>
    );
    



const renderizarTela = () => {


  // --- TELA DE START ---
  if (tela === 'inicio') {
    return (
      <main
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}background.png)`,
        }}
        className="min-h-[100dvh] bg-cover bg-bottom bg-no-repeat flex flex-col items-center justify-center p-6 relative overflow-hidden"
      >
        <section className="max-w-lg w-full bg-white/95 backdrop-blur-sm border-4 border-white rounded-3xl p-8 text-center shadow-2xl">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-sky-800 bg-sky-100 border-2 border-sky-200 px-4 py-1 rounded-full mb-4">
            BNCC • EF05MA04
          </span>

          {/* Avatar da Marie Curie */}
          <div className="w-28 h-28 mx-auto mb-4 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 p-1.5 shadow-lg">
            <img
              src={`${import.meta.env.BASE_URL}marie-curie.png`}
              alt="Marie Curie"
              className="w-full h-full rounded-full object-cover bg-sky-100"
            />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-blue-700 tracking-wide mb-3">
            LABORATÓRIO DE FRAÇÕES
          </h1>

          <p className="text-slate-700 font-medium text-base sm:text-lg mb-8">
            Ajude <strong>Marie Curie</strong> com seus experimentos misturando os elementos químicos na medida exata!
          </p>

          <button
            onClick={() => {
              if (somAtivo) {
                tocarStart();
                iniciarMusicaFundo();
              }
              setTela('jogando');
            }}
            className="btn-3d w-full py-4 px-8 bg-gradient-to-b from-amber-400 to-orange-500 border-b-[6px] border-orange-700 ring-4 ring-white rounded-2xl text-white text-2xl font-bold texto-jogo shadow-lg hover:brightness-105 cursor-pointer"
          >
            START
          </button>
        </section>
      </main>
    );
  }

  // --- TELA FINAL ---
// --- TELA FINAL ---
  if (tela === 'concluido') {
    const confetes = [
      { left: '12%', delay: '0s', cor: '#fde047' },
      { left: '28%', delay: '0.4s', cor: '#f472b6' },
      { left: '46%', delay: '0.8s', cor: '#38bdf8' },
      { left: '64%', delay: '0.2s', cor: '#4ade80' },
      { left: '82%', delay: '0.6s', cor: '#fb923c' },
      { left: '92%', delay: '1.1s', cor: '#c084fc' },
    ];

    return (
      <main
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}background.png)`,
        }}
        className="min-h-[100dvh] bg-cover bg-bottom bg-no-repeat flex items-center justify-center p-6"
      >        
        <section className="max-w-md w-full bg-gradient-to-b from-blue-500 to-blue-700 border-4 border-amber-400 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
          {/* Confetes leves em CSS */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {confetes.map((c, idx) => (
              <span
                key={idx}
                style={{ left: c.left, animationDelay: c.delay, backgroundColor: c.cor }}
                className="anim-confete absolute -top-4 w-3 h-3 rounded-xs"
              />
            ))}
          </div>

          <h1 className="text-3xl font-bold text-white texto-jogo mb-4 relative z-10">
            Laboratório Completo!
          </h1>

          {/* 5 Estrelas com entrada sequencial + flutuação */}
          <div className="flex items-center justify-center gap-2 my-6 relative z-10">
            {Array.from({ length: FASES.length }).map((_, idx) => (
              <span
                key={idx}
                style={{ animationDelay: `${idx * 140}ms, ${idx * 140 + 600}ms` }}
                className="text-4xl sm:text-5xl anim-estrela-final drop-shadow-lg"
              >
                ⭐
              </span>
            ))}
          </div>

          <p className="text-blue-100 font-medium text-lg mb-8 relative z-10">
            Marie Curie agradece! Você concluiu os 5 experimentos e dominou as frações equivalentes.
          </p>

          <button
            onClick={reiniciarJogo}
            className="btn-3d relative z-10 w-full py-3.5 px-6 bg-gradient-to-b from-lime-400 to-green-600 border-b-[6px] border-green-800 ring-4 ring-amber-300 rounded-2xl text-white text-xl font-bold texto-jogo shadow-lg cursor-pointer"
          >
            Jogar Novamente
          </button>
        </section>
      </main>
    );
  }

  let alturaAcumulada = 0;

  return (
    <main
      style={{
        backgroundImage: `url(${import.meta.env.BASE_URL}background.png)`,
      }}
      className="min-h-[100dvh] bg-cover bg-bottom bg-no-repeat flex flex-col items-center justify-between p-3 sm:p-4 relative overflow-hidden"
    >
      {/* HUD SUPERIOR */}
      <header className="w-full max-w-2xl flex items-center justify-center mt-1 sm:mt-2 z-20">
        <div className="flex items-center bg-gradient-to-b from-blue-500 to-blue-700 border-4 border-blue-300 rounded-2xl px-5 py-2 shadow-xl gap-5">
          <div className="text-center">
            <span className="block text-[11px] font-bold uppercase text-blue-200">
              Nível
            </span>
            <span className="block bg-white text-blue-900 font-bold text-lg px-4 py-0.5 rounded-lg shadow-inner">
              {faseIndex + 1} / {FASES.length}
            </span>
          </div>

          <div className="w-16 h-16 -my-5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 p-1 shadow-lg shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}marie-curie.png`}
              alt="Marie Curie"
              className="w-full h-full rounded-full object-cover bg-sky-100"
            />
          </div>

          <div className="text-center">
            <span className="block text-[11px] font-bold uppercase text-blue-200">
              Meta
            </span>
            <span className="block bg-white text-rose-600 font-bold text-lg px-4 py-0.5 rounded-lg shadow-inner">
              {fase.meta.num}/{fase.meta.den}
            </span>
          </div>
        </div>
      </header>

      {/* BALÃO DE FALA DA MARIE CURIE */}
      <div className="max-w-xl w-full bg-white/95 border-4 border-sky-200 rounded-2xl px-3.5 py-2 sm:px-5 sm:py-3 text-center shadow-md mt-2 sm:mt-4 z-20">
        <p className="text-slate-700 font-semibold text-sm sm:text-base md:text-lg">
          <span className="text-blue-600 font-bold">Marie Curie:</span> "{fase.instrucao}"
        </p>
      </div>

      {/* FRASCO TRAVADO NO MEIO DA MESA (Fora do fluxo do rodapé e do feedback) */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[21%] z-10 pointer-events-none flex flex-col items-center scale-100 sm:scale-115 origin-bottom">
        <svg
          width={LARGURA_COPO + 20}
          height={ALTURA_COPO + 90}
          role="img"
          aria-label={`Frasco preenchido em ${totalAtual.num}/${totalAtual.den}. Meta: ${fase.meta.num}/${fase.meta.den}.`}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="vidro3D" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="20%" stopColor="#e0f2fe" stopOpacity="0.25" />
              <stop offset="75%" stopColor="#bae6fd" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.5" />
            </linearGradient>

            <linearGradient id="sombraLiquido3D" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
              <stop offset="22%" stopColor="#ffffff" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Sombra projetada na bancada de madeira */}
          <ellipse
            cx={10 + LARGURA_COPO / 2}
            cy={55 + ALTURA_COPO + 8}
            rx={LARGURA_COPO / 2 + 10}
            ry={16}
            fill="rgba(45, 25, 10, 0.35)"
          />

          {/* Corpo do cilindro de vidro */}
          <path
            d={`M 10 55 L 10 ${55 + ALTURA_COPO} A ${LARGURA_COPO / 2} 14 0 0 0 ${10 + LARGURA_COPO} ${55 + ALTURA_COPO} L ${10 + LARGURA_COPO} 55 Z`}
            fill="url(#vidro3D)"
            stroke="#475569"
            strokeWidth="2.5"
          />
          <ellipse
            cx={10 + LARGURA_COPO / 2}
            cy={55}
            rx={LARGURA_COPO / 2}
            ry={14}
            fill="rgba(255, 255, 255, 0.35)"
            stroke="#475569"
            strokeWidth="2.5"
          />

          {/* Frasco Erlenmeyer inclinando + Jato de líquido */}
          {despejando && (
            <g key={despejando.animId}>
              <line
                x1={10 + LARGURA_COPO / 2}
                y1="20"
                x2={10 + LARGURA_COPO / 2}
                y2={55 + ALTURA_COPO - alturaAcumulada}
                stroke={despejando.cor}
                strokeWidth="7"
                strokeLinecap="round"
                className="anim-jato"
              />
              <g transform={`translate(${10 + LARGURA_COPO / 2}, 20)`}>
                <g className="anim-erlenmeyer">
                  <path
                    d="M -6 0 L -6 14 L -20 42 Q -22 46 -17 46 L 17 46 Q 22 46 20 42 L 6 14 L 6 0 Z"
                    fill="rgba(255, 255, 255, 0.88)"
                    stroke="#475569"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -11 26 L -18 41 Q -19 44 -15 44 L 15 44 Q 19 44 18 41 L 11 26 Z"
                    fill={despejando.cor}
                  />
                  <line
                    x1="-8"
                    y1="0"
                    x2="8"
                    y2="0"
                    stroke="#475569"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          )}

          {/* Camadas de Líquido em 3D */}
          {selecionadas.map((peca) => {
            const alturaBloco = (peca.num / peca.den) * ALTURA_COPO;
            const yBase = 55 + ALTURA_COPO - alturaAcumulada;
            const yTopoBloco = yBase - alturaBloco;
            alturaAcumulada += alturaBloco;

            const xEsq = 14;
            const xDir = 10 + LARGURA_COPO - 4;
            const rxLiq = LARGURA_COPO / 2 - 4;
            const ryLiq = 12;

            return (
              <g key={peca.uid}>
                <path
                  d={`M ${xEsq} ${yTopoBloco} L ${xEsq} ${yBase} A ${rxLiq} ${ryLiq} 0 0 0 ${xDir} ${yBase} L ${xDir} ${yTopoBloco} Z`}
                  fill={peca.cor}
                />
                <path
                  d={`M ${xEsq} ${yTopoBloco} L ${xEsq} ${yBase} A ${rxLiq} ${ryLiq} 0 0 0 ${xDir} ${yBase} L ${xDir} ${yTopoBloco} Z`}
                  fill="url(#sombraLiquido3D)"
                />
                <ellipse
                  cx={10 + LARGURA_COPO / 2}
                  cy={yTopoBloco}
                  rx={rxLiq}
                  ry={ryLiq}
                  fill={peca.cor}
                />
                <ellipse
                  cx={10 + LARGURA_COPO / 2}
                  cy={yTopoBloco}
                  rx={rxLiq}
                  ry={ryLiq}
                  fill="rgba(255, 255, 255, 0.28)"
                />
                <text
                  x={10 + LARGURA_COPO / 2}
                  y={yTopoBloco + alturaBloco / 2 + 10}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="16"
                  fontWeight="bold"
                >
                  {peca.num}/{peca.den}
                </text>
              </g>
            );
          })}

          {/* Reflexos frontais de vidro */}
          <path
            d={`M 24 72 L 24 ${55 + ALTURA_COPO - 14}`}
            stroke="rgba(255, 255, 255, 0.55)"
            strokeWidth="7"
            strokeLinecap="round"
            pointerEvents="none"
          />
          <path
            d={`M ${10 + LARGURA_COPO - 14} 78 L ${10 + LARGURA_COPO - 14} ${55 + ALTURA_COPO - 22}`}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="3"
            strokeLinecap="round"
            pointerEvents="none"
          />

          {/* Linha da Meta */}
          <path
            d={`M 10 ${55 + yMeta} A ${LARGURA_COPO / 2} 14 0 0 0 ${10 + LARGURA_COPO} ${55 + yMeta}`}
            fill="none"
            stroke="#e11d48"
            strokeWidth="3.5"
            strokeDasharray="7 5"
          />

          {/* Etiqueta da Meta */}
          <rect
            x={10 + LARGURA_COPO + 10}
            y={55 + yMeta - 14}
            width="88"
            height="28"
            rx="14"
            fill="#ffffff"
            stroke="#e11d48"
            strokeWidth="2.5"
          />
          <text
            x={10 + LARGURA_COPO + 54}
            y={55 + yMeta + 5}
            textAnchor="middle"
            fill="#be123c"
            fontSize="14"
            fontWeight="bold"
          >
            Meta {fase.meta.num}/{fase.meta.den}
          </text>
        </svg>
      </div>

      {/* ESPAÇADOR CENTRAL + FEEDBACK ACIMA DO RODAPÉ */}
      <div className="flex-1 w-full max-w-lg flex flex-col items-center justify-end pb-2 sm:pb-3 z-20 pointer-events-none">
        <div aria-live="polite" className="min-h-[44px] w-full flex items-center justify-center pointer-events-auto">
          {feedback && (
            <div
              className={`px-4 py-2 rounded-xl font-bold text-sm md:text-base border-2 shadow-md text-center ${
                feedback.tipo === 'aviso'
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-rose-100 border-rose-400 text-rose-900'
              }`}
            >
              {feedback.texto}
            </div>
          )}
        </div>
      </div>

      {/* CONTROLES INFERIORES */}
      <footer className="w-full max-w-2xl bg-white/85 backdrop-blur-sm border-4 border-white rounded-3xl p-3 sm:p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-4 z-20">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {fase.pecas.map((peca, idx) => (
            <button
              key={idx}
              onClick={() => adicionarPeca(peca)}
              disabled={Boolean(despejando)}
              style={{ backgroundColor: peca.cor, borderBottomColor: peca.borda }}
              className="btn-3d px-4 py-2 sm:px-6 sm:py-3 text-white text-base sm:text-lg font-bold texto-jogo rounded-2xl border-2 border-white border-b-[6px] shadow-md hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              + {peca.num}/{peca.den}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={desfazer}
            disabled={selecionadas.length === 0 || Boolean(despejando)}
            className="btn-3d px-4 py-2 sm:py-3 bg-amber-100 text-amber-900 font-bold rounded-2xl border-2 border-amber-300 border-b-[5px] border-b-amber-500 disabled:opacity-40 cursor-pointer"
            title="Desfazer última peça"
          >
            ↩
          </button>
          <button
            onClick={limpar}
            disabled={selecionadas.length === 0 || Boolean(despejando)}
            className="btn-3d px-4 py-2 sm:py-3 bg-rose-100 text-rose-900 font-bold rounded-2xl border-2 border-rose-300 border-b-[5px] border-b-rose-500 disabled:opacity-40 cursor-pointer"
          >
            Limpar
          </button>
          <button
            onClick={validar}
            disabled={selecionadas.length === 0 || Boolean(despejando)}
            className="btn-3d px-5 py-2 sm:px-6 sm:py-3 bg-gradient-to-b from-lime-400 to-green-600 text-white text-base sm:text-lg font-bold texto-jogo rounded-2xl border-2 border-amber-300 border-b-[6px] border-b-green-800 shadow-md disabled:opacity-40 cursor-pointer"
          >
            Validar
          </button>
        </div>
      </footer>

      {/* MODAL DE VITÓRIA */}
      {modalVitoria && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-sm w-full bg-gradient-to-b from-blue-500 to-blue-700 border-4 border-blue-300 rounded-3xl p-6 text-center shadow-2xl relative">
            <div className="bg-blue-600 border-y-4 border-amber-400 -mx-6 py-1.5 mb-5">
              <span className="text-white font-bold text-lg texto-jogo">
                Nível {faseIndex + 1}
              </span>
            </div>

            <h2 className="text-3xl font-bold text-white texto-jogo mb-4">
              Muito bem!
            </h2>


      {/* Estrelas acumulativas (1 na fase 1 ... 5 na fase 5) */}
            <div className="flex items-center justify-center gap-1.5 my-5">
              {Array.from({ length: faseIndex + 1 }).map((_, idx) => (
                <span
                  key={idx}
                  style={{ animationDelay: `${idx * 120}ms` }}
                  className="text-4xl sm:text-5xl anim-estrela opacity-0 drop-shadow-lg"
                >
                  ⭐
                </span>
              ))}
            </div>



            <p className="text-blue-100 text-sm font-medium mb-6">
              {totalAtual.num}/{totalAtual.den} é equivalente a {fase.meta.num}/{fase.meta.den}!
            </p>

            <button
              onClick={proximaFase}
              className="btn-3d w-full py-3.5 px-6 bg-gradient-to-b from-lime-400 to-green-600 border-b-[6px] border-green-800 ring-4 ring-amber-300 rounded-2xl text-white text-xl font-bold texto-jogo shadow-lg cursor-pointer"
            >
              Continuar
            </button>
          </div>
        </div>
      )}
    </main>
  );
  };

  return (
    <>
      {botaoSom}
      {renderizarTela()}
    </>
  )
}
