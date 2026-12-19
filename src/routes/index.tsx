import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import AuthModal from "../AuthModal.jsx";
import { PageShell } from "@/components/site/PageShell";
import AmbientMixer from "@/components/AmbientMixer";
import { Headphones, Lock, ChevronDown, ChevronUp, Play, Pause, SkipForward, SkipBack, RefreshCw } from "lucide-react";
import audioSherlock from "@/assets/audio-sherlock.jpg";
import audioPadreBrown from "@/assets/audio-padre-brown.jpg";
import audioRainhaCrime from "@/assets/audio-rainha-crime.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ÁudioContos — Clube do Mistério" },
      { name: "description", content: "Coleções de contos narrados: universos de Sherlock Holmes, Padre Brown e Agatha Christie." },
      { property: "og:title", content: "ÁudioContos — Clube do Mistério" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: AudioContos,
});

/* ----------------------------------------------------------------
   DADOS
   Para adicionar audio: preencha src com link direto do Dropbox
   (substitua dl=0 por raw=1 no link do Dropbox)
---------------------------------------------------------------- */

type Historia = { numero: string; titulo: string; src: string };
const CAPAS_POR_UNIVERSO: Record<string, { p1: string; p2: string; p3: string }> = {
  "sherlock-01": {
    p1: "/capas/sherlock-pacote-01.jpg",
    p2: "/capas/sherlock-pacote-02.jpg",
    p3: "/capas/sherlock-pacote-03.jpg",
  },
  "padre-01": {
    p1: "/capas/padre-pacote-01.jpg",
    p2: "/capas/padre-pacote-02.jpg",
    p3: "/capas/padre-pacote-03.jpg",
  },
  "rainha-01": {
    p1: "/capas/rainha-pacote-01.jpg",
    p2: "/capas/rainha-pacote-02.jpg",
    p3: "/capas/rainha-pacote-03.jpg",
  },
};

type Pacote = {
  id: string;
  numero: string;
  titulo: string;
  subtitulo: string;
  imagem?: string;
  disponivel: boolean;
  historias: Historia[];
  preco: string;
};
type Universo = { nome: string; pacotes: Pacote[] };

const UNIVERSOS: Universo[] = [
  {
    nome: "Universo Sherlock Holmes",
    pacotes: [
      {
        id: "sherlock-01",
        numero: "Pacote 01",
        titulo: "Crônicas Noturnas de Baker Street",
        subtitulo: "20 Histórias de Mistério para Ouvir e Descansar",
        imagem: audioSherlock,
        disponivel: true,
        preco: "R$ 19,90",
        historias: [
          { numero: "I",    titulo: "O Colecionador de Silêncios",           src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/01%20O%20COLECIONADOR%20DE%20SIL%C3%8ANCIOS.MP3" },
          { numero: "II",   titulo: "A Casa de Bonecas de Belgravia",        src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/02%20A%20CASA%20DE%20BONECAS%20DE%20BELGRAVIA.MP3" },
          { numero: "III",  titulo: "O Pianista Sem Rosto",                  src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/03%20O%20PIANISTA%20SEM%20ROSTO.MP3" },
          { numero: "IV",   titulo: "A Dama que Não Existia",                src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/04%20A%20DAMA%20QUE%20N%C3%83O%20EXISTIA.MP3" },
          { numero: "V",    titulo: "O Quarto da Senhora de Preto",          src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/05%20O%20QUARTO%20DA%20SENHORA%20DE%20PRETO.MP3" },
          { numero: "VI",   titulo: "As Rosas da Casa Morta",                src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/06%20AS%20ROSAS%20DA%20CASA%20MORTA.MP3" },
          { numero: "VII",  titulo: "O Homem da Janela Iluminada",           src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/07%200%20HOME%20DA%20JANELA%20ILUMINADA.MP3" },
          { numero: "VIII", titulo: "O Mistério das Cartas de Marfim",       src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/08%20O%20MIST%C3%89RIO%20DAS%20CARTAS%20DE%20MARFIM.MP3" },
          { numero: "IX",   titulo: "O Enigma do Expresso das Onze",         src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/09%20O%20ENIGMA%20DO%20EXPRESSO%20DAS%20ONZE.MP3" },
          { numero: "X",    titulo: "O Relógio que Marcava Mortes",          src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/10%20O%20REL%C3%93GIO%20QUE%20MARCAVA%20MORTES.MP3" },
          { numero: "XI",   titulo: "O Segredo da Biblioteca de Inverno",    src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/11%20O%20SEGREDO%20DA%20BIBLIOTECA%20DE%20INVERNO.MP3" },
          { numero: "XII",  titulo: "O Navio no Rio de Névoa",               src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/12%20O%20NAVIO%20NO%20RIO%20DE%20N%C3%89VOA.MP3" },
          { numero: "XIII", titulo: "O Perfume da Dama de Marfim",           src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/13%20O%20PERFUME%20DA%20DAMA%20DE%20MARFIM.MP3" },
          { numero: "XIV",  titulo: "O Jardim das Estátuas Cobertas",        src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/14%20O%20JARDIM%20DAS%20EST%C3%81TUAS%20COBERTAS.MP3" },
          { numero: "XV",   titulo: "A Dama do Quarto Número Sete",          src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/15%20A%20DAMA%20DO%20QUARTO%20NUMERO%20SETE.MP3" },
          { numero: "XVI",  titulo: "O Enigma das Sete Pérolas",             src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/16%20O%20ENIGMA%20DAS%20SETE%20P%C3%89ROLAS.MP3" },
          { numero: "XVII", titulo: "O Último Retrato do Senhor Ashcombe",   src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/17%20O%20ULTIMO%20RETRATO%20DO%20SENHOR%20ASHCOMBE.MP3" },
          { numero: "XVIII",titulo: "A Estrela Desaparecida de Greenwich",   src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/18%20A%20ESTRELA%20DESPARECIDA%20DE%20GREENWICH.MP3" },
          { numero: "XIX",  titulo: "O Mistério da Tapeçaria Azul",          src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/19%20O%20MIST%C3%89RIO%20DA%20TAPE%C3%87ARIA%20AZUL.MP3" },
          { numero: "XX",   titulo: "A Última Carta de Baker Street",        src: "https://pub-74aac1df6f444bbc80945946f1daf5ec.r2.dev/20%20A%20ULTIMA%20CARTA%20DE%20BAKER%20STREET.MP3" },
        ],
      },
    ],
  },
  {
    nome: "Universo Padre Brown",
    pacotes: [
      {
        id: "padre-01",
        numero: "Pacote 01",
        titulo: "Sussurros sob o Sino",
        subtitulo: "20 Histórias de Mistério para Ouvir e Descansar",
        imagem: audioPadreBrown,
        disponivel: false,
        preco: "R$ 19,90",
        historias: [],
      },
    ],
  },
  {
    nome: "Universo A Rainha do Crime",
    pacotes: [
      {
        id: "rainha-01",
        numero: "Pacote 01",
        titulo: "Veneno e Boa Noite",
        subtitulo: "20 Histórias de Mistério para Ouvir e Descansar",
        imagem: audioRainhaCrime,
        disponivel: false,
        preco: "R$ 19,90",
        historias: [],
      },
    ],
  },
];

type Modo = "individual" | "playlist";

function AudioContos() {
  const [currentUser, setCurrentUser] = useState(null);
  const [accessMap, setAccessMap] = useState({});
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingPack, setPendingPack] = useState(null);

  const loadAccess = async (user) => {
    if (!user) { setAccessMap({}); return {}; }
    try {
      const docSnap = await getDoc(doc(db, 'users', user.uid));
      const data = docSnap.exists() ? docSnap.data() : {};
      const map = {
        'sherlock-01': data.audiocontos_sherlock_vol1 === true,
        'padre-01': data.audiocontos_padre_vol1 === true,
        'rainha-01': data.audiocontos_rainha_vol1 === true
      };
      setAccessMap(map);
      return map;
    } catch (e) {
      console.error(e);
      return {};
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      await loadAccess(user);
    });
    return () => unsubscribe();
  }, []);

  const handleAuthSuccess = async () => {
    setShowAuthModal(false);
    const map = await loadAccess(auth.currentUser);
    if (pendingPack && map[pendingPack]) {
      setAbertos(prev => { const next = new Set(prev); next.add(pendingPack); return next; });
    }
    setPendingPack(null);
  };

  const handleLogout = () => {
    signOut(auth);
  };

  // Todos os pacotes comecem fechados — so abre apos compra (Firebase fase 2)
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [modos, setModos] = useState<Record<string, Modo>>({});
  const [atuais, setAtuais] = useState<Record<string, number>>({});
  const [tocando, setTocando] = useState(false);
  const [packAtivo, setPackAtivo] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  function toggleAberto(id: string) {
    setAbertos(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function getModo(id: string): Modo { return modos[id] ?? "individual"; }
  function getAtual(id: string): number { return atuais[id] ?? 0; }

  function setModo(id: string, m: Modo) {
    if (audioRef.current) { audioRef.current.pause(); setTocando(false); }
    setModos(p => ({ ...p, [id]: m }));
    setAtuais(p => ({ ...p, [id]: 0 }));
    setPackAtivo(null);
  }

  function setAtual(packId: string, idx: number) {
    setAtuais(p => ({ ...p, [packId]: idx }));
    setPackAtivo(packId);
  }

  const avancar = useCallback((packId: string, total: number) => {
    setAtuais(p => ({ ...p, [packId]: ((p[packId] ?? 0) + 1) % total }));
  }, []);

  const voltar = useCallback((packId: string, total: number) => {
    setAtuais(p => ({ ...p, [packId]: ((p[packId] ?? 0) - 1 + total) % total }));
  }, []);

  useEffect(() => {
    if (!packAtivo) return;
    const universo = UNIVERSOS.flatMap(u => u.pacotes).find(p => p.id === packAtivo);
    if (!universo) return;
    const el = audioRef.current;
    if (!el) return;
    const src = universo.historias[getAtual(packAtivo)]?.src;
    if (src) {
      el.src = src;
      el.load();
      el.play().then(() => setTocando(true)).catch(() => setTocando(false));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atuais, packAtivo]);

  function togglePlay(packId: string, src: string) {
    const el = audioRef.current;
    if (!el || !src) return;
    if (packAtivo !== packId) {
      setPackAtivo(packId);
      return;
    }
    if (tocando) { el.pause(); setTocando(false); }
    else { el.play().then(() => setTocando(true)).catch(() => {}); }
  }

  return (
    <PageShell eyebrow="Coleção de Universos" title="ÁudioContos">
      <div style={{ position: 'absolute', top: 90, left: 15, zIndex: 9999 }}>
        <button 
          onClick={currentUser ? handleLogout : () => { setPendingPack(null); setShowAuthModal(true); }}
          style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid #9ca3af', color: '#cbd5e1', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <span style={{fontSize: '1rem'}}>👤</span> {currentUser ? 'Sair' : 'Entrar'}
        </button>
      </div>

      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)} 
          onSuccess={handleAuthSuccess}
              grantField={({'sherlock-01':'audiocontos_sherlock_vol1','padre-01':'audiocontos_padre_vol1','rainha-01':'audiocontos_rainha_vol1'})[pendingPack] || 'audiocontos_sherlock_vol1'} 
          user={currentUser} 
        />
      )}

      {/* Elemento de audio global oculto */}
      <audio
        ref={audioRef}
        onEnded={() => {
          if (!packAtivo) return;
          const pack = UNIVERSOS.flatMap(u => u.pacotes).find(p => p.id === packAtivo);
          if (pack) avancar(packAtivo, pack.historias.length);
        }}
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
        className="hidden"
      />

      <div className="flex flex-col gap-10">
        {UNIVERSOS.map(universo => (
          <section key={universo.nome}>
            {/* Cabecalho do universo */}
            <div className="mb-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="font-typewriter text-xs tracking-[0.3em] text-gold uppercase px-2">
                {universo.nome}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Pacotes do universo */}
            <div className="flex flex-col gap-4">
              {universo.pacotes.map(pacote => {
                const estaAberto = abertos.has(pacote.id);
                const modo = getModo(pacote.id);
                const atual = getAtual(pacote.id);
                const disponiveis = pacote.historias.filter(h => h.src).length;

                return (
                  <div key={pacote.id} className="surface-panel overflow-hidden rounded-lg">

                    {/* Cabecalho do pacote com abas e capa grande */}
                    <div className="flex flex-col items-center border-b border-border p-5 sm:p-6">
                      {/* Abas PACOTE 01 | PACOTE 02 | PACOTE 03 */}
                      <div className="mb-4 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          className="rounded border border-gold bg-gold/15 px-3 py-1.5 font-typewriter text-[10px] tracking-[0.2em] text-gold uppercase"
                        >
                          PACOTE 01
                        </button>
                        <button
                          type="button"
                          disabled
                          className="rounded border border-border/60 bg-transparent px-3 py-1.5 font-typewriter text-[10px] tracking-[0.2em] text-muted-foreground/45 uppercase cursor-not-allowed"
                        >
                          PACOTE 02
                        </button>
                        <button
                          type="button"
                          disabled
                          className="rounded border border-border/60 bg-transparent px-3 py-1.5 font-typewriter text-[10px] tracking-[0.2em] text-muted-foreground/45 uppercase cursor-not-allowed"
                        >
                          PACOTE 03
                        </button>
                      </div>

                      {/* Capa grande centralizada + Preço + Lingueta */}
                      <div className="flex w-full max-w-[380px] flex-col items-center">
                        <img
                          src={CAPAS_POR_UNIVERSO[pacote.id]?.p1 || pacote.imagem}
                          alt={pacote.titulo}
                          className="w-full h-auto rounded-lg border border-gold/40 shadow-2xl object-contain"
                        />

                        <p className="mt-4 text-center font-display text-2xl font-semibold text-gold">
                          {pacote.preco}
                          <span className="ml-2 font-typewriter text-xs text-muted-foreground normal-case font-normal">
                            • 1 real por história
                          </span>
                        </p>

                        {!pacote.disponivel && (
                          <div className="mt-2 flex items-center justify-center gap-1.5 text-muted-foreground/60">
                            <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span className="font-typewriter text-xs tracking-[0.2em] uppercase">
                              Em breve
                            </span>
                          </div>
                        )}

                        {pacote.disponivel ? (
                          <button
                            onClick={() => {
                              if (accessMap[pacote.id]) {
                                toggleAberto(pacote.id);
                              } else {
                                if (pacote.id === 'sherlock') {
                                  window.location.href = 'https://pay.kiwify.com.br/0MLVbfD';
                                } else {
                                  setPendingPack(pacote.id);
                                  setShowAuthModal(true);
                                }
                              }
                            }}
                            className="mt-3 flex min-h-[52px] w-full flex-wrap justify-center items-center gap-2 rounded-md border border-gold/60 px-4 py-3 font-typewriter text-xs tracking-[0.15em] text-gold uppercase transition-colors hover:border-gold hover:bg-gold/10"
                          >
                            {estaAberto
                              ? <ChevronUp className="h-3.5 w-3.5" />
                              : <ChevronDown className="h-3.5 w-3.5" />}
                            {accessMap[pacote.id] ? (estaAberto ? "Fechar" : "Ouvir as Histórias") : "🔒 Comprar Acesso (R$ 19,90)"}
                            {!estaAberto && disponiveis > 0 && (
                              <span className="ml-1 text-muted-foreground normal-case tracking-normal">
                                • {disponiveis} de {pacote.historias.length} disponíveis
                              </span>
                            )}
                          </button>
                        ) : (
                          <div className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-md border border-border px-4 py-3 font-typewriter text-xs tracking-[0.15em] text-muted-foreground/50 uppercase cursor-not-allowed">
                            <Lock className="h-3.5 w-3.5" />
                            Ouvir as Histórias
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Lista de episodios (acordeao) */}
                    {pacote.disponivel && estaAberto && (
                      <div className="border-t border-border">

                        {/* Toggle modo */}
                        <div className="flex gap-2 border-b border-border p-4">
                          {(["individual", "playlist"] as Modo[]).map(m => (
                            <button
                              key={m}
                              onClick={() => setModo(pacote.id, m)}
                              className={`flex items-center gap-1.5 rounded-md border px-4 py-2 font-typewriter text-xs tracking-[0.12em] uppercase transition-colors ${ modo === m ? "border-gold bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-gold/50" }`}
                            >
                              {m === "playlist" && <RefreshCw className="h-3 w-3" />}
                              {m === "individual" ? "Individual" : "Pacote Completo"}
                            </button>
                          ))}
                        </div>

                        {/* Player de playlist */}
                        {modo === "playlist" && (
                          <div className="border-b border-border bg-[var(--ink-deep)] px-6 py-6">
                            <div className="flex flex-col items-center gap-4">
                              <p className="font-typewriter text-[10px] tracking-[0.25em] text-muted-foreground uppercase">Tocando agora</p>
                              <div className="text-center">
                                <span className="block font-display text-4xl font-semibold text-gold">{pacote.historias[atual]?.numero}</span>
                                <p className="mt-1 font-display text-lg tracking-[0.08em] text-champagne uppercase">{pacote.historias[atual]?.titulo}</p>
                              </div>
                              <div className="flex items-center gap-4">
                                <button onClick={() => voltar(pacote.id, pacote.historias.length)} className="rounded-full border border-border p-2 text-muted-foreground hover:border-gold/50 hover:text-gold transition-colors"><SkipBack className="h-4 w-4" /></button>
                                <button
                                  onClick={() => togglePlay(pacote.id, pacote.historias[atual]?.src ?? "")}
                                  disabled={!pacote.historias[atual]?.src}
                                  className="flex h-12 w-12 items-center justify-center rounded-full border border-gold bg-primary text-primary-foreground shadow-[var(--shadow-gold)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {tocando && packAtivo === pacote.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-0.5" />}
                                </button>
                                <button onClick={() => avancar(pacote.id, pacote.historias.length)} className="rounded-full border border-border p-2 text-muted-foreground hover:border-gold/50 hover:text-gold transition-colors"><SkipForward className="h-4 w-4" /></button>
                              </div>
                              {!pacote.historias[atual]?.src && <p className="font-typewriter text-[10px] tracking-[0.2em] text-muted-foreground/40 uppercase">— áudio em breve —</p>}
                            </div>
                          </div>
                        )}

                        {/* Lista de episodios */}
                        <div className={modo === "playlist" ? "divide-y divide-border" : "flex flex-col gap-3 p-4"}>
                          {pacote.historias.map((h, i) => (
                            modo === "playlist" ? (
                              <button
                                key={h.numero}
                                onClick={() => setAtual(pacote.id, i)}
                                className={`flex w-full items-center gap-4 px-6 py-3 text-left transition-colors hover:bg-white/5 ${ i === atual ? "bg-white/5 border-l-2 border-l-gold" : "" }`}
                              >
                                <span className={`font-display w-10 shrink-0 text-sm font-semibold tracking-widest ${ i === atual ? "text-gold" : "text-muted-foreground/40" }`}>{h.numero}</span>
                                <span className={`flex-1 truncate font-typewriter text-xs tracking-wide uppercase ${ i === atual ? "text-champagne" : "text-muted-foreground" }`}>{h.titulo}</span>
                                {!h.src && <span className="font-typewriter text-[9px] tracking-widest text-muted-foreground/30 uppercase shrink-0">em breve</span>}
                                {i === atual && tocando && packAtivo === pacote.id && <span className="h-2 w-2 shrink-0 rounded-full bg-gold animate-pulse" />}
                              </button>
                            ) : (
                              <article key={h.numero} className="surface-panel overflow-hidden rounded-lg">
                                <div className="flex items-center gap-4 p-4">
                                  <span className="font-display w-10 shrink-0 text-center text-base font-semibold tracking-widest text-gold">{h.numero}</span>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-display text-sm font-semibold tracking-[0.08em] text-champagne uppercase sm:text-base">{h.titulo}</p>
                                    <div className="mt-2">
                                      {h.src ? (
                                        <audio controls src={h.src} className="w-full" preload="none" />
                                      ) : (
                                        <div className="flex h-8 items-center gap-2 rounded border border-dashed border-border bg-background/40 px-3">
                                          <div className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                          <span className="font-typewriter text-[10px] tracking-[0.2em] text-muted-foreground/40 uppercase">Áudio em breve</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </article>
                            )
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {/* SEÇÃO COMO FUNCIONA AUDIOCONTOS */}
      <div id="como-funciona" style={{ width: '100%', maxWidth: '800px', margin: '60px auto 40px auto', padding: '30px', background: 'rgba(0,0,0,0.7)', borderTop: '2px solid #d4af37', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)' }}>
        <h2 style={{ color: '#d4af37', textAlign: 'center', fontFamily: '"Cinzel", serif', letterSpacing: '2px', marginBottom: '25px', textTransform: 'uppercase', fontSize: '1.8rem' }}>
          Como Funciona o ÁudioContos
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', color: '#eaddc5', lineHeight: '1.6' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
            <h3 style={{ color: '#d4af37', margin: '0 0 10px 0', fontSize: '1.2rem', fontFamily: '"Cinzel", serif' }}>1. Escolha um Universo</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
              Escolha a sua coleção preferida: Sherlock Holmes, Padre Brown ou Rainha do Crime. Ao adquirir um pacote, você desbloqueia o acesso a dezenas de contos misteriosos.
            </p>
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
            <h3 style={{ color: '#d4af37', margin: '0 0 10px 0', fontSize: '1.2rem', fontFamily: '"Cinzel", serif' }}>2. Desbloqueie o Acesso</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
              Ouça a amostra grátis. Para ouvir o restante, clique em "Liberar Acesso" para ser direcionado à página de compra. Retorne e faça o Login com seu e-mail!
            </p>
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
            <h3 style={{ color: '#d4af37', margin: '0 0 10px 0', fontSize: '1.2rem', fontFamily: '"Cinzel", serif' }}>3. Ouça no Escuro</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
              Feche os olhos e mergulhe. Todas as histórias possuem narração profissional. Use nossa Mesa de Som exclusiva no rodapé da tela para adicionar trilhas sonoras e efeitos de ambiente (como chuva, ondas do mar ou lareira), mixando tudo do seu jeito para uma imersão total na cena do crime.
            </p>
          </div>
        </div>
      </div>

      {/* BOTÕES DE REDES SOCIAIS (RODAPÉ) */}
      <div className="mx-auto mt-6 mb-4 flex w-full max-w-md flex-col items-center gap-4 px-2 pb-24">
        <a
          href="https://www.youtube.com/@CineTravesseiro"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full transition-transform hover:scale-[1.02]"
          aria-label="Visite o Cine Travesseiro"
        >
          <img
            src="/botoes/btn-cine-travesseiro.jpg"
            alt="Visite o Cine Travesseiro"
            className="w-full h-auto rounded-2xl shadow-xl"
          />
        </a>
        <a
          href="https://instagram.com/clubedomisterio.oficial"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full transition-transform hover:scale-[1.02]"
          aria-label="Siga nosso Instagram"
        >
          <img
            src="/botoes/btn-instagram.jpg"
            alt="Siga nosso Instagram"
            className="w-full h-auto rounded-2xl shadow-xl"
          />
        </a>
      </div>

      {currentUser && <AmbientMixer />}
      </PageShell>
  );
}
