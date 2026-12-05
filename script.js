const W = 640, H = 360, PA = 476, PY = H - 44, SY = 245, VX = W / 2, VY = SY - 10;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let view = { w: W, h: H, dpr: 1, scale: 1, ox: 0, oy: 0 };

const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const normAng = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a };
const pr = o => { const s = 1 / (1 + o.z * 1.15); return { X: VX + (o.x - VX) * s, Y: VY + (o.y - VY) * s, s } };

const ANC = [65, 165, 265, 375, 475, 580];
const TY = [
    { hp: 1, k: 1, dm: 1, s: 1, tag: 'Equilibrada' },
    { hp: .75, k: 1.38, dm: .85, s: .92, tag: 'Ágil' },
    { hp: 1.5, k: .84, dm: 1.18, s: 1.16, tag: 'Pesada' }
];

// COLEÇÃO DE PIPAS CLÁSSICAS
const PIPAS = [
    { id: 0, n: 'Bulldog Azul', desc: 'Estampa clássica azul e vermelha, firme no vento.', style: 'bulldog', c1: '#1d63dc', c2: '#c93b3b', c3: '#14171f', pw: 1.12, tk: 1.05, turn: .14, thrust: 7.7, tailLen: 26 },
    { id: 1, n: 'Estrela Vermelha', desc: 'Corte vibrante vermelho e azul com boa tração.', style: 'star', c1: '#b82933', c2: '#1d63dc', c3: '#f8f9fa', pw: 1.18, tk: 1.12, turn: .13, thrust: 8.0, tailLen: 27 },
    { id: 2, n: 'Sol Amarelo', desc: 'Leve e rápida nas puxadas e dibicadas.', style: 'sun', c1: '#d9e021', c2: '#b82933', c3: '#ffffff', pw: 1.04, tk: .96, turn: .17, thrust: 7.6, tailLen: 24 },
    { id: 3, n: 'Grafite Colorido', desc: 'Visual preto com detalhes coloridos, ágil no giro.', style: 'grafite', c1: '#1c2026', c2: '#e63946', c3: '#ffd60a', pw: 1.15, tk: 1.0, turn: .16, thrust: 7.9, tailLen: 25 },
    { id: 4, n: 'Verde Neon', desc: 'Forte e chamativa, ótima resposta no comando.', style: 'neon', c1: '#70e000', c2: '#9b2226', c3: '#9b5de5', pw: 1.2, tk: 1.08, turn: .15, thrust: 8.1, tailLen: 26 },
    { id: 5, n: 'Roxa Clássica', desc: 'Estampa roxa e verde, super fácil de manobrar.', style: 'neon', c1: '#9b2271', c2: '#70e000', c3: '#1d63dc', pw: 1.0, tk: .94, turn: .19, thrust: 7.3, tailLen: 22 },
    { id: 6, n: 'Peixinho Raia', desc: 'Recorte veloz em V, ideal para cruzar e aparar.', style: 'raia', c1: '#00b4d8', c2: '#ffbe0b', c3: '#03045e', pw: 1.14, tk: 1.02, turn: .18, thrust: 8.2, tailLen: 25 },
    { id: 7, n: 'Bandeira Imperial', desc: 'Cores do Brasil com corte potente e ótimo controle.', style: 'bandeira', c1: '#1b9e4b', c2: '#ffd60a', c3: '#1d4ed8', pw: 1.24, tk: 1.14, turn: .15, thrust: 8.2, tailLen: 27 }
];

PIPAS.push(
    { id: 8, n: 'Fênix Dourada', desc: 'Recompensa exclusiva: pipa lendária com cores de fogo.', style: 'star', c1: '#ff7b00', c2: '#ffd60a', c3: '#fff3c4', pw: 1.21, tk: 1.08, turn: .17, thrust: 8.1, tailLen: 28, price: 700 },
    { id: 9, n: 'Tempestade Violeta', desc: 'Recompensa exclusiva: visual raro e controle preciso.', style: 'raia', c1: '#7209b7', c2: '#00f5d4', c3: '#f72585', pw: 1.25, tk: 1.1, turn: .18, thrust: 8.3, tailLen: 29, price: 1600 }
);

PIPAS.push(
    { id: 10, n: 'Caveira Branca', desc: 'Estampa inspirada na pipa branca com caveira preta.', style: 'skull', c1: '#f7f7f2', c2: '#171717', c3: '#ffffff', pw: 1.18, tk: 1.08, turn: .16, thrust: 8.0, tailLen: 27, price: 900 },
    { id: 11, n: 'Leque Arco-Íris', desc: 'Painéis coloridos abertos em leque.', style: 'fan', c1: '#ffd92f', c2: '#16c784', c3: '#ef3340', pw: 1.2, tk: 1.1, turn: .16, thrust: 8.1, tailLen: 28, price: 1300 },
    { id: 12, n: 'Raio Azul', desc: 'Faixas azuis geométricas sobre fundo branco.', style: 'blueburst', c1: '#f8fbff', c2: '#0879d9', c3: '#0750a4', pw: 1.22, tk: 1.12, turn: .17, thrust: 8.2, tailLen: 28, price: 1900 }
);

PIPAS.push(
    { id: 13, n: 'Losango Caveira', desc: 'Formato de losango com estampa de caveira.', style: 'skull', shape: 'diamond', c1: '#f7f7f2', c2: '#171717', c3: '#ffffff', pw: 1.25, tk: 1.16, turn: .16, thrust: 8.2, tailLen: 29 },
    { id: 14, n: 'Losango Tricolor', desc: 'Formato de losango com painéis coloridos em leque.', style: 'fan', shape: 'diamond', c1: '#2dc653', c2: '#1769d2', c3: '#ffd92f', pw: 1.16, tk: 1.08, turn: .17, thrust: 7.9, tailLen: 27 },
    { id: 15, n: 'Losango Azul Imperial', desc: 'Faixas azuis sobre fundo branco em formato de losango.', style: 'blueburst', shape: 'diamond', c1: '#f8fbff', c2: '#0879d9', c3: '#0750a4', pw: 1.2, tk: 1.12, turn: .16, thrust: 8.0, tailLen: 28 },
    { id: 16, n: 'Losango Rubi', desc: 'Losango vermelho com detalhes dourados.', style: 'star', shape: 'diamond', c1: '#a4133c', c2: '#ffba08', c3: '#fff3c4', pw: 1.18, tk: 1.1, turn: .16, thrust: 8.0, tailLen: 27 }
);

// COLEÇÃO DE LINHAS
const LINHAS = [
    { id: 0, n: 'Linha Branca Pura', desc: 'Linha tradicional leve e rápida.', color: '#ffffff', glow: null, cut: 1.0, res: 1.0, spd: 1.05 },
    { id: 1, n: 'Cola de Madeira', desc: 'Mais resistência no atrito prolongado.', color: '#e0fbfc', glow: 'rgba(224,251,252,.28)', cut: 1.15, res: 1.3, spd: 1.0 },
    { id: 2, n: 'Linha Chilena', desc: 'Corte afiado de alta precisão.', color: '#ff4d6d', glow: 'rgba(255,77,109,.5)', cut: 1.42, res: 1.15, spd: 1.08 },
    { id: 3, n: 'Pó de Ferro', desc: 'Pesada e muito resistente contra cortes.', color: '#adb5bd', glow: 'rgba(255,214,10,.42)', cut: 1.35, res: 1.5, spd: .96 },
    { id: 4, n: 'Linha Indonésia', desc: 'Máximo poder de corte em puxões rápidos.', color: '#ffbe0b', glow: 'rgba(255,190,11,.52)', cut: 1.55, res: 1.25, spd: 1.05 },
    { id: 5, n: 'Fio de Diamante', desc: 'Equilíbrio extremo entre corte, velocidade e força.', color: '#00f5d4', glow: 'rgba(0,245,212,.55)', cut: 1.5, res: 1.42, spd: 1.1 }
];

LINHAS.push(
    { id: 6, n: 'Fio Navalha Rubi', desc: 'Recompensa: corte forte e boa resistência.', color: '#ff3b5c', glow: 'rgba(255,59,92,.6)', cut: 1.7, res: 1.75, spd: 1.08, price: 1200 },
    { id: 7, n: 'Cabo de Titânio', desc: 'Recompensa rara: muito corte e resistência máxima.', color: '#83f7ff', glow: 'rgba(131,247,255,.65)', cut: 2.15, res: 2.2, spd: 1.1, price: 2400 }
);

const EN_DESIGNS = [
    { style: 'star', c1: '#b82933', c2: '#1d63dc', c3: '#f8f9fa' },
    { style: 'sun', c1: '#d9e021', c2: '#b82933', c3: '#ffffff' },
    { style: 'grafite', c1: '#1c2026', c2: '#e63946', c3: '#ffd60a' },
    { style: 'neon', c1: '#70e000', c2: '#9b2226', c3: '#9b5de5' },
    { style: 'bulldog', c1: '#1d63dc', c2: '#c93b3b', c3: '#14171f' },
    { style: 'raia', c1: '#ff5400', c2: '#ffbd00', c3: '#240046' },
    { style: 'bandeira', c1: '#1b9e4b', c2: '#ffd60a', c3: '#1d4ed8' }
];

const SKIES = [
    { name: '☀️ Dia', top: '#0047ab', bot: '#0072e5', sun: '#fffbe6', sunY: 55, bldTint: 0, winLit: 0, bir: 'rgba(255,255,255,.55)' },
    { name: '🌅 Tarde', top: '#2b2d5c', mid: '#c85a32', bot: '#ffbe55', sun: '#ff7b00', sunY: 175, bldTint: .35, winLit: .45, bir: 'rgba(40,15,20,.75)' },
    { name: '🌙 Noite', top: '#090d1a', bot: '#1c2b4d', sun: '#f4f6f0', sunY: 50, bldTint: .65, winLit: .9, bir: 'rgba(180,200,230,.5)' }
];

SKIES.push(
    { name: '🏖️ Praia', top: '#087eae', mid: '#68d4e8', bot: '#39bde0', sun: '#fff2b2', sunY: 66, bldTint: 0, winLit: 0, bir: 'rgba(255,255,255,.55)', map: 'beach' },
    { name: '🏔️ Montanhas', top: '#20385d', mid: '#738fa3', bot: '#9ac4c7', sun: '#fff1c2', sunY: 72, bldTint: 0, winLit: 0, bir: 'rgba(255,255,255,.55)', map: 'mountains' }
);

const SAVE_KEY = 'rivials_pipas_save_v1';
let saveData = { bestScore: 0, bestLevel: 1, totalCuts: 0, kiteIdx: 0, lineIdx: 0, skyIdx: 0, muted: false, coins: 0, unlockedKites: [], unlockedLines: [] };
try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) saveData = { ...saveData, ...JSON.parse(raw) };
} catch (e) { }
saveData.coins = Number.isFinite(Number(saveData.coins)) ? Math.max(0, Math.floor(Number(saveData.coins))) : 0;
saveData.unlockedKites = Array.isArray(saveData.unlockedKites) ? saveData.unlockedKites : [];
saveData.unlockedLines = Array.isArray(saveData.unlockedLines) ? saveData.unlockedLines : [];
function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)) } catch (e) { }
}

let g, gameStarted = false, paused = false, keys = {}, pull = 0, rel = 0, wheelPull = 0, wheelRel = 0, AC;
let PMI = cl(saveData.kiteIdx | 0, 0, PIPAS.length - 1);
let LINHAI = cl(saveData.lineIdx | 0, 0, LINHAS.length - 1);
let SKYI = cl(saveData.skyIdx | 0, 0, SKIES.length - 1);
let muted = !!saveData.muted;
let sparks = [], windLines = [], floatTexts = [];
let joy = { active: false, dx: 0, dy: 0, id: null };
let mouse = { active: false, x: W / 2, y: H / 2, downR: false };
let activeTab = 'pipas';
let modalShown = false;

const ui = {
    sc: document.getElementById('sc'), lv: document.getElementById('lv'), en: document.getElementById('en'),
    dist: document.getElementById('distHud'), wind: document.getElementById('windHud'),
    bd: document.getElementById('bd'), cb: document.getElementById('cb'), bp: document.getElementById('bp'), bq: document.getElementById('bq'),
    home: document.getElementById('homeScreen'), col: document.getElementById('colScreen'), hud: document.getElementById('gameHud'),
    modal: document.getElementById('gameModal'), modalBadge: document.getElementById('modalBadge'),
    modalTitle: document.getElementById('modalTitle'), modalSub: document.getElementById('modalSub'),
    modalStats: document.getElementById('modalStats'),
    btnModalPrimary: document.getElementById('btnModalPrimary'),
    btnModalSecondary: document.getElementById('btnModalSecondary'),
    btnModalHome: document.getElementById('btnModalHome'),
    joyZone: document.getElementById('joyZone'), joyKnob: document.getElementById('joyKnob'),
    btnSoundHud: document.getElementById('btnSoundHud'), btnSoundHome: document.getElementById('btnSoundHome'),
    statBest: document.getElementById('statBest'), statCuts: document.getElementById('statCuts'), statLv: document.getElementById('statLv')
};
let lastUi = {};

function kiteUnlocked(item) {
    return !item.price || saveData.unlockedKites.includes(item.id);
}

function lineUnlocked(item) {
    return !item.price || saveData.unlockedLines.includes(item.id);
}

function addCoins(amount) {
    saveData.coins += amount;
    persistSave();
    updateHomeStats();
}

// Redimensionamento responsivo preservando proporção sem distorcer as pipas
function resizeCanvas() {
    const rect = cv.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(240, rect.height || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const scale = Math.min(w / W, h / H);
    view = { w, h, dpr, scale, ox: (w - W * scale) / 2, oy: (h - H * scale) / 2 };
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Cenário urbano estendido para cobrir qualquer proporção de tela
const bld = [], pal = ['#c96f4a', '#d99b52', '#6e8299', '#9e5852', '#cbb894', '#527387', '#b5654d'];
for (let x = -320; x < W + 340;) {
    const w = 34 + Math.random() * 42, z = Math.random() < .45 ? 0 : 1;
    const h = 24 + Math.random() * 54;
    const hasTank = Math.random() < .45, hasAnt = Math.random() < .55, hasParapet = Math.random() < .6;
    const winSeed = Math.random() * 100;
    bld.push({ x, w, h, c: pal[(Math.random() * pal.length) | 0], z, hasTank, hasAnt, hasParapet, winSeed });
    x += w - 3;
}

function drawBackground(minX, maxX, minY, maxY) {
    const sk = SKIES[SKYI];
    const mapType = sk.map || 'city';
    const spanW = maxX - minX;
    const tVal = g ? g.t : 0;
    const windVal = g ? g.wind : 0;
    ctx.fillStyle = sk.bot;
    ctx.fillRect(minX, minY, spanW, maxY - minY);

    const gr = ctx.createLinearGradient(0, minY, 0, SY + 24);
    gr.addColorStop(0, sk.top);
    if (sk.mid) gr.addColorStop(.58, sk.mid);
    gr.addColorStop(1, sk.bot);
    ctx.fillStyle = gr; ctx.fillRect(minX, minY, spanW, SY + 34 - minY);

    const sx = 115, sy = sk.sunY;
    const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 82);
    halo.addColorStop(0, sk.sun);
    halo.addColorStop(.28, SKYI === 1 ? 'rgba(255,140,40,.45)' : SKYI === 2 ? 'rgba(200,220,255,.22)' : 'rgba(155,215,255,.38)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, 82, 0, 7); ctx.fill();
    ctx.fillStyle = sk.sun; ctx.beginPath(); ctx.arc(sx, sy, SKYI === 2 ? 11 : 14, 0, 7); ctx.fill();

    if (SKYI === 2) {
        for (let i = 0; i < 48; i++) {
            const tw = .35 + .65 * Math.abs(Math.sin(tVal * .03 + i));
            ctx.fillStyle = `rgba(255,255,255,${(tw * .8).toFixed(2)})`;
            const starX = ((i * 97) % W);
            const starY = ((i * 53) % (SY - 55));
            ctx.fillRect(starX, starY, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
        }
    }

    // Cada mapa tem sua própria linha de horizonte e paleta.
    ctx.fillStyle = mapType === 'beach' ? '#3195a9' : mapType === 'mountains' ? '#526d78' : SKYI === 0 ? 'rgba(34,88,162,.42)' : SKYI === 1 ? 'rgba(84,42,68,.55)' : 'rgba(14,22,42,.75)';
    ctx.beginPath();
    ctx.moveTo(minX, SY + 34);
    if (mapType === 'mountains') {
        for (let hx = Math.floor(minX / 110) * 110; hx <= maxX + 110; hx += 110) {
            ctx.lineTo(hx, SY - 24 - Math.abs(Math.sin(hx * .021)) * 68);
            ctx.lineTo(hx + 55, SY - 8 - Math.abs(Math.cos(hx * .017)) * 32);
        }
    } else if (mapType === 'beach') {
        ctx.lineTo(minX, SY + 4); ctx.lineTo(maxX, SY + 4);
    } else {
        for (let hx = Math.floor(minX / 80) * 80; hx <= maxX + 80; hx += 80) {
            const hy = SY - 14 - Math.sin(hx * .012) * 14 - Math.cos(hx * .027) * 9;
            ctx.lineTo(hx, hy);
        }
    }
    ctx.lineTo(maxX, SY + 34);
    ctx.closePath();
    ctx.fill();

    for (let z = 0; z <= 1; z++) {
        for (const b of bld) {
            if (mapType !== 'city') continue;
            if (b.z !== z || b.x + b.w < minX || b.x > maxX) continue;
            const base = SY + (z ? 32 : 10), top = base - b.h * (z ? 1.0 : .78);
            ctx.globalAlpha = z ? 1 : .78;
            ctx.fillStyle = b.c; ctx.fillRect(b.x, top, b.w, H - top);
            ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(b.x + b.w - 6, top, 6, H - top);
            if (b.hasParapet) {
                ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(b.x, top - 4, b.w, 4);
                ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(b.x, top, b.w, 2);
            }
            if (b.hasTank && z === 1) {
                const tx = b.x + 6, ty = top - 12;
                ctx.fillStyle = '#1d6fa5'; ctx.fillRect(tx, ty, 11, 8);
                ctx.fillStyle = '#2980b9'; ctx.fillRect(tx - 1, ty - 2, 13, 3);
            }
            if (b.hasAnt) {
                const ax = b.x + b.w * .65;
                ctx.strokeStyle = 'rgba(40,40,50,.7)'; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.moveTo(ax, top); ctx.lineTo(ax, top - 15);
                ctx.moveTo(ax - 5, top - 12); ctx.lineTo(ax + 5, top - 12); ctx.stroke();
            }
            let wi = 0;
            for (let wy = top + 8; wy < base - 6; wy += 14) {
                for (let wx = b.x + 6; wx < b.x + b.w - 10; wx += 12) {
                    wi++;
                    const lit = ((Math.sin(b.winSeed + wi * 3.1) + 1) * .5) < sk.winLit;
                    ctx.fillStyle = lit ? '#ffe57f' : 'rgba(25,30,45,.55)';
                    ctx.fillRect(wx, wy, 5, 7);
                }
            }
            if (sk.bldTint > 0) {
                ctx.fillStyle = SKYI === 1 ? `rgba(70,20,30,${sk.bldTint})` : `rgba(10,18,40,${sk.bldTint})`;
                ctx.fillRect(b.x, top - 16, b.w, H - top + 16);
            }
        }
        if (z === 0) {
            // Neblina atmosférica suave separando prédios distantes
            const haze = ctx.createLinearGradient(0, SY - 45, 0, SY + 32);
            haze.addColorStop(0, 'rgba(255,255,255,0)');
            haze.addColorStop(1, SKYI === 0 ? 'rgba(135,192,255,.32)' : SKYI === 1 ? 'rgba(255,175,115,.26)' : 'rgba(22,34,62,.34)');
            ctx.globalAlpha = 1;
            ctx.fillStyle = haze;
            ctx.fillRect(minX, SY - 45, spanW, 78);
        }
    }
    ctx.globalAlpha = 1;

    // Chão / rua distante no horizonte
    const streetY = SY + 32;
    if (mapType === 'beach') {
        ctx.fillStyle = '#25a8bd'; ctx.fillRect(minX, SY + 4, spanW, H - SY - 40);
        ctx.strokeStyle = 'rgba(225,250,255,.5)'; ctx.lineWidth = 1;
        for (let wy = SY + 18; wy < H - 40; wy += 24) {
            ctx.beginPath();
            for (let wx = minX; wx <= maxX; wx += 16) {
                const waveY = wy + Math.sin(wx * .035 + tVal * .04 + wy) * 2;
                if (wx === minX) ctx.moveTo(wx, waveY); else ctx.lineTo(wx, waveY);
            }
            ctx.stroke();
        }
    } else if (mapType === 'mountains') {
        ctx.fillStyle = '#456c59'; ctx.fillRect(minX, SY + 32, spanW, H - SY - 68);
        ctx.fillStyle = '#294a3d';
        for (let tx = Math.floor(minX / 42) * 42; tx < maxX; tx += 42) {
            const th = 18 + Math.abs(Math.sin(tx * .09)) * 28;
            ctx.beginPath(); ctx.moveTo(tx, SY + 34); ctx.lineTo(tx + 13, SY + 34 - th); ctx.lineTo(tx + 26, SY + 34); ctx.fill();
        }
    } else {
    ctx.fillStyle = SKYI === 2 ? '#2e2821' : SKYI === 1 ? '#b09168' : '#c9b27c';
    ctx.fillRect(minX, streetY, spanW, maxY - streetY);
    ctx.fillStyle = SKYI === 2 ? '#221d17' : '#a88d58';
    ctx.fillRect(minX, streetY, spanW, 4);

    // Postes e fios balançando suavemente com o vento
    ctx.strokeStyle = SKYI === 2 ? 'rgba(15,15,20,.9)' : 'rgba(55,50,42,.58)';
    ctx.lineWidth = 1;
    const wireSway = Math.sin(tVal * .035) * 1.4 + windVal * 2.4;
    for (let px = -150; px < W + 190; px += 190) {
        ctx.fillStyle = SKYI === 2 ? '#1b1b22' : '#6e6252';
        ctx.fillRect(px - 2, streetY - 22, 3, 24);
        ctx.beginPath(); ctx.moveTo(px, streetY - 19);
        ctx.quadraticCurveTo(px + 95 + wireSway, streetY - 10, px + 190, streetY - 19);
        ctx.stroke();
    }

    // Laje e mureta em primeiro plano com textura sutil
    }
    const lajeY = H - 36;
    ctx.fillStyle = mapType === 'beach' ? '#e9c77c' : mapType === 'mountains' ? '#536950' : SKYI === 2 ? '#453429' : SKYI === 1 ? '#a9855a' : '#c2a670';
    ctx.fillRect(minX, lajeY, spanW, maxY - lajeY);
    ctx.fillStyle = mapType === 'beach' ? '#d7ad61' : mapType === 'mountains' ? '#3d5140' : SKYI === 2 ? '#30231b' : '#8f7545';
    ctx.fillRect(minX, lajeY, spanW, 5);
    ctx.fillStyle = SKYI === 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.18)';
    ctx.fillRect(minX, lajeY + 5, spanW, 1.5);
    ctx.strokeStyle = mapType === 'beach' || mapType === 'mountains' ? 'rgba(0,0,0,.12)' : SKYI === 2 ? 'rgba(0,0,0,.25)' : 'rgba(80,60,30,.18)';
    ctx.lineWidth = 1;
    for (let bx = Math.floor(minX / 36) * 36; bx < maxX; bx += 36) {
        ctx.beginPath(); ctx.moveTo(bx, lajeY + 5); ctx.lineTo(bx, lajeY + 20); ctx.stroke();
    }
}

function makeTail(len, kx = W * .55, ky = 135) {
    return Array.from({ length: len }, (_, i) => ({ x: kx + i * 2, y: ky + i * 8, vx: 0, vy: 0 }));
}

function addFloatText(x, y, text, color = '#ffd60a', size = 12) {
    floatTexts.push({ x, y, vy: -.55, text, color, size, life: 58, maxLife: 58 });
}

function createEnemy(level, index, count, isBoss = false, rising = false) {
    const ty = TY[index % TY.length];
    const baseHp = (42 + level * 6) * ty.hp * (isBoss ? 1.75 : 1);
    const des = EN_DESIGNS[(index + level) % EN_DESIGNS.length];
    const ex = count === 1 ? W / 2 : 64 + (W - 128) * (index / (count - 1));
    const ey = rising ? SY - 20 : SY - 46 - (index % 2) * 38;
    return {
        ax: ex, x: ex, y: ey, vx: 0, vy: 0,
        hx: ex, hy: 45 + Math.random() * 60,
        z: .25 + Math.random() * .55, hz: .18 + Math.random() * .72,
        des, ty, isBoss, hp: baseHp, mhp: baseHp,
        st: 0, atk: 0, nt: 45 + Math.random() * 85,
        sp: 0, ang: 0, fy: 0, lp: 0, la: 0, mv: 0, cx: 0, cy: 0,
        clash: 0, hintCd: 0, spawnIn: rising ? 60 : 0,
        tail: makeTail(isBoss ? 28 : 22, ex, ey + 18)
    };
}

function init(level, score, infinite = false) {
    const isBossLevel = !infinite && level % 3 === 0;
    const n = infinite ? 4 : Math.min(level + 1, 6); // Quatro rivais + a pipa do jogador: cinco no total.
    sparks = []; floatTexts = []; lastUi = {}; modalShown = false; paused = false;
    ui.modal.classList.add('hidden');
    windLines = Array.from({ length: 12 }, () => ({ x: Math.random() * W, y: 20 + Math.random() * (SY - 30), l: 18 + Math.random() * 28, a: Math.random() }));
    const mod = PIPAS[PMI];
    g = {
        level, score, stageStartScore: score, infinite, pendingSpawns: [], pauseAt: null, over: 0, overTimer: 0, clearWait: 0, t: 0, wind: 0, gust: 0, shake: 0,
        combo: 0, comboTimer: 0, maxCombo: 0, cutsThisStage: 0, aparosThisStage: 0, newRecord: false,
        birds: Array.from({ length: 3 }, (_, i) => ({ x: 100 + i * 180, y: 45 + i * 22, vx: .55 + Math.random() * .35, ph: i * 2 })),
        p: {
            x: W * .52, y: 115, vx: 0, vy: 0, z: .15, vz: 0, sp: 0, fall: 0,
            ang: -.35,
            hp: 100, cz: 0, cd: 0, en: 100, db: 0, dbSide: 1, dbWhip: 0, tension: .65,
            tail: makeTail(mod.tailLen, W * .52, 135)
        },
        cl: Array.from({ length: 4 }, () => ({ x: Math.random() * W, y: 35 + Math.random() * 115, s: .06 + Math.random() * .12, r: 14 + Math.random() * 15 })),
        en: []
    };
    for (let i = 0; i < n; i++) {
        const isBoss = isBossLevel && i === n - 1;
        g.en.push(createEnemy(level, i, n, isBoss));
    }
    if (gameStarted && isBossLevel) {
        addFloatText(W / 2, 75, '👑 FASE DE CHEFÃO!', '#ffd60a', 15);
    }
}

function segIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
    const d = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (d === 0) return null;
    const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / d;
    const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / d;
    return (ua > 0 && ua < 1 && ub > 0 && ub < 1) ? { x: x1 + ua * (x2 - x1), y: y1 + ua * (y2 - y1) } : null;
}

function snd(f, d, t, vol = .045) {
    if (muted) return;
    try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        const o = AC.createOscillator(), v = AC.createGain();
        o.type = t; o.frequency.value = f; v.gain.value = vol;
        o.connect(v); v.connect(AC.destination);
        o.start();
        v.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d);
        o.stop(AC.currentTime + d);
    } catch (e) { }
}

function playAparoSound() {
    snd(523, .08, 'triangle', .055);
    setTimeout(() => snd(659, .08, 'triangle', .055), 65);
    setTimeout(() => snd(784, .14, 'sine', .06), 130);
}
function playWinSound() {
    snd(523, .12, 'triangle', .055);
    setTimeout(() => snd(659, .12, 'triangle', .055), 95);
    setTimeout(() => snd(784, .25, 'triangle', .065), 190);
}

function dibicar() {
    const p = g.p, mod = PIPAS[PMI]; if (!gameStarted || paused || g.over || p.en < 14) return;
    p.en -= 14;
    p.db = 24;
    p.dbSide *= -1;

    const jMag = Math.hypot(joy.dx, joy.dy);
    if (joy.active && jMag > .15) {
        const targetAng = Math.atan2(joy.dx, -joy.dy);
        p.ang = normAng(p.ang + normAng(targetAng - p.ang) * .72);
        p.dbWhip = normAng(targetAng - p.ang) * .45;
    } else if (keys.l || keys.r || keys.u || keys.d) {
        const ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), iy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
        if (ix || iy) {
            const targetAng = Math.atan2(ix, -iy);
            p.ang = normAng(p.ang + normAng(targetAng - p.ang) * .72);
            p.dbWhip = normAng(targetAng - p.ang) * .45;
        }
    } else if (mouse.active) {
        const qm = pr(p), mdx = mouse.x - qm.X, mdy = mouse.y - qm.Y;
        if (Math.hypot(mdx, mdy) > 8) {
            const targetAng = Math.atan2(mdx, -mdy);
            const diff = normAng(targetAng - p.ang);
            p.ang = normAng(p.ang + diff * .78);
            p.dbWhip = diff * .45;
        } else {
            const turnStep = p.dbSide * .65;
            p.ang = normAng(p.ang + turnStep);
            p.dbWhip = p.dbSide * .38;
        }
    } else {
        const turnStep = p.dbSide * .65;
        p.ang = normAng(p.ang + turnStep);
        p.dbWhip = p.dbSide * .38;
    }

    const dirX = Math.sin(p.ang), dirY = -Math.cos(p.ang);
    p.vx = p.vx * .4 + dirX * (mod.thrust * 1.22);
    p.vy = p.vy * .4 + dirY * (mod.thrust * 1.22);
    p.tension = 1.15;

    if (p.tail && p.tail.length > 2) {
        for (let i = 1; i < Math.min(10, p.tail.length); i++) {
            p.tail[i].vx -= dirX * (2.8 - i * .22);
            p.tail[i].vy -= dirY * (2.8 - i * .22);
        }
    }
    const q = pr(p);
    for (let i = 0; i < 7; i++) {
        sparks.push({
            x: q.X + dirX * 18 * q.s + (Math.random() - .5) * 10,
            y: q.Y + dirY * 18 * q.s + (Math.random() - .5) * 10,
            vx: -dirX * (2.2 + Math.random() * 2.5) + (Math.random() - .5) * 2,
            vy: -dirY * (2.2 + Math.random() * 2.5) + (Math.random() - .5) * 2,
            l: 11, w: 1
        });
    }
    snd(640, .05, 'triangle');
    setTimeout(() => snd(900, .06, 'sine'), 30);
}

function cerol() {
    if (!gameStarted || paused || g.over || g.p.cd > 0) return;
    g.p.cz = 180; g.p.cd = 540;
    addFloatText(pr(g.p).X, pr(g.p).Y - 26, '🔥 CEROL ATIVO!', '#ff9e00', 11);
    snd(520, .14, 'triangle');
    setTimeout(() => snd(760, .1, 'sine'), 50);
}

function updateTail(tail, tx, ty, wind, st) {
    if (!tail || !tail.length) return;
    tail[0].x = tx; tail[0].y = ty;
    const segLen = 8.5;
    for (let i = 1; i < tail.length; i++) {
        const prev = tail[i - 1], cur = tail[i];
        const wave = Math.sin(g.t * .16 - i * .45) * (.45 + Math.abs(wind) * .35);
        cur.vx = (cur.vx + wind * .14 + wave * .06) * .86;
        cur.vy = (cur.vy + .32 + (st ? .18 : 0)) * .86;
        cur.x += cur.vx; cur.y += cur.vy;
        const dx = cur.x - prev.x, dy = cur.y - prev.y, dist = Math.hypot(dx, dy) || .001;
        if (dist > segLen) {
            cur.x = prev.x + (dx / dist) * segLen;
            cur.y = prev.y + (dy / dist) * segLen;
        }
    }
}

function openModal(mode) {
    modalShown = true;
    ui.modal.classList.remove('hidden');
    ui.modalBadge.classList.add('hidden');
    ui.btnModalSecondary.classList.add('hidden');

    if (mode === 'pause') {
        ui.modalTitle.textContent = 'Jogo Pausado';
        ui.modalSub.textContent = 'Respire fundo e volte para a disputa!';
        ui.btnModalPrimary.textContent = '▶ Continuar';
        ui.btnModalSecondary.classList.remove('hidden');
        ui.btnModalSecondary.textContent = '🔄 Reiniciar Fase';
    } else if (mode === 'win') {
        ui.modalTitle.textContent = `Fase ${g.level} Concluída!`;
        ui.modalSub.textContent = g.aparosThisStage > 0 ? 'Você dominou o céu e ainda aparou pipas!' : 'Todos os rivais foram cortados!';
        if (g.newRecord) ui.modalBadge.classList.remove('hidden');
        ui.btnModalPrimary.textContent = `▶ Ir para Fase ${g.level + 1}`;
        ui.btnModalSecondary.classList.remove('hidden');
        ui.btnModalSecondary.textContent = '🔄 Repetir Fase';
    } else if (g.infinite) {
        ui.modalTitle.textContent = 'Fim do Modo Infinito';
        ui.modalSub.textContent = `Você cortou ${g.cutsThisStage} pipas. Tente bater seu recorde!`;
        if (g.newRecord) ui.modalBadge.classList.remove('hidden');
        ui.btnModalPrimary.textContent = '♾️ Tentar novamente';
    } else {
        ui.modalTitle.textContent = 'Linha Cortada!';
        ui.modalSub.textContent = 'Um rival levou a melhor desta vez. Tente de novo!';
        if (g.newRecord) ui.modalBadge.classList.remove('hidden');
        ui.btnModalPrimary.textContent = '🔄 Tentar Novamente';
    }

    ui.modalStats.innerHTML = `
  <div class="m-stat"><small>Pontos</small><b>${g.score}</b></div>
  <div class="m-stat"><small>Recorde</small><b>${saveData.bestScore}</b></div>
  <div class="m-stat"><small>Cortadas</small><b>${g.cutsThisStage}</b></div>
  <div class="m-stat"><small>Aparos</small><b>${g.aparosThisStage}</b></div>
  <div class="m-stat"><small>Moedas</small><b>${saveData.coins}</b></div>
 `;
}

function recordScore() {
    if (g.score > saveData.bestScore) { saveData.bestScore = g.score; g.newRecord = true }
    if (g.level > saveData.bestLevel) saveData.bestLevel = g.level;
    persistSave();
    updateHomeStats();
}

function step() {
    if (paused) return;
    const p = g.p, mod = PIPAS[PMI], lin = LINHAS[LINHAI]; g.t++;
    if (g.infinite && !g.over) {
        const now = performance.now();
        for (let i = g.pendingSpawns.length - 1; i >= 0; i--) {
            const pending = g.pendingSpawns[i];
            if (now < pending.at) continue;
            g.en[pending.slot] = createEnemy(g.level, pending.slot, g.en.length, false, true);
            addFloatText(g.en[pending.slot].ax, SY - 36, 'NOVA PIPA SUBINDO!', '#90e0ef', 11);
            g.pendingSpawns.splice(i, 1);
        }
    }
    if (g.shake > 0) g.shake *= .85;
    if (g.comboTimer > 0) { g.comboTimer--; if (g.comboTimer === 0) g.combo = 0 }

    g.gust = Math.max(0, Math.sin(g.t / 180) * Math.cos(g.t / 67)) * 1.1;
    g.wind = Math.sin(g.t / 260) * 1.1 + Math.sin(g.t / 95) * .4 + (Math.sin(g.t / 260) >= 0 ? g.gust : -g.gust);

    for (const c of g.cl) { c.x += c.s + g.wind * .25; if (c.x > W + 60) c.x = -60; else if (c.x < -60) c.x = W + 60 }
    for (const w of windLines) {
        w.x += g.wind * 3 + (g.wind >= 0 ? 1 : -1);
        if (w.x > W + 40) w.x = -40; else if (w.x < -40) w.x = W + 40;
    }
    for (const b of g.birds) {
        b.x += b.vx + g.wind * .12; b.ph += .18;
        if (b.x > W + 30) b.x = -30; else if (b.x < -30) b.x = W + 30;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .15;
        if (--s.l <= 0) sparks.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
        const ft = floatTexts[i]; ft.y += ft.vy;
        if (--ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (p.cz > 0) p.cz--; if (p.cd > 0) p.cd--;
    if (p.db > 0) {
        p.db--;
        const boost = (p.db / 24) * .42;
        p.vx += Math.sin(p.ang) * boost;
        p.vy += -Math.cos(p.ang) * boost;
    }
    p.dbWhip *= .78;
    p.en = Math.min(100, p.en + .44);

    if (!gameStarted) {
        p.x = W * .52 + Math.sin(g.t * .025) * 55;
        p.y = 115 + Math.cos(g.t * .035) * 18;
        p.ang = Math.sin(g.t * .025) * .45;
        p.tension = .75;
    } else if (!g.over) {
        if (wheelPull > 0) wheelPull--;
        if (wheelRel > 0) wheelRel--;
        const isPulling = pull || mouse.downR || wheelPull > 0;
        const isReleasing = rel || wheelRel > 0;

        if (isPulling) { p.vz -= .0022; p.tension = Math.min(1, p.tension + .1) }
        else if (isReleasing) { p.vz += .0022; p.tension = Math.max(.12, p.tension - .1) }
        else { p.tension += ((.62 + Math.min(.38, p.sp * .05)) - p.tension) * .08 }
        p.vz *= .88; p.z = cl(p.z + p.vz, 0, 1);

        let thrust = 0;
        const jMag = Math.hypot(joy.dx, joy.dy);
        if (joy.active && jMag > .15) {
            const targetAng = Math.atan2(joy.dx, -joy.dy);
            p.ang = normAng(p.ang + normAng(targetAng - p.ang) * mod.turn * 1.25);
            thrust = Math.min(jMag, .85) * .62;
        } else if (keys.l || keys.r || keys.u || keys.d) {
            if (keys.l) p.ang = normAng(p.ang - .09 * (mod.turn / .14));
            if (keys.r) p.ang = normAng(p.ang + .09 * (mod.turn / .14));
            if (keys.u || keys.d) {
                const ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), iy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
                if (ix || iy) {
                    const targetAng = Math.atan2(ix, -iy);
                    p.ang = normAng(p.ang + normAng(targetAng - p.ang) * mod.turn);
                }
            }
            thrust = (keys.u || keys.d) ? .55 : .36;
        } else if (mouse.active) {
            const qm = pr(p);
            const mdx = mouse.x - qm.X, mdy = mouse.y - qm.Y;
            const mDist = Math.hypot(mdx, mdy);
            if (mDist > 6) {
                const targetAng = Math.atan2(mdx, -mdy);
                p.ang = normAng(p.ang + normAng(targetAng - p.ang) * mod.turn * 1.35);
                thrust = cl(mDist / 95, .14, .68);
            } else {
                if (p.db <= 0) {
                    const idleAng = normAng(g.wind * .22 + Math.sin(g.t * .04) * .14);
                    p.ang = normAng(p.ang + normAng(idleAng - p.ang) * .04);
                }
                p.vy -= .12;
            }
        } else {
            if (p.db <= 0) {
                const idleAng = normAng(g.wind * .22 + Math.sin(g.t * .04) * .14);
                p.ang = normAng(p.ang + normAng(idleAng - p.ang) * .032);
            }
            p.vy -= .14;
        }

        if (isPulling && thrust === 0) thrust = .36;
        const pullBoost = (isPulling ? 1.38 : isReleasing ? .75 : 1) * lin.spd;

        const dirX = Math.sin(p.ang), dirY = -Math.cos(p.ang);
        p.vx = (p.vx + dirX * thrust * pullBoost + g.wind * .07) * .92;
        p.vy = (p.vy + dirY * thrust * pullBoost + (isReleasing ? .18 : .11)) * .92;

        const nextX = p.x + p.vx, nextY = p.y + p.vy;
        if (nextX < -40 || nextX > 680) p.vx *= -.35;
        if (nextY < -65 || nextY > 235) p.vy *= -.35;
        p.x = cl(nextX, -40, 680);
        p.y = cl(nextY, -65, 235);
        p.sp = Math.hypot(p.vx, p.vy);
    } else if (g.over === 1) {
        p.vy = Math.min(p.vy + .12, 3.4);
        p.vx = p.vx * .96 + Math.sin(g.t * .09) * .3 + g.wind * .08;
        p.x += p.vx; p.y += p.vy;
        p.ang += .09;
        g.overTimer++;
        if (g.overTimer === 36 && !modalShown) openModal('lose');
    } else if (g.over === 2) {
        g.overTimer++;
        if (g.overTimer === 28 && !modalShown) openModal('win');
    }

    const Pq = pr(p);
    const pTailX = Pq.X - Math.sin(p.ang) * 25 * Pq.s;
    const pTailY = Pq.Y + Math.cos(p.ang) * 25 * Pq.s;
    updateTail(p.tail, pTailX, pTailY, g.wind, g.over === 1);

    // Rivais
    for (const e of g.en) {
        if (e.clash > 0) e.clash--;
        if (e.hintCd > 0) e.hintCd--;
        if (e.st === 2 || e.st === 3) continue;
        if (e.st === 1) {
            e.vy = Math.min(e.vy + .085, 2.3);
            e.vx = e.vx * .96 + Math.sin(g.t * .08 + e.ax) * .26 + g.wind * .1;
            e.x += e.vx; e.y += e.vy;
            e.ang += .075;
            const Eq = pr(e);
            updateTail(e.tail, Eq.X - Math.sin(e.ang) * 22 * Eq.s, Eq.Y + Math.cos(e.ang) * 22 * Eq.s, g.wind, true);

            // Mecânica de APARO: pegar a pipa cortada no ar antes que caia!
            if (gameStarted && g.over !== 1 && Math.abs(p.z - e.z) < .35) {
                const dKite = Math.hypot(Pq.X - Eq.X, Pq.Y - Eq.Y);
                if (dKite < 32 * Pq.s + 14) {
                    e.st = 2;
                    g.score += 75;
                    g.aparosThisStage++;
                    p.hp = Math.min(100, p.hp + 18);
                    p.en = Math.min(100, p.en + 25);
                    recordScore();
                    for (let i = 0; i < 14; i++) {
                        sparks.push({ x: Eq.X, y: Eq.Y, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4, l: 20, c: '#4cc9f0' });
                    }
                    addFloatText(Eq.X, Eq.Y - 14, '🙌 APAROU! +75', '#4cc9f0', 13);
                    playAparoSound();
                    continue;
                }
            }
            if (e.y >= SY + 32) { e.st = 3 }
            continue;
        }

        e.nt--;
        const targetZ = (e.atk > 0 && gameStarted && g.over !== 1) ? p.z : e.hz + Math.sin(g.t / 110 + e.hx) * .2;
        e.z = cl(e.z + (targetZ - e.z) * .022, 0, 1);

        let tx = e.hx + Math.sin(g.t / 70 + e.hx) * 42, ty = e.hy + Math.cos(g.t / 90 + e.hx) * 22, spd = .32;
        if (e.atk > 0 && gameStarted && g.over !== 1) {
            e.atk--;
            tx = p.x + (p.x - e.x) * .4;
            ty = p.y + (p.y - e.y) * .4;
            spd = (e.isBoss ? .62 : .52) + g.level * .035;
        } else if (e.lp > 0) {
            e.lp--; e.la += .12;
            if (e.mv === 1) { tx = e.cx + Math.cos(e.la) * 55; ty = e.cy + Math.sin(e.la) * 55; spd = .55 }
            else if (e.mv === 2) { const r = 12 + e.la * 8; tx = e.cx + Math.cos(e.la * 1.2) * r; ty = e.cy + Math.sin(e.la * 1.2) * r * .7 - e.la * 3; spd = .5 }
            else if (e.mv === 3) { tx = e.cx + Math.sin(e.la * 1.6) * 140; ty = e.cy + e.la * 5; spd = .55 }
            else { tx = e.cx; ty = e.cy + (e.lp > 35 ? 90 : -30); spd = .6 }
        } else if (e.nt <= 0) {
            if (Math.random() < (e.isBoss ? .42 : .55)) {
                e.mv = 1 + ((Math.random() * 4) | 0); e.lp = 70; e.la = 0;
                e.cx = e.mv === 1 ? e.x - 50 : e.mv === 2 ? e.x - 12 : e.x; e.cy = e.y;
            } else e.atk = e.isBoss ? 62 : 48;
            e.nt = Math.max(45, 90 + Math.random() * 130 - g.level * 5);
        }

        for (const other of g.en) {
            if (other === e || other.st !== 0) continue;
            const sx = e.x - other.x, sy = e.y - other.y, distance = Math.hypot(sx, sy);
            if (distance > 0 && distance < 92) {
                const push = (92 - distance) * .9 / distance;
                tx += sx * push;
                ty += sy * push;
            }
        }
        const dx = tx - e.x, dy = ty - e.y;
        const desiredAng = Math.atan2(dx, -dy);
        e.ang = normAng(e.ang + normAng(desiredAng - e.ang) * .11 * e.ty.k);

        const edx = Math.sin(e.ang), edy = -Math.cos(e.ang);
        e.vx = (e.vx + edx * spd * e.ty.k + g.wind * .06) * .91;
        e.vy = (e.vy + edy * spd * e.ty.k) * .91;
        e.x = cl(e.x + e.vx, 20, W - 20);
        if (e.spawnIn > 0) {
            e.spawnIn--;
            e.y = Math.max(e.hy, e.y - 2.8);
            e.vy = 0;
        } else {
            e.y = cl(e.y + e.vy, 25, SY - 20);
        }
        e.sp = Math.hypot(e.vx, e.vy);

        const Eq = pr(e);
        updateTail(e.tail, Eq.X - Math.sin(e.ang) * 22 * Eq.s, Eq.Y + Math.cos(e.ang) * 22 * Eq.s, g.wind, false);
    }

    // Cruzamento de linhas ("Rela")
    if (gameStarted && !g.over) {
        const P = pr(p);
        const pTipX = P.X + Math.sin(p.ang + p.dbWhip) * 6 * P.s;
        const pTipY = P.Y - Math.cos(p.ang + p.dbWhip) * 6 * P.s;

        for (const e of g.en) {
            if (e.st !== 0 || e.spawnIn > 0) continue;
            const E = pr(e);
            const eTipX = E.X + Math.sin(e.ang) * 5 * E.s;
            const eTipY = E.Y - Math.cos(e.ang) * 5 * E.s;
            const hit = segIntersect(PA, PY, pTipX, pTipY, e.ax, SY + 32, eTipX, eTipY);
            if (!hit) continue;

            if (Math.abs(p.z - e.z) < .22) {
                const pAct = pull || mouse.downR || wheelPull > 0, rAct = rel || wheelRel > 0;
                const pm = lin.cut * (pAct ? 1.5 : 1) * (rAct ? .6 : 1) * mod.pw;
                const tk = lin.res * (pAct ? 1.35 : 1) * (rAct ? .45 : 1) * mod.tk;
                const pw = (.32 + p.sp * .38 + (p.cz > 0 ? 2.8 : 0) + (p.db > 0 ? 5.5 : 0)) * pm;
                const ew = (.3 + e.sp * .45 + g.level * .1) * e.ty.dm / tk;
                e.hp -= pw; p.hp -= ew;
                e.clash = 8;
                for (let i = 0; i < 5; i++) {
                    sparks.push({
                        x: hit.x, y: hit.y,
                        vx: (Math.random() - .5) * 5, vy: -Math.random() * 3.8,
                        l: 14, c: p.cz > 0 ? '#ff7a1a' : '#ffe066'
                    });
                }
                if (g.t % 5 === 0) snd(190 + Math.random() * 130, .045, 'sawtooth', .035);

                if (e.hp <= 0) {
                    e.st = 1; e.fy = 0; e.vy = -1.1; e.vx = (Math.random() - .5) * 1.6;
                    g.combo++; g.comboTimer = 240;
                    if (g.combo > g.maxCombo) g.maxCombo = g.combo;
                    g.cutsThisStage++; saveData.totalCuts++;
                    addCoins(1);
                    addFloatText(E.X, E.Y - 34, '+1 🪙', '#ffd60a', 10);
                    if (g.infinite) g.level = 1 + Math.floor(g.cutsThisStage / 5);

                    const mult = Math.min(g.combo, 4);
                    const styleBonus = (p.db > 0 ? 50 : 0) + (p.cz > 0 ? 40 : 0) + (e.isBoss ? 200 : 0);
                    const pts = (100 + styleBonus) * mult;
                    g.score += pts;
                    g.shake = e.isBoss ? 9 : 6;
                    recordScore();

                    for (let i = 0; i < 16; i++) {
                        sparks.push({ x: E.X, y: E.Y, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 5, l: 22, c: e.isBoss ? '#ffd60a' : '#ff9e00' });
                    }
                    const tag = e.isBoss ? '👑 CHEFÃO CORTADO!' : g.combo > 1 ? `🔥 COMBO ${g.combo}x!` : p.db > 0 ? '⚡ NA DIBICADA!' : '✂️ VOOU!';
                    addFloatText(E.X, E.Y - 16, `${tag} +${pts}`, g.combo > 1 || e.isBoss ? '#ffd60a' : '#7CFC00', 12);
                    if (g.infinite) {
                        const slot = g.en.indexOf(e);
                        e.st = 2;
                        g.pendingSpawns.push({ slot, at: performance.now() + 20000 });
                        addFloatText(E.X, E.Y - 48, 'NOVA PIPA EM 20s', '#90e0ef', 11);
                    }
                    snd(880, .22, 'square', .05);
                } else if (p.hp <= 0) {
                    g.over = 1; p.fall = 0; p.vy = -1.5; g.shake = 10;
                    recordScore();
                    snd(120, .55, 'sawtooth', .06);
                }
                break;
            } else if (e.hintCd <= 0) {
                e.hintCd = 38;
                const hint = e.z > p.z ? 'SOLTAR ⬆️' : 'PUXAR ⬇️';
                addFloatText(hit.x, hit.y - 10, hint, '#90e0ef', 10);
            }
        }

        const allCut = g.en.every(e => e.st !== 0);
        if (!g.over && !g.infinite && allCut) {
            const anyAirborne = g.en.some(e => e.st === 1 && e.y < SY + 20);
            if (!anyAirborne || g.clearWait >= 75) {
                g.over = 2;
                addCoins(4 + g.level);
                recordScore();
                playWinSound();
            } else {
                g.clearWait++;
            }
        }
    }
}

function line(x1, y1, x2, y2, c, w, tension = .6, whip = 0, glow = null) {
    const sag = (1.15 - tension) * 34;
    const whipWave = whip > 0 ? Math.sin(g.t * 1.4) * (whip * .55) : 0;
    const sway = Math.sin(g.t / 22 + x1) * 2 + g.wind * (6 - tension * 3.5) + whipWave;
    ctx.save();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 7 }
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + sway, (y1 + y2) / 2 + sag, x2, y2);
    ctx.stroke();
    ctx.restore();
}

function drawClassicTail(targetCtx, tail, s, tVal = 0, des = null) {
    if (!tail || tail.length < 2) return;
    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(25,25,30,.85)';
    targetCtx.lineWidth = Math.max(.8, 1.1 * s);
    targetCtx.beginPath();
    for (let i = 0; i < tail.length; i++) {
        const seg = tail[i];
        if (i === 0) targetCtx.moveTo(seg.x, seg.y); else targetCtx.lineTo(seg.x, seg.y);
    }
    targetCtx.stroke();

    const palette = des ? [des.c1, des.c2, des.c3] : ['#111111'];
    targetCtx.lineWidth = Math.max(1.3, 2.0 * s);
    for (let i = 1; i < tail.length; i++) {
        const seg = tail[i], prev = tail[i - 1];
        const dx = seg.x - prev.x, dy = seg.y - prev.y, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const flutter = Math.sin(tVal * .25 + i * .9) * .25;
        const rx = nx + flutter, ry = ny;
        const ribbonHalf = 4.8 * s;
        targetCtx.strokeStyle = palette[i % palette.length];
        targetCtx.beginPath();
        targetCtx.moveTo(seg.x - rx * ribbonHalf, seg.y - ry * ribbonHalf);
        targetCtx.lineTo(seg.x + rx * ribbonHalf, seg.y + ry * ribbonHalf);
        targetCtx.stroke();
    }
    targetCtx.restore();
}

function drawClassicKite(targetCtx, x, y, ang, des, s = 1, tail = null, tVal = 0, isBoss = false) {
    if (tail) drawClassicTail(targetCtx, tail, s, tVal, des);

    const isDiamond = des.shape === 'diamond';
    const topL = isDiamond ? [0, -25] : [-19, -16];
    const topR = isDiamond ? [19, 0] : [19, -16];
    const sideR = isDiamond ? [0, 25] : [19, 2];
    const bot = [0, 25];
    const sideL = isDiamond ? [-19, 0] : [-19, 2];
    const bodyPoints = isDiamond ? [[0, -25], [19, 0], [0, 25], [-19, 0]] : [topL, topR, sideR, bot, sideL];
    const traceBody = () => {
        targetCtx.beginPath();
        targetCtx.moveTo(bodyPoints[0][0], bodyPoints[0][1]);
        for (let i = 1; i < bodyPoints.length; i++) targetCtx.lineTo(bodyPoints[i][0], bodyPoints[i][1]);
        targetCtx.closePath();
    };

    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(ang);
    targetCtx.scale(s, s);
    targetCtx.lineJoin = 'round';

    if (isBoss) {
        targetCtx.strokeStyle = 'rgba(255,214,10,.65)';
        targetCtx.lineWidth = 2.5;
        targetCtx.beginPath(); targetCtx.arc(0, 2, 28, 0, 7); targetCtx.stroke();
    }

    // Vareta central e estirantes
    targetCtx.strokeStyle = '#d8b46c';
    targetCtx.lineWidth = 1.6;
    targetCtx.beginPath();
    targetCtx.moveTo(0, -27); targetCtx.lineTo(0, 24);
    targetCtx.stroke();

    targetCtx.strokeStyle = 'rgba(255,255,255,.75)';
    targetCtx.lineWidth = .85;
    targetCtx.beginPath();
    if (isDiamond) {
        targetCtx.moveTo(-19, 0); targetCtx.lineTo(0, -25); targetCtx.lineTo(19, 0);
        targetCtx.moveTo(-19, 0); targetCtx.lineTo(0, 0); targetCtx.lineTo(19, 0);
    } else {
        targetCtx.moveTo(topL[0], topL[1]); targetCtx.lineTo(0, -25); targetCtx.lineTo(topR[0], topR[1]);
        targetCtx.moveTo(topL[0], topL[1]); targetCtx.lineTo(0, -19); targetCtx.lineTo(topR[0], topR[1]);
    }
    targetCtx.stroke();

    // Sombra sutil
    targetCtx.save();
    targetCtx.translate(5, 7);
    targetCtx.fillStyle = 'rgba(0,0,0,.15)';
    traceBody(); targetCtx.fill();
    targetCtx.restore();

    // Clip no corpo da pipa
    targetCtx.save();
    traceBody(); targetCtx.clip();

    targetCtx.fillStyle = des.c1;
    targetCtx.fillRect(-24, -22, 48, 52);

    if (des.style === 'bulldog') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath();
        targetCtx.moveTo(-14, -11); targetCtx.lineTo(-4, -7); targetCtx.lineTo(0, -9); targetCtx.lineTo(4, -7); targetCtx.lineTo(14, -11);
        targetCtx.lineTo(15, 2); targetCtx.lineTo(8, 14); targetCtx.lineTo(0, 20); targetCtx.lineTo(-8, 14); targetCtx.lineTo(-15, 2);
        targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.moveTo(-10, -4); targetCtx.lineTo(-3, -2); targetCtx.lineTo(-8, 1); targetCtx.closePath(); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.moveTo(10, -4); targetCtx.lineTo(3, -2); targetCtx.lineTo(8, 1); targetCtx.closePath(); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.arc(0, 3, 3.5, 0, 7); targetCtx.fill();
        targetCtx.fillStyle = '#ffffff';
        targetCtx.beginPath(); targetCtx.moveTo(-5, 8); targetCtx.lineTo(-3, 4); targetCtx.lineTo(-1, 8); targetCtx.closePath(); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.moveTo(5, 8); targetCtx.lineTo(3, 4); targetCtx.lineTo(1, 8); targetCtx.closePath(); targetCtx.fill();
    } else if (des.style === 'star') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(0, -16); targetCtx.lineTo(20, -16); targetCtx.lineTo(20, 0); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.fillRect(-20, 4, 9, 10);
    } else if (des.style === 'sun') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(-20, -16); targetCtx.lineTo(-4, -16); targetCtx.lineTo(14, 14); targetCtx.lineTo(-8, 14); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.arc(4, 2, 6, 0, 7); targetCtx.fill();
    } else if (des.style === 'grafite') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(-20, -4); targetCtx.lineTo(20, -8); targetCtx.lineTo(20, 0); targetCtx.lineTo(-20, 4); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.fillRect(-14, 6, 28, 4);
    } else if (des.style === 'raia') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(-20, -16); targetCtx.lineTo(0, 2); targetCtx.lineTo(20, -16); targetCtx.lineTo(20, -6); targetCtx.lineTo(0, 12); targetCtx.lineTo(-20, -6); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.moveTo(-10, -16); targetCtx.lineTo(10, -16); targetCtx.lineTo(0, -4); targetCtx.closePath(); targetCtx.fill();
    } else if (des.style === 'bandeira') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(0, -12); targetCtx.lineTo(15, 2); targetCtx.lineTo(0, 16); targetCtx.lineTo(-15, 2); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.arc(0, 2, 6.5, 0, 7); targetCtx.fill();
        targetCtx.fillStyle = '#ffffff';
        targetCtx.fillRect(-6.5, 1, 13, 2);
    } else if (des.style === 'skull') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.ellipse(0, -3, 10, 10.5, 0, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.roundRect(-7.5, 3, 15, 10, 2); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.ellipse(-4, -2, 2.6, 3.2, -.15, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.ellipse(4, -2, 2.6, 3.2, .15, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.moveTo(0, 2); targetCtx.lineTo(-1.8, 5); targetCtx.lineTo(1.8, 5); targetCtx.closePath(); targetCtx.fill();
        targetCtx.strokeStyle = des.c3; targetCtx.lineWidth = 1;
        targetCtx.beginPath(); targetCtx.moveTo(-5, 8); targetCtx.lineTo(5, 8); targetCtx.moveTo(-2.5, 7); targetCtx.lineTo(-2.5, 12); targetCtx.moveTo(2.5, 7); targetCtx.lineTo(2.5, 12); targetCtx.stroke();
    } else if (des.style === 'fan') {
        const fanColors = [des.c1, des.c2, des.c3, '#ef3340'];
        const fanTop = [-19, -9.5, 0, 9.5, 19];
        for (let i = 0; i < 4; i++) {
            targetCtx.fillStyle = fanColors[i];
            targetCtx.beginPath(); targetCtx.moveTo(0, 24); targetCtx.lineTo(fanTop[i], -16); targetCtx.lineTo(fanTop[i + 1], -16); targetCtx.closePath(); targetCtx.fill();
        }
        targetCtx.strokeStyle = 'rgba(255,235,170,.9)'; targetCtx.lineWidth = .8;
        targetCtx.beginPath();
        for (let i = 1; i < 4; i++) { targetCtx.moveTo(0, 24); targetCtx.lineTo(fanTop[i], -16) }
        targetCtx.stroke();
    } else if (des.style === 'blueburst') {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(-20, -10); targetCtx.lineTo(2, -5); targetCtx.lineTo(18, -16); targetCtx.lineTo(8, -1); targetCtx.lineTo(-20, 2); targetCtx.closePath(); targetCtx.fill();
        targetCtx.beginPath(); targetCtx.moveTo(-20, 5); targetCtx.lineTo(0, 0); targetCtx.lineTo(12, -5); targetCtx.lineTo(2, 8); targetCtx.lineTo(-15, 22); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.moveTo(-12, 24); targetCtx.lineTo(-2, 5); targetCtx.lineTo(3, 3); targetCtx.lineTo(1, 24); targetCtx.closePath(); targetCtx.fill();
    } else {
        targetCtx.fillStyle = des.c2;
        targetCtx.beginPath(); targetCtx.moveTo(-20, -16); targetCtx.lineTo(20, -16); targetCtx.lineTo(20, -7); targetCtx.lineTo(-20, -3); targetCtx.closePath(); targetCtx.fill();
        targetCtx.fillStyle = des.c3;
        targetCtx.beginPath(); targetCtx.moveTo(-16, 4); targetCtx.lineTo(16, 4); targetCtx.lineTo(0, 22); targetCtx.closePath(); targetCtx.fill();
    }

    targetCtx.fillStyle = 'rgba(255,255,255,.12)';
    targetCtx.fillRect(-20, -16, 18, 40);

    targetCtx.strokeStyle = 'rgba(35,25,15,.65)';
    targetCtx.lineWidth = 1;
    targetCtx.beginPath();
    targetCtx.moveTo(0, -16); targetCtx.lineTo(0, 25);
    targetCtx.moveTo(sideL[0], sideL[1]); targetCtx.lineTo(sideR[0], sideR[1]);
    targetCtx.stroke();

    targetCtx.restore();

    targetCtx.strokeStyle = isBoss ? '#ffd60a' : 'rgba(20,20,25,.7)';
    targetCtx.lineWidth = isBoss ? 1.6 : 1;
    traceBody(); targetCtx.stroke();

    targetCtx.restore();
}

function drawLataDeLinha(c, x, y, lineColor, active) {
    c.save();
    c.translate(x, y);
    const rot = active ? Math.sin(g.t * .6) * .06 : 0;
    c.rotate(rot);

    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath(); c.ellipse(2, 22, 22, 6, 0, 0, 7); c.fill();

    const bodyGrad = c.createLinearGradient(-16, 0, 16, 0);
    bodyGrad.addColorStop(0, '#9aa5b1');
    bodyGrad.addColorStop(.3, '#f1f5f9');
    bodyGrad.addColorStop(.65, '#cbd5e1');
    bodyGrad.addColorStop(1, '#64748b');
    c.fillStyle = bodyGrad;
    c.fillRect(-15, -18, 30, 38);

    c.fillStyle = '#d62828';
    c.fillRect(-15, -8, 30, 18);
    c.fillStyle = '#fcbf49';
    c.fillRect(-15, -4, 30, 5);

    c.fillStyle = lineColor;
    c.fillRect(-16.5, -2, 33, 11);
    c.strokeStyle = 'rgba(0,0,0,.22)';
    c.lineWidth = .8;
    for (let ly = -1; ly <= 8; ly += 2.2) {
        c.beginPath(); c.moveTo(-16.5, ly); c.lineTo(16.5, ly); c.stroke();
    }

    c.fillStyle = '#e2e8f0';
    c.beginPath(); c.roundRect(-16.5, -21, 33, 4, 2); c.fill();
    c.beginPath(); c.roundRect(-16.5, 18, 33, 4, 2); c.fill();
    c.strokeStyle = '#475569'; c.lineWidth = 1;
    c.strokeRect(-16.5, -21, 33, 4);
    c.strokeRect(-16.5, 18, 33, 4);

    c.fillStyle = '#334155';
    c.beginPath(); c.ellipse(0, -20, 15, 4.2, 0, 0, 7); c.fill();
    c.strokeStyle = '#f8fafc'; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(0, -20, 15, 4.2, 0, 0, 7); c.stroke();

    c.fillStyle = '#e0a98a';
    c.beginPath(); c.ellipse(18, 6, 11, 22, -.18, 0, 7); c.fill();
    c.strokeStyle = '#b87d5e'; c.lineWidth = 1;
    for (let fy = -4; fy <= 12; fy += 5.5) {
        c.fillStyle = '#e0a98a';
        c.beginPath(); c.roundRect(7, fy, 12, 4.6, 2.3); c.fill(); c.stroke();
    }
    c.beginPath(); c.ellipse(-14, 4, 4.2, 9, .2, 0, 7); c.fill(); c.stroke();

    c.restore();
}

function drawDepthRadar(p) {
    const rx = W - 24, ry = 50, rh = 88, rw = 8;
    ctx.save();
    ctx.fillStyle = 'rgba(10,20,40,.62)';
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(rx - 4, ry - 12, rw + 14, rh + 24, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.font = 'bold 7px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('20m', rx + rw / 2, ry - 3);
    ctx.fillText('100m', rx + rw / 2, ry + rh + 9);

    // Faixa de alcance de corte do jogador
    const bandTop = ry + cl(p.z - .22, 0, 1) * rh;
    const bandBot = ry + cl(p.z + .22, 0, 1) * rh;
    ctx.fillStyle = 'rgba(255,214,10,.22)';
    ctx.fillRect(rx, bandTop, rw, Math.max(4, bandBot - bandTop));

    // Rivais no radar
    for (const e of g.en) {
        if (e.st !== 0) continue;
        const ey = ry + e.z * rh;
        const inRange = Math.abs(p.z - e.z) < .22;
        ctx.fillStyle = inRange ? '#ff3b3b' : '#90e0ef';
        ctx.beginPath(); ctx.arc(rx + rw / 2, ey, inRange ? 3.3 : 2.4, 0, 7); ctx.fill();
    }

    // Marcador do jogador
    const py = ry + p.z * rh;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.roundRect(rx - 2, py - 2.5, rw + 4, 5, 2); ctx.fill();
    ctx.restore();
}

function draw() {
    ctx.save();
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);
    ctx.translate(view.ox, view.oy);
    ctx.scale(view.scale, view.scale);
    if (g.shake > .2) ctx.translate((Math.random() - .5) * g.shake, (Math.random() - .5) * g.shake);

    const minX = -view.ox / view.scale - 4;
    const maxX = (view.w - view.ox) / view.scale + 4;
    const minY = -view.oy / view.scale - 4;
    const maxY = (view.h - view.oy) / view.scale + 4;

    drawBackground(minX, maxX, minY, maxY);

    // Nuvens
    ctx.fillStyle = SKYI === 1 ? 'rgba(255,220,185,.7)' : SKYI === 2 ? 'rgba(140,165,210,.25)' : '#ffffff';
    for (const c of g.cl) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r * .75, 0, 7);
        ctx.arc(c.x + c.r * .7, c.y + 2, c.r * .62, 0, 7);
        ctx.arc(c.x - c.r * .7, c.y + 3, c.r * .58, 0, 7);
        ctx.arc(c.x + c.r * .3, c.y - c.r * .35, c.r * .55, 0, 7);
        ctx.fill();
    }

    // Pássaros
    ctx.strokeStyle = SKIES[SKYI].bir; ctx.lineWidth = 1.2;
    for (const b of g.birds) {
        const wing = Math.sin(b.ph) * 3;
        ctx.beginPath(); ctx.moveTo(b.x - 4, b.y + wing); ctx.quadraticCurveTo(b.x - 2, b.y - 2, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 2, b.y - 2, b.x + 4, b.y + wing); ctx.stroke();
    }

    if (Math.abs(g.wind) > .35) {
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
        for (const w of windLines) {
            ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + w.l * (g.wind > 0 ? 1 : -1), w.y); ctx.stroke();
        }
    }

    const p = g.p, mod = PIPAS[PMI], lin = LINHAS[LINHAI];
    const ent = [...g.en.filter(e => e.st < 2).map(e => ({ o: e, pl: 0 })), { o: p, pl: 1 }].sort((a, b) => b.o.z - a.o.z);

    for (const { o, pl } of ent) {
        const q = pr(o); ctx.globalAlpha = 1 - o.z * .38;
        if (pl) {
            const visAng = p.ang + p.dbWhip;
            const bx = q.X + Math.sin(visAng) * 6 * q.s, by = q.Y - Math.cos(visAng) * 6 * q.s;
            if (g.over !== 1) {
                const activePull = pull || mouse.downR || wheelPull > 0;
                const lCol = p.cz > 0 ? '#ff7a1a' : p.db > 0 ? '#ffe066' : activePull ? '#72efdd' : lin.color;
                const lGlow = p.cz > 0 ? 'rgba(255,122,26,.65)' : p.db > 0 ? 'rgba(255,224,102,.55)' : lin.glow;
                line(PA, PY, bx, by, lCol, (p.cz > 0 || p.db > 0 || p.sp > 6.5 ? 2.15 : 1.4) * (.6 + .4 * q.s), p.tension, p.db, lGlow);
            } else {
                line(bx, by, bx + Math.sin(g.t / 10) * 10, by + 65 * q.s, 'rgba(255,255,255,.6)', 1, .2);
            }
            if (p.db > 0) {
                const alpha = (p.db / 24) * .65;
                ctx.save();
                ctx.translate(q.X, q.Y); ctx.rotate(visAng); ctx.scale(q.s, q.s);
                ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.arc(0, -14, 22, -Math.PI * .78, -Math.PI * .22); ctx.stroke();
                ctx.strokeStyle = `rgba(255,230,102,${alpha * .85})`; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(0, -10, 28, -Math.PI * .72, -Math.PI * .28); ctx.stroke();
                ctx.restore();
            }
            drawClassicKite(ctx, q.X, q.Y, visAng, mod, 1.22 * q.s, p.tail, g.t, false);
            if (p.cz > 0) {
                ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.arc(q.X, q.Y, 36 * q.s, 0, 7); ctx.stroke();
            }
        } else {
            const e = o;
            const ebx = q.X + Math.sin(e.ang) * 5 * q.s, eby = q.Y - Math.cos(e.ang) * 5 * q.s;
            const sameDepth = Math.abs(p.z - e.z) < .22;
            if (e.st === 1) {
                line(ebx, eby, ebx + Math.sin(g.t / 10) * 10, eby + 60 * q.s, 'rgba(255,255,255,.6)', 1, .2);
            } else {
                const eCol = e.clash > 0 ? '#ff9e00' : sameDepth ? 'rgba(255,140,140,.92)' : 'rgba(255,255,255,.85)';
                line(e.ax, SY + 32, ebx, eby, eCol, Math.max(.7, (sameDepth ? 1.25 : .95) * q.s), e.atk > 0 ? .85 : .55, 0, e.clash > 0 ? 'rgba(255,158,0,.65)' : null);
            }
            drawClassicKite(ctx, q.X, q.Y, e.ang, e.des, e.ty.s * (e.isBoss ? 1.18 : .95) * q.s, e.tail, g.t, e.isBoss);
            if (gameStarted && e.st === 0) {
                const w = 34 * q.s;
                const distM = Math.round(20 + e.z * 80);
                ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(q.X - w / 2, q.Y - 35 * q.s, w, 4);
                ctx.fillStyle = e.isBoss ? '#ffd60a' : '#7CFC00'; ctx.fillRect(q.X - w / 2, q.Y - 35 * q.s, w * Math.max(0, e.hp / e.mhp), 4);
                if (sameDepth) { ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 1.5; ctx.strokeRect(q.X - w / 2 - 1, q.Y - 36 * q.s, w + 2, 6) }
                const tagW = e.isBoss ? 44 : 30, tagH = 13, tagY = q.Y - 51 * q.s;
                ctx.fillStyle = sameDepth ? 'rgba(220,38,38,.9)' : 'rgba(10,20,40,.75)';
                ctx.beginPath(); ctx.roundRect(q.X - tagW / 2, tagY, tagW, tagH, 4); ctx.fill();
                ctx.fillStyle = sameDepth ? '#fff' : '#ffd60a';
                ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
                ctx.fillText((e.isBoss ? '👑 ' : '') + distM + 'm', q.X, tagY + 9.5);
            } else if (gameStarted && e.st === 1) {
                ctx.fillStyle = 'rgba(76,201,240,.92)';
                ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
                ctx.fillText('APARE!', q.X, q.Y - 26 * q.s);
            }
        }
    }
    ctx.globalAlpha = 1;

    if (sparks.length) {
        for (const s of sparks) {
            ctx.fillStyle = s.c || (s.w ? 'rgba(255,255,255,.8)' : '#ffe066');
            ctx.fillRect(s.x - 1.5, s.y - 1.5, s.w ? 2.2 : 3, s.w ? 2.2 : 3);
        }
    }

    if (floatTexts.length) {
        ctx.textAlign = 'center';
        for (const ft of floatTexts) {
            ctx.globalAlpha = cl(ft.life / ft.maxLife * 1.4, 0, 1);
            ctx.font = `900 ${ft.size}px system-ui`;
            ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3;
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
        }
        ctx.globalAlpha = 1;
    }

    // Mira do cursor do mouse no PC
    if (gameStarted && !g.over && !paused && mouse.active) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,214,10,.65)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 9, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 2, 0, 7); ctx.fill();
        ctx.restore();
    }

    // Lata de Linha Clássica
    drawLataDeLinha(ctx, PA, H - 24, LINHAS[LINHAI].color, pull || mouse.downR || wheelPull > 0 || p.db > 0);

    // HUD no canvas (vida da linha, energia, cerol, radar de profundidade)
    if (gameStarted) {
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(12, 42, 108, 8, 4); ctx.fill();
        ctx.fillStyle = p.hp < 30 ? '#ff4d6d' : '#ffd23f';
        if (p.hp > 0) { ctx.beginPath(); ctx.roundRect(12, 42, Math.max(4, p.hp * 1.08), 8, 4); ctx.fill() }

        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(12, 53, 108, 6, 3); ctx.fill();
        ctx.fillStyle = '#4cc9f0';
        if (p.en > 0) { ctx.beginPath(); ctx.roundRect(12, 53, Math.max(4, p.en * 1.08), 6, 3); ctx.fill() }

        if (p.cz > 0) {
            ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(12, 62, 108, 5, 3); ctx.fill();
            ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.roundRect(12, 62, (p.cz / 180) * 108, 5, 3); ctx.fill();
            ctx.fillStyle = '#ff9e00'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'left';
            ctx.fillText('🔥 CEROL ATIVO', 12, 79);
        }
        if (g.combo > 1 && g.comboTimer > 0) {
            ctx.fillStyle = '#ffd60a'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'left';
            ctx.fillText(`⚡ COMBO ${g.combo}x`, 12, p.cz > 0 ? 94 : 76);
        }
        drawDepthRadar(p);
    }

    ctx.restore();

    if (gameStarted) {
        const alive = g.en.filter(e => e.st === 0).length;
        const nextSpawn = g.infinite && g.pendingSpawns.length
            ? `Rivais: ${alive} · Nova em ${Math.ceil(Math.max(0, Math.min(...g.pendingSpawns.map(s => s.at)) - performance.now()) / 1000)}s`
            : `Rivais: ${alive}`;
        const bdDis = p.en < 14 || !!g.over || paused;
        const cbDis = p.cd > 0 || !!g.over || paused;
        const cbTxt = p.cd > 0 ? Math.ceil(p.cd / 60) + 's' : 'CEROL';
        const pDist = Math.round(20 + p.z * 80);
        const wAbs = Math.abs(g.wind);
        const wTxt = wAbs < .35 ? '💨 Calmo' : (g.wind > 0 ? '💨 → ' : '💨 ← ') + (wAbs > 1.05 ? 'Forte' : 'Médio');

        if (lastUi.sc !== g.score) { ui.sc.textContent = 'Pontos: ' + g.score; lastUi.sc = g.score }
        const levelLabel = g.infinite ? `∞ Infinito · Nv ${g.level}` : 'Fase ' + g.level;
        if (lastUi.lv !== levelLabel) { ui.lv.textContent = levelLabel; lastUi.lv = levelLabel }
        if (lastUi.en !== nextSpawn) { ui.en.textContent = nextSpawn; lastUi.en = nextSpawn }
        if (lastUi.dist !== pDist) { ui.dist.textContent = 'Dist: ' + pDist + 'm'; lastUi.dist = pDist }
        if (lastUi.wind !== wTxt) { ui.wind.textContent = wTxt; lastUi.wind = wTxt }
        if (lastUi.bd !== bdDis) { ui.bd.disabled = bdDis; lastUi.bd = bdDis }
        if (lastUi.cbDis !== cbDis) { ui.cb.disabled = cbDis; lastUi.cbDis = cbDis }
        if (lastUi.cbTxt !== cbTxt) { ui.cb.innerHTML = '<span>🔥</span>' + cbTxt + '<kbd>A</kbd>'; lastUi.cbTxt = cbTxt }
        ui.bp.classList.toggle('pressed', !!(pull || mouse.downR || wheelPull > 0));
        ui.bq.classList.toggle('pressed', !!(rel || wheelRel > 0));
    }
}

function updateHomeStats() {
    ui.statBest.textContent = saveData.bestScore;
    ui.statCuts.textContent = saveData.totalCuts;
    ui.statLv.textContent = saveData.bestLevel;
    document.getElementById('statCoins').textContent = saveData.coins;
    const collectionCoins = document.getElementById('collectionCoins');
    if (collectionCoins) collectionCoins.textContent = saveData.coins;
}

function updateSoundIcons() {
    const ico = muted ? '🔇' : '🔊';
    ui.btnSoundHud.textContent = ico;
    ui.btnSoundHome.textContent = ico;
}

function toggleSound() {
    muted = !muted;
    saveData.muted = muted;
    persistSave();
    updateSoundIcons();
    if (!muted) snd(520, .08, 'sine');
}

// PREVIEW DA PIPA NA TELA INICIAL
function renderHomePreview() {
    const hc = document.getElementById('homePreview'), hctx = hc.getContext('2d');
    hctx.clearRect(0, 0, 76, 76);
    const fakeTail = [{ x: 38, y: 56 }, { x: 36, y: 62 }, { x: 34, y: 68 }, { x: 31, y: 74 }];
    drawClassicKite(hctx, 38, 34, -.25, PIPAS[PMI], 1.05, fakeTail, 0, false);
    document.getElementById('prevKiteName').textContent = PIPAS[PMI].n;
    document.getElementById('prevLineName').textContent = LINHAS[LINHAI].n;
    document.getElementById('bsHome').textContent = 'Cenário: ' + SKIES[SKYI].name;
    updateHomeStats();
    updateSoundIcons();
}

// RENDERIZAÇÃO DA COLEÇÃO
function renderCollection() {
    const grid = document.getElementById('colGrid');
    grid.innerHTML = '';
    document.getElementById('collectionCoins').textContent = saveData.coins;
    document.getElementById('tabPipas').textContent = `🪁 Pipas (${PIPAS.length})`;
    document.getElementById('tabLinhas').textContent = `🧵 Linhas (${LINHAS.length})`;
    document.getElementById('tabPipas').classList.toggle('active', activeTab === 'pipas');
    document.getElementById('tabLinhas').classList.toggle('active', activeTab === 'linhas');

    if (activeTab === 'pipas') {
        PIPAS.forEach((item, idx) => {
            const card = document.createElement('div');
            const unlocked = kiteUnlocked(item);
            card.className = 'card' + (PMI === idx ? ' selected' : '') + (!unlocked ? ' locked' : '');
            card.innerHTML = `
    ${!unlocked ? `<div class="badge">🪙 ${item.price}</div>` : PMI === idx ? '<div class="badge">EM USO</div>' : ''}
    <canvas width="84" height="84"></canvas>
    <div class="card-name">${item.n}</div>
    <div class="card-desc">${item.desc}</div>
    <div class="stat-row"><span>Corte</span><div class="bar"><div class="bar-fill" style="width:${Math.min(100, item.pw * 75)}%"></div></div></div>
    <div class="stat-row"><span>Giro</span><div class="bar"><div class="bar-fill" style="width:${Math.min(100, item.turn * 480)}%;background:#ffd60a"></div></div></div>
   `;
            const c = card.querySelector('canvas'), cx = c.getContext('2d');
            const miniTail = [{ x: 42, y: 62 }, { x: 40, y: 68 }, { x: 37, y: 74 }, { x: 34, y: 80 }];
            drawClassicKite(cx, 42, 38, -.22, item, 1.15, miniTail, 0, false);
            card.onclick = () => {
                if (!kiteUnlocked(item)) {
                    if (saveData.coins < item.price) {
                        card.querySelector('.badge').textContent = `Faltam ${item.price - saveData.coins} moedas`;
                        snd(180, .12, 'sawtooth');
                        return;
                    }
                    saveData.coins -= item.price;
                    saveData.unlockedKites.push(item.id);
                    persistSave();
                    updateHomeStats();
                }
                PMI = idx; saveData.kiteIdx = idx; persistSave();
                if (g && g.p) { const q = pr(g.p); g.p.tail = makeTail(PIPAS[PMI].tailLen, q.X, q.Y + 20 * q.s) }
                snd(460, .07, 'sine');
                renderCollection();
                renderHomePreview();
            };
            grid.appendChild(card);
        });
    } else {
        LINHAS.forEach((item, idx) => {
            const card = document.createElement('div');
            const unlocked = lineUnlocked(item);
            card.className = 'card' + (LINHAI === idx ? ' selected' : '') + (!unlocked ? ' locked' : '');
            card.innerHTML = `
    ${!unlocked ? `<div class="badge">🪙 ${item.price}</div>` : LINHAI === idx ? '<div class="badge">EM USO</div>' : ''}
    <canvas width="84" height="84"></canvas>
    <div class="card-name">${item.n}</div>
    <div class="card-desc">${item.desc}</div>
    <div class="stat-row"><span>Corte</span><div class="bar"><div class="bar-fill" style="width:${Math.min(100, item.cut * 62)}%;background:#ff4d6d"></div></div></div>
    <div class="stat-row"><span>Força</span><div class="bar"><div class="bar-fill" style="width:${Math.min(100, item.res * 64)}%;background:#2ec4b6"></div></div></div>
   `;
            const c = card.querySelector('canvas'), cx = c.getContext('2d');
            if (item.glow) { cx.shadowColor = item.glow; cx.shadowBlur = 6 }
            cx.strokeStyle = item.color; cx.lineWidth = 2.8;
            cx.beginPath(); cx.moveTo(42, 32); cx.quadraticCurveTo(56, 14, 72, 18); cx.stroke();
            cx.shadowBlur = 0;
            cx.fillStyle = '#cbd5e1'; cx.fillRect(28, 34, 28, 36);
            cx.fillStyle = '#d62828'; cx.fillRect(28, 42, 28, 18);
            cx.fillStyle = '#fcbf49'; cx.fillRect(28, 45, 28, 4);
            cx.fillStyle = item.color; cx.fillRect(26.5, 49, 31, 10);
            cx.fillStyle = '#f8fafc'; cx.fillRect(26.5, 31, 31, 4); cx.fillRect(26.5, 69, 31, 4);
            card.onclick = () => {
                if (!lineUnlocked(item)) {
                    if (saveData.coins < item.price) {
                        card.querySelector('.badge').textContent = `Faltam ${item.price - saveData.coins} moedas`;
                        snd(180, .12, 'sawtooth');
                        return;
                    }
                    saveData.coins -= item.price;
                    saveData.unlockedLines.push(item.id);
                    persistSave();
                    updateHomeStats();
                }
                LINHAI = idx; saveData.lineIdx = idx; persistSave();
                snd(520, .07, 'sine');
                renderCollection();
                renderHomePreview();
            };
            grid.appendChild(card);
        });
    }
}

function goHome() {
    gameStarted = false; paused = false; modalShown = false;
    pull = 0; rel = 0; wheelPull = 0; wheelRel = 0; mouse.downR = false; joy.active = false; joy.dx = 0; joy.dy = 0;
    ui.joyKnob.style.transform = 'translate(0px,0px)';
    ui.hud.classList.add('hidden');
    ui.modal.classList.add('hidden');
    ui.home.classList.remove('hidden');
    renderHomePreview();
}

function togglePause() {
    if (!gameStarted || g.over) return;
    paused = !paused;
    if (paused) {
        if (g.infinite) g.pauseAt = performance.now();
        pull = 0; rel = 0; mouse.downR = false;
        openModal('pause');
    } else {
        if (g.infinite && g.pauseAt !== null) {
            const pausedFor = performance.now() - g.pauseAt;
            g.pendingSpawns.forEach(spawn => { spawn.at += pausedFor });
            g.pauseAt = null;
        }
        ui.modal.classList.add('hidden');
        modalShown = false;
    }
}

// NAVEGAÇÃO E MODAIS
function startGame(infinite = false) {
    gameStarted = true;
    ui.home.classList.add('hidden');
    ui.col.classList.add('hidden');
    ui.hud.classList.remove('hidden');
    init(1, 0, infinite);
    snd(620, .1, 'triangle');
}
document.getElementById('btnStart').onclick = () => startGame(false);
document.getElementById('btnInfinite').onclick = () => startGame(true);
document.getElementById('btnPause').onclick = togglePause;
ui.btnSoundHud.onclick = toggleSound;
ui.btnSoundHome.onclick = toggleSound;
ui.btnModalHome.onclick = goHome;
ui.btnModalPrimary.onclick = () => {
    if (paused) { togglePause(); return }
    if (g.over === 2) init(g.level + 1, g.score);
    else if (g.over === 1) init(1, 0, g.infinite);
};
ui.btnModalSecondary.onclick = () => {
    if (paused) init(g.level, g.stageStartScore, g.infinite);
    else if (g.over === 2) init(g.level, g.stageStartScore);
};
document.getElementById('btnOpenCol').onclick = () => {
    ui.home.classList.add('hidden');
    ui.col.classList.remove('hidden');
    renderCollection();
};
document.getElementById('btnCloseCol').onclick = () => {
    ui.col.classList.add('hidden');
    ui.home.classList.remove('hidden');
    renderHomePreview();
};
document.getElementById('tabPipas').onclick = () => { activeTab = 'pipas'; renderCollection() };
document.getElementById('tabLinhas').onclick = () => { activeTab = 'linhas'; renderCollection() };
document.getElementById('bsHome').onclick = () => {
    SKYI = (SKYI + 1) % SKIES.length;
    saveData.skyIdx = SKYI; persistSave();
    document.getElementById('bsHome').textContent = 'Cenário: ' + SKIES[SKYI].name;
    snd(480, .07, 'sine');
};

// CONTROLE DO MOUSE
function updateMousePos(e) {
    const r = cv.getBoundingClientRect();
    mouse.x = cl((e.clientX - r.left - view.ox) / view.scale, 0, W);
    mouse.y = cl((e.clientY - r.top - view.oy) / view.scale, 0, SY + 10);
    mouse.active = true;
    ui.joyZone.classList.add('dimmed');
}
cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') updateMousePos(e);
});
cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && gameStarted && !paused && !g.over) {
        e.preventDefault();
        updateMousePos(e);
        if (e.button === 0) dibicar();
        else if (e.button === 2) mouse.downR = true;
    }
});
addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' && e.button === 2) mouse.downR = false;
});
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => {
    if (!gameStarted || paused || g.over) return;
    e.preventDefault();
    if (e.deltaY > 0) { wheelPull = 12; wheelRel = 0 }
    else if (e.deltaY < 0) { wheelRel = 12; wheelPull = 0 }
}, { passive: false });

// JOYSTICK ANALÓGICO NA TELA
function updateJoy(clientX, clientY) {
    const r = ui.joyZone.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const maxR = r.width * .38;
    let dx = clientX - cx, dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR }
    ui.joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
    joy.dx = dx / maxR;
    joy.dy = dy / maxR;
}
ui.joyZone.addEventListener('pointerdown', e => {
    e.preventDefault();
    mouse.active = false;
    ui.joyZone.classList.remove('dimmed');
    joy.active = true; joy.id = e.pointerId;
    ui.joyZone.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
});
ui.joyZone.addEventListener('pointermove', e => {
    if (joy.active && e.pointerId === joy.id) updateJoy(e.clientX, e.clientY);
});
['pointerup', 'pointercancel'].forEach(ev => ui.joyZone.addEventListener(ev, e => {
    if (e.pointerId === joy.id) {
        joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
        ui.joyKnob.style.transform = 'translate(0px,0px)';
    }
}));

// BOTÕES DE AÇÃO NA TELA
const hold = (id, f) => {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); f(1) });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => f(0)));
};
hold('bp', v => pull = v);
hold('bq', v => rel = v);
ui.bd.addEventListener('pointerdown', e => { e.preventDefault(); dibicar() });
ui.cb.addEventListener('pointerdown', e => { e.preventDefault(); cerol() });

// COMANDOS DE TECLADO
const map = { arrowleft: 'l', arrowright: 'r', arrowup: 'u', arrowdown: 'd' };
addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'p') {
        if (gameStarted && !g.over) { e.preventDefault(); togglePause() }
        return;
    }
    if (k === 'enter' && modalShown) { e.preventDefault(); ui.btnModalPrimary.click(); return }
    if (map[k]) { keys[map[k]] = true; e.preventDefault() }
    else if (k === 'w') { e.preventDefault(); pull = 1 }
    else if (k === 's') { e.preventDefault(); rel = 1 }
    else if (k === 'd') { e.preventDefault(); if (!e.repeat) dibicar() }
    else if (k === 'a') { e.preventDefault(); if (!e.repeat) cerol() }
    else if (k === ' ') {
        e.preventDefault();
        if (modalShown) ui.btnModalPrimary.click();
        else cerol();
    }
});
addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (map[k]) keys[map[k]] = false;
    if (k === 'w') pull = 0;
    if (k === 's') rel = 0;
});

renderHomePreview();
init(1, 0);
let lastTime = performance.now(), acc = 0;
function loop(now) {
    acc += Math.min(now - lastTime, 100);
    lastTime = now;
    while (acc >= 16.666) { step(); acc -= 16.666 }
    draw();
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
