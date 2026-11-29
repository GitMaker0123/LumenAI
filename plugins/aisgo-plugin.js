import {reportProgress,stopProgress} from '../core/progress.js';
const COLOR_MAP = {
  azul: "#38bdf8", blue: "#38bdf8", verde: "#34d399", green: "#34d399",
  roxo: "#a78bfa", purple: "#a78bfa", laranja: "#fb923c", orange: "#fb923c",
  rosa: "#f472b6", pink: "#f472b6", vermelho: "#f87171", red: "#f87171",
  amarelo: "#facc15", yellow: "#facc15", dourado: "#fbbf24", gold: "#fbbf24",
  ciano: "#22d3ee", cyan: "#22d3ee"
};

export const AISGOPlugin = {
  meta: {
    id: "aisgo-image-engine",
    name: "AISGO",
    fullName: "Sistema de IA Generativa Offline",
    version: "4.0.0",
    autoAttachTo: "Luminous",
    outputFormat: "image/png"
  },

  detectRequestedKind(prompt = "") {
    const p = String(prompt || "").toLowerCase();
    if (/diagrama|fluxo|esquema|diagram|flow|etapa|arquitetura/.test(p)) return "diagram";
    if (/card|cartão|cartao|painel|resumo|ficha|quadro/.test(p)) return "card";
    if (/badge|selo|tag|emblema|medalha/.test(p)) return "badge";
    if (/ícone|icone|icon|grade|grid|módulos|modulos/.test(p)) return "icon_grid";
    return "scene_abstract";
  },

  detectCustomColor(prompt = "") {
    const p = String(prompt || "").toLowerCase();
    for (const [key, hex] of Object.entries(COLOR_MAP)) {
      if (new RegExp(`\\b${key}\\b`, "i").test(p)) return hex;
    }
    return null;
  },

  async loadExamplesFromFile(baseUrl = "./", filePath = "aisgo-examples.json") {
    try {
      const url = new URL(filePath, new URL(baseUrl, new URL('../', import.meta.url))).href;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (_) {
      return [];
    }
  },

  analyzeRequest(prompt = "", examples = [], extraContext = {}) {
    const requestedKind = extraContext.requestedKind || this.detectRequestedKind(prompt);
    const customColor = extraContext.customColor || this.detectCustomColor(prompt);
    const words = String(prompt || "")
      .toLowerCase()
      .split(/[^\p{L}\p{N}_-]+/u)
      .filter((w) => w.length > 2);

    let bestExample = null;
    let bestScore = -1;

    for (const ex of examples || []) {
      if (!ex || typeof ex !== "object") continue;
      let score = ex.kind === requestedKind ? 4 : 0;
      const tags = Array.isArray(ex.tags) ? ex.tags.map((t) => String(t).toLowerCase()) : [];
      for (const word of words) {
        if (tags.some((t) => t.includes(word) || word.includes(t))) score += 2;
        if (String(ex.id || "").toLowerCase().includes(word)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestExample = ex;
      }
    }

    const fallbackExample = {
      id: "aisgo-builtin-fallback",
      kind: requestedKind,
      tags: [requestedKind, "luminous", "lumen", "offline"],
      palette: ["#090d16", "#38bdf8", "#818cf8", "#f8fafc"],
      layers: [
        { type: "orb", x: 0.36, y: 0.42, r: 0.18 },
        { type: "orb", x: 0.64, y: 0.52, r: 0.14 }
      ]
    };

    const example = bestExample || fallbackExample;
    const exampleKind = example.kind || "scene_abstract";
    const adaptationMode =
      exampleKind === requestedKind
        ? "direct_match"
        : `adapted_${exampleKind}_to_${requestedKind}`;

    const adaptedLayers = this.adaptLayersToKind(
      Array.isArray(example.layers) ? example.layers : [],
      requestedKind,
      adaptationMode
    );

    return {
      prompt: String(prompt || ""),
      requestedKind,
      exampleId: example.id || "example-item",
      exampleKind,
      adaptationMode,
      customColor,
      palette:
        Array.isArray(example.palette) && example.palette.length >= 2
          ? example.palette
          : ["#090d16", "#38bdf8", "#818cf8", "#f8fafc"],
      layers: adaptedLayers,
      language: extraContext.language || "pt"
    };
  },

  adaptLayersToKind(layers, requestedKind, adaptationMode) {
    const baseLayers =
      Array.isArray(layers) && layers.length > 0
        ? layers.map((l) => ({ ...l }))
        : [{ type: "orb", x: 0.5, y: 0.45, r: 0.18 }];

    if (requestedKind === "diagram") {
      const count = Math.min(Math.max(baseLayers.length, 3), 4);
      return Array.from({ length: count }, (_, idx) => ({
        type: "bar",
        x: 0.1 + idx * 0.21,
        y: 0.24 + (idx % 3) * 0.15,
        w: 0.18,
        h: 0.12
      }));
    }

    if (requestedKind === "card") {
      return [
        { type: "bar", x: 0.1, y: 0.16, w: 0.8, h: 0.62 },
        { type: "bar", x: 0.16, y: 0.24, w: 0.44, h: 0.06 },
        { type: "bar", x: 0.16, y: 0.36, w: 0.56, h: 0.04 },
        { type: "orb", x: 0.74, y: 0.58, r: 0.11 }
      ];
    }

    if (requestedKind === "badge") {
      return [
        { type: "orb", x: 0.5, y: 0.46, r: 0.25 },
        { type: "bar", x: 0.24, y: 0.42, w: 0.52, h: 0.08 }
      ];
    }

    if (requestedKind === "icon_grid") {
      const cells = [];
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const idx = row * 3 + col;
          cells.push({
            type: idx % 2 === 0 ? "orb" : "bar",
            x: 0.18 + col * 0.27,
            y: 0.28 + row * 0.26,
            r: 0.08,
            w: 0.14,
            h: 0.14
          });
        }
      }
      return cells;
    }

    if (adaptationMode !== "direct_match") {
      return baseLayers.map((l, i) => ({
        type: "orb",
        x: typeof l.x === "number" ? l.x : 0.3 + (i % 3) * 0.18,
        y: typeof l.y === "number" ? l.y : 0.44,
        r: Math.min(typeof l.r === "number" ? l.r : 0.15, 0.24)
      }));
    }

    return baseLayers;
  },

  renderToPngDataUrl(plan, canvasEl = null, options = {}) {
    const maxDim = Math.min(1024, Math.max(256, Number(options.maxCanvasSize) || 768));
    const width = Math.min(Math.max(Number(options.width) || 512, 256), maxDim);
    const height = Math.min(Math.max(Number(options.height) || 512, 256), maxDim);

    let canvas = canvasEl;
    if (!canvas) {
      if (typeof document !== "undefined") {
        canvas = document.createElement("canvas");
      } else if (typeof OffscreenCanvas !== "undefined") {
        canvas = new OffscreenCanvas(width, height);
      } else {
        throw new Error("Ambiente sem suporte a Canvas para gerar imagem PNG.");
      }
    }

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      throw new Error("Não foi possível obter o contexto 2D do Canvas.");
    }

    const palette = plan.palette || ["#090d16", "#38bdf8", "#818cf8", "#f8fafc"];
    const bg = palette[0] || "#090d16";
    const accent = plan.customColor || palette[1] || "#38bdf8";
    const secondary = palette[2] || "#818cf8";
    const textColor = palette[3] || "#f8fafc";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
    ctx.lineWidth = 1;
    const step = 64;
    for (let gx = step; gx < width; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = step; gy < height; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
    ctx.restore();

    const alpha = plan.adaptationMode === "direct_match" ? 0.9 : 0.76;
    const layers = Array.isArray(plan.layers) ? plan.layers : [];

    layers.forEach((layer, idx) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const color = idx % 2 === 0 ? accent : secondary;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      if (layer.type === "orb") {
        const radius = (layer.r || 0.14) * Math.min(width, height);
        const cx = (layer.x || 0.5) * width;
        const cy = (layer.y || 0.5) * height;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (layer.type === "bar") {
        const bx = (layer.x || 0.15) * width;
        const by = (layer.y || 0.3) * height;
        const bw = (layer.w || 0.3) * width;
        const bh = (layer.h || 0.1) * height;
        ctx.fillRect(bx, by, bw, bh);
      }
      ctx.restore();
    });

    if (plan.requestedKind === "diagram" && layers.length > 1) {
      ctx.save();
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2;
      for (let i = 0; i < layers.length - 1; i++) {
        const a = layers[i];
        const b = layers[i + 1];
        const x1 = ((a.x || 0.1) + (a.w || 0.18)) * width;
        const y1 = ((a.y || 0.25) + (a.h || 0.12) / 2) * height;
        const x2 = (b.x || 0.35) * width;
        const y2 = ((b.y || 0.4) + (b.h || 0.12) / 2) * height;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "rgba(9, 13, 22, 0.82)";
    ctx.fillRect(0, height - 42, width, 42);
    ctx.fillStyle = textColor;
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    const summary = `AISGO • ${plan.requestedKind} • ${plan.prompt}`.slice(0, 62);
    ctx.fillText(summary, 16, height - 16);
    ctx.restore();

    if (typeof canvas.toDataURL === "function") {
      return canvas.toDataURL("image/png");
    }
    throw new Error("Canvas não suporta exportação PNG direta.");
  },

  async generatePng({ prompt, examples = [], context = {}, canvasEl = null, options = {} }) {
    options.onProgress?.(0,3,'Carregando referências');
    let activeExamples = Array.isArray(examples) && examples.length > 0 ? examples : [];
    if (activeExamples.length === 0) {
      const loaded = await this.loadExamplesFromFile(options.baseUrl || "./", "aisgo-examples.json");
      if (loaded.length > 0) activeExamples = loaded;
    }

    options.onProgress?.(1,3,'Referências preparadas');
    const plan = this.analyzeRequest(prompt, activeExamples, context);
    options.onProgress?.(2,3,'Plano pronto; renderizando PNG');
    const pngDataUrl = await this.renderToPngDataUrl(plan, canvasEl, options);
    return {
      format: "image/png",
      pngDataUrl,
      plan,
      engine: this.meta.name
    };
  }
};

// AISGO 2: local compositional renderer; no neural model or external services.
const originalDetect = AISGOPlugin.detectRequestedKind;
const originalAnalyze = AISGOPlugin.analyzeRequest;
const normalize = s => String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const hash = s => { let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
AISGOPlugin.detectRequestedKind = function(prompt='') {
 const p=normalize(prompt); const old=originalDetect.call(this,prompt);
 if(old!=='scene_abstract') return old;
 if(/pixel.?art|8.bit|16.bit/.test(p)) return 'pixel_art';
 if(/planeta|espaco|galaxia|space|planet|nebulosa/.test(p)) return 'space';
 if(/gato|cachorro|cao|cat\b|dog\b|dragao|dragon|raposa|fox/.test(p)) return 'animal';
 if(/cavaleiro|knight|personagem|character|robo|robot|mago|wizard/.test(p)) return 'character';
 if(/castelo|castle|casa|house|torre|tower|cidade|city/.test(p)) return 'building';
 if(/montanha|mountain|floresta|forest|praia|beach|paisagem|landscape|lago|lake|deserto|desert/.test(p)) return 'landscape';
 return old;
};
AISGOPlugin.analyzeRequest = function(prompt='',examples=[],context={}) {
 const plan=originalAnalyze.call(this,prompt,examples,context), p=normalize(prompt);
 plan.seed=hash(context.seed ?? prompt); plan.style=/pixel.?art|8.bit|16.bit/.test(p)?'pixel':'smooth';
 plan.scene=/praia|beach|mar\b|ocean/.test(p)?'beach':/deserto|desert/.test(p)?'desert':/floresta|forest/.test(p)?'forest':/lago|lake/.test(p)?'lake':'mountain';
 plan.night=/noite|night|noturno/.test(p); plan.subject=/dragao|dragon/.test(p)?'dragon':/cachorro|cao|dog/.test(p)?'dog':/raposa|fox/.test(p)?'fox':/gato|cat\b/.test(p)?'cat':/robo|robot/.test(p)?'robot':/mago|wizard/.test(p)?'wizard':/cavaleiro|knight/.test(p)?'knight':/castelo|castle/.test(p)?'castle':/casa|house/.test(p)?'house':'generic';
 const n=p.match(/\b(\d{1,2})\s*(etapas|passos|steps|blocos)/); plan.count=n?Math.min(20,Math.max(2,+n[1])):4;
 plan.label=String(context.title??prompt).slice(0,120); return plan;
};
AISGOPlugin.renderToPngDataUrl = async function(plan,canvasEl=null,options={}) {
 const max=Math.min(1024,Math.max(256,Number(options.maxCanvasSize)||1024)); const w=Math.round(Math.min(max,Math.max(256,Number(options.width)||512))),h=Math.round(Math.min(max,Math.max(256,Number(options.height)||512)));
 const make=(a,b)=>{const c=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(a,b);c.width=a;c.height=b;return c;};
 const out=canvasEl||make(w,h);out.width=w;out.height=h;const pixel=plan.style==='pixel'||plan.requestedKind==='pixel_art';const c=pixel?make(128,128):out;const g=c.getContext('2d');if(!g)throw Error('Canvas indisponível');
 g.scale(c.width/512,c.height/512); let seed=plan.seed>>>0; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const accent=plan.customColor||plan.palette?.[1]||'#38bdf8', secondary=plan.palette?.[2]||'#818cf8';
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};const ellipse=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};
 const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 const line=(pts,col,width=3)=>{g.strokeStyle=col;g.lineWidth=width;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
 const grad=(a,b)=>{const d=g.createLinearGradient(0,0,0,512);d.addColorStop(0,a);d.addColorStop(1,b);rect(0,0,512,512,d);};
 const text=(t,x,y,size=15,col='#f8fafc')=>{g.fillStyle=col;g.font=`600 ${size}px sans-serif`;g.fillText(String(t),x,y,480);};
 const stars=()=>{for(let i=0;i<140;i++){let x=rnd()*512,y=rnd()*280;ellipse(x,y,1+rnd()*1.7,1+rnd()*1.7,'#ffffffaa');}};
 const landscape=()=>{grad(plan.night?'#080e28':'#5ea6d7',plan.night?'#394866':'#f6d6a2');if(plan.night)stars();ellipse(390,98,40,40,plan.night?'#e5edf9':'#ffe6a0');
 if(plan.scene==='beach'){rect(0,280,512,232,'#dfbc83');poly([[0,220],[512,220],[512,355],[320,320],[140,370],[0,335]],'#258ba5');for(let i=0;i<7;i++)line([[0,260+i*12],[150,250+i*13],[320,263+i*11],[512,250+i*12]],'#d5f6ee88',2);}
 else {for(let j=0;j<3;j++){const pts=[[0,370]];for(let x=0;x<=512;x+=64)pts.push([x,150+j*55+rnd()*115]);pts.push([512,512],[0,512]);poly(pts,['#7489a0','#4b6679','#294c52'][j]);}rect(0,375,512,137,plan.scene==='desert'?'#c99b60':'#29483c');if(plan.scene==='lake')ellipse(255,420,210,42,'#71b3c2');}
 if(plan.scene==='forest'||plan.scene==='mountain'){for(let i=0;i<22;i++){let x=rnd()*512,y=375+rnd()*130,z=20+rnd()*50;rect(x-3,y-z,6,z,'#473b32');poly([[x,y-z*1.8],[x-z*.45,y],[x+z*.45,y]],i%2?'#173d35':'#285b46');}}
 if(plan.scene==='desert')for(let i=0;i<6;i++)ellipse(rnd()*512,430+rnd()*80,70,12,'#e5ba78');};
 const animal=()=>{const col=plan.customColor|| (plan.subject==='fox'?'#d77b3b':plan.subject==='dragon'?'#4caa78':'#c5a082');ellipse(255,421,120,17,'#00000044');if(plan.subject==='dragon'){poly([[200,310],[65,140],[180,180],[250,300],[440,130],[395,270],[310,330]],'#477c78');poly([[280,365],[420,310],[470,260],[452,345],[315,400]],col);}else {line([[330,366],[402,341],[420,292]],col,25);}ellipse(256,348,92,65,col);ellipse(199,394,23,39,col);ellipse(307,394,23,39,col);ellipse(250,250,75,68,col);if(plan.subject==='dog'){ellipse(179,248,22,49,col);ellipse(321,248,22,49,col);}else {poly([[185,230],[190,158],[234,204]],col);poly([[265,204],[309,158],[318,230]],col);}ellipse(225,246,8,11,'#172331');ellipse(278,246,8,11,'#172331');ellipse(252,274,13,8,'#473944');line([[240,290],[252,296],[264,290]],'#473944',2);};
 const person=()=>{ellipse(256,447,85,14,'#00000044');const armor=plan.customColor||'#8396af';rect(211,340,37,94,'#243447');rect(264,340,37,94,'#243447');poly([[205,245],[306,245],[327,356],[185,356]],armor);ellipse(256,200,48,50,'#d5b397');if(plan.subject==='robot'||plan.subject==='knight'){rect(205,158,102,70,armor);rect(215,186,82,15,'#15243b');rect(232,189,12,8,accent);rect(269,189,12,8,accent);}if(plan.subject==='wizard')poly([[193,183],[260,91],[314,183]],accent);line([[204,263],[159,330]],armor,32);line([[306,263],[350,330]],armor,32);if(plan.subject==='knight')line([[350,350],[390,183]],'#d8e2e8',9);};
 const building=()=>{const col=plan.customColor||'#b1a89d';rect(132,240,248,185,col);if(plan.subject==='house'){poly([[100,245],[256,135],[412,245]],'#76483e');}else{for(const x of [105,335]){rect(x,170,74,255,col);for(let i=0;i<3;i++)rect(x+i*25,150,17,25,col);rect(x+28,210,14,48,'#3b4654');}for(let i=0;i<5;i++)rect(132+i*52,220,28,28,col);}rect(232,345,48,80,'#42414c');for(const x of [165,310])rect(x,285,30,45,'#f8d88b');};
 const k=plan.requestedKind; if(['landscape','animal','character','building','pixel_art'].includes(k)){landscape();if(plan.objects?.length>1){const originals=[plan.subject,plan.customColor];const n=plan.objects.length;plan.objects.forEach((obj,i)=>{g.save();const scale=Math.min(.74,1.65/n)*(plan.depth?(.72+.28*i/Math.max(1,n-1)):1);const x=70+(i+.5)*372/n;g.translate(x-256*scale,(plan.depth?390+50*i/Math.max(1,n-1):440)-440*scale);g.scale(scale,scale);plan.subject=obj.subject;plan.customColor=obj.color||null;if(obj.kind==='animal')animal();else if(obj.kind==='character')person();else building();g.restore();});[plan.subject,plan.customColor]=originals;}else if(k==='animal'||(k==='pixel_art'&&['cat','dog','fox','dragon'].includes(plan.subject)))animal();else if(k==='character'||(k==='pixel_art'&&['robot','knight','wizard'].includes(plan.subject)))person();else if(k==='building'||(k==='pixel_art'&&['castle','house'].includes(plan.subject)))building();}
 else if(k==='space'){grad('#080a20','#30234b');stars();ellipse(270,245,120,120,accent);g.save();g.translate(270,245);g.rotate(-.35);g.strokeStyle='#e4d9f6aa';g.lineWidth=16;g.beginPath();g.ellipse(0,0,175,45,0,0,Math.PI*2);g.stroke();g.restore();ellipse(95,105,24,24,secondary);}
 else {grad('#080e1c','#23324a');if(k==='diagram'){const n=plan.count,cols=Math.min(4,n),rows=Math.ceil(n/cols),cw=450/cols,ch=390/rows;for(let i=0;i<n;i++){const x=31+i%cols*cw,y=65+Math.floor(i/cols)*ch;if(i>0){let prev=i-1;line([[31+prev%cols*cw+cw*.8,65+Math.floor(prev/cols)*ch+ch*.33],[x,y+ch*.33]],'#c5d7ea',2);}rect(x,y,cw*.8,ch*.65,i%2?secondary:accent);text(`Etapa ${i+1}`,x+5,y+ch*.35,Math.min(15,cw*.13),'#09101f');}}else if(k==='card'){rect(36,75,440,350,'#263750');rect(36,75,440,10,accent);text(plan.label,56,130,24);for(let i=0;i<4;i++)rect(56,180+i*40,180+rnd()*150,9,'#7690aa');ellipse(400,330,44,44,accent);}else if(k==='badge'){ellipse(256,245,150,150,secondary);ellipse(256,245,125,125,'#18243b');poly([[256,145],[285,216],[365,245],[285,274],[256,345],[227,274],[147,245],[227,216]],accent);}else if(k==='icon_grid'){for(let i=0;i<6;i++){let x=95+i%3*160,y=150+Math.floor(i/3)*155;rect(x-55,y-55,110,110,'#263750');if(i%2)poly([[x,y-35],[x+35,y],[x,y+35],[x-35,y]],accent);else ellipse(x,y,32,32,secondary);}}else {for(let i=0;i<20;i++)ellipse(rnd()*512,rnd()*512,10+rnd()*65,10+rnd()*65,i%2?accent+'66':secondary+'66');}}

 if(options.layers?.lighting!==false && !pixel && ['landscape','animal','character','building','space'].includes(k)){
  g.save(); const light=g.createRadialGradient(390,98,8,390,98,450);light.addColorStop(0,plan.night?'#d6e7ff24':'#ffe0a330');light.addColorStop(1,'#00000000');rect(0,0,512,512,light);
  const shade=g.createRadialGradient(256,240,140,256,240,365);shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#02081770');rect(0,0,512,512,shade);
  for(let i=0;i<(options.layers?.texture===false?0:Math.min(1800,options.textureBudget??1800));i++){let x=rnd()*512,y=rnd()*512;rect(x,y,1+rnd()*2,1+rnd()*2,i%2?'#ffffff0c':'#00000012');}
  g.restore();
 }
 if(!pixel && ['landscape','animal','character','building','space'].includes(k)){
  if(options.layers?.atmosphere!==false && /nevoa|fog|neblina/.test(normalize(plan.prompt))){const fog=g.createLinearGradient(0,230,0,460);fog.addColorStop(0,'#ffffff00');fog.addColorStop(.5,'#d8e5ef55');fog.addColorStop(1,'#ffffff00');rect(0,230,512,230,fog);}
  if(options.layers?.post!==false && /cinematic|cinematograf/.test(normalize(plan.prompt))){rect(0,0,512,22,'#080b13');rect(0,490,512,22,'#080b13');}
 }
 if(options.caption===true){rect(0,474,512,38,'#09101fbb');text(plan.label,12,498,14);}
 if(pixel){const og=out.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(c,0,0,w,h);}
 if(typeof out.toDataURL==='function')return out.toDataURL('image/png');const blob=await out.convertToBlob({type:'image/png'});const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return 'data:image/png;base64,'+btoa(binary);
};

const analyze21=AISGOPlugin.analyzeRequest;
AISGOPlugin.analyzeRequest=function(prompt='',examples=[],context={}){const plan=analyze21.call(this,prompt,examples,context);const p=normalize(prompt);const aliases={gato:['cat','animal'],cat:['cat','animal'],cachorro:['dog','animal'],cao:['dog','animal'],dog:['dog','animal'],raposa:['fox','animal'],fox:['fox','animal'],dragao:['dragon','animal'],dragon:['dragon','animal'],cavaleiro:['knight','character'],knight:['knight','character'],mago:['wizard','character'],wizard:['wizard','character'],robo:['robot','character'],robot:['robot','character'],castelo:['castle','building'],castle:['castle','building'],casa:['house','building'],house:['house','building']};const tokens=p.match(/\p{L}+/gu)||[];plan.objects=[];for(let i=0;i<tokens.length&&plan.objects.length<5;i++){const a=aliases[tokens[i]];if(!a)continue;const color=COLOR_MAP[tokens[i+1]]||COLOR_MAP[tokens[i-1]]||null;const count={dois:2,duas:2,tres:3,two:2,three:3}[tokens[i-1]]||1;for(let j=0;j<count&&plan.objects.length<5;j++)plan.objects.push({subject:a[0],kind:a[1],color});}if(plan.objects.length>1&&!['diagram','card','badge','icon_grid','space'].includes(plan.requestedKind)&&plan.style!=='pixel')plan.requestedKind='landscape';return plan;};

export const AISGOLayers = Object.freeze(['background','environment','objects','lighting','texture','atmosphere','post','caption']);

const analyze24=AISGOPlugin.analyzeRequest;
AISGOPlugin.analyzeRequest=function(p='',e=[],c={}){const r=analyze24.call(this,p,e,c);r.depth=/profundidade|perspectiva|distante|depth/.test(normalize(p));return r;};

export const AISGOProfiles=Object.freeze({Carbon:{max:512,texture:0,objects:2},Cobalt:{max:768,texture:600,objects:4},Advance:{max:1024,texture:1800,objects:5}});
const generate25=AISGOPlugin.generatePng;
AISGOPlugin.generatePng=async function(args={}){const p=args.options?.profile||'Advance';if(!Object.hasOwn(AISGOProfiles,p))throw Error('Perfil inválido');const q=AISGOProfiles[p];const opts={...args.options,maxCanvasSize:Math.min(q.max,Number(args.options?.maxCanvasSize)||q.max),textureBudget:q.texture};return generate25.call(this,{...args,context:{...args.context,profile:p},options:opts});};
const analyze25=AISGOPlugin.analyzeRequest;AISGOPlugin.analyzeRequest=function(p='',e=[],c={}){const r=analyze25.call(this,p,e,c);r.profile=c.profile||'Advance';r.objects=r.objects.slice(0,AISGOProfiles[r.profile]?.objects||5);return r;};

// Malha 3D real (vértices XYZ), projeção perspectiva e iluminação Lambert.
export function renderMesh3D(canvas,{angle=.65,color='#818cf8',shape='cube'}={}){const g=canvas.getContext('2d');const w=canvas.width,h=canvas.height;const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];const faces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];const rot=v.map(([x,y,z])=>{const a=x*Math.cos(angle)+z*Math.sin(angle),b=-x*Math.sin(angle)+z*Math.cos(angle);return [a,y*Math.cos(.4)-b*Math.sin(.4),y*Math.sin(.4)+b*Math.cos(.4)]});const project=([x,y,z])=>[w/2+x*w*.65/(5-z),h*.48+y*w*.65/(5-z)];const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#17263e');bg.addColorStop(1,'#758aa4');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#00000044';g.beginPath();g.ellipse(w*.53,h*.78,w*.26,h*.06,0,0,Math.PI*2);g.fill();const rgb=color.match(/^#([a-f0-9]{6})$/i)?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):[129,140,248];faces.map(f=>({f,z:f.reduce((s,i)=>s+rot[i][2],0)/f.length})).sort((a,b)=>a.z-b.z).forEach(({f})=>{const [a,b,c]=f.map(i=>rot[i]);const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const light=.35+.65*Math.max(0,(-n[0]-n[1]+n[2])/Math.hypot(...n)/Math.sqrt(3));g.fillStyle=`rgb(${rgb.map(x=>Math.round(x*light)).join(',')})`;g.beginPath();f.forEach((i,j)=>{const p=project(rot[i]);j?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.fill();});}
const render30=AISGOPlugin.renderToPngDataUrl;AISGOPlugin.renderToPngDataUrl=async function(plan,canvas,options={}){if(!/\b(cubo|cube)\b.*\b3d\b|\b3d\b.*\b(cubo|cube)\b/i.test(plan.prompt))return render30.call(this,plan,canvas,options);const max=Math.min(1024,options.maxCanvasSize||1024),w=Math.max(256,Math.min(max,options.width||512)),h=Math.max(256,Math.min(max,options.height||512));const c=canvas||(typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas'));c.width=w;c.height=h;renderMesh3D(c,{color:plan.customColor||'#818cf8'});if(c.toDataURL)return c.toDataURL('image/png');const b=new Uint8Array(await (await c.convertToBlob()).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return 'data:image/png;base64,'+btoa(s);};

let busy=false;const generate31=AISGOPlugin.generatePng;AISGOPlugin.generatePng=async function(args={}){if(busy)throw Error('AISGO ocupado: aguarde a geração atual');if(args.signal?.aborted)throw Error('Cancelado');busy=true;try{const r=await generate31.call(this,args);if(args.signal?.aborted)throw Error('Cancelado');return r;}finally{busy=false;}};

export const curriculum=Object.freeze(['Carbon','Cobalt','Advance']);
export function reward(scores){const weights=[.35,.20,.15,.10,.10,.10];if(!Array.isArray(scores)||scores.length!==6||scores.some(x=>!Number.isFinite(x)||x<0||x>100))throw Error('Avaliações inválidas');return scores.reduce((a,x,i)=>a+x*weights[i],0);}
export class TrainingCenter{constructor(adapter=null){this.adapter=adapter;this.state='untrained';this.level=0;this.history=[];this.stopped=false;}status(){return {state:this.state,level:curriculum[this.level]||'complete',history:[...this.history]};}stop(){this.stopped=true;}async run({target=90,maxSteps=20}={}){if(this.state==='running')throw Error('Treinamento em andamento');if(!this.adapter||!['trainStep','evaluate','checkpoint'].every(k=>typeof this.adapter[k]==='function')){this.state='awaiting-model';reportProgress('aisgo-training',0,3,'blocked','Aguardando modelo treinável');return this.status();}if(!Number.isFinite(target)||target<70||target>100||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>10000)throw Error('Limites inválidos');this.state='running';this.stopped=false;reportProgress('aisgo-training',this.level,3,'running','Níveis aprovados pelo adaptador');try{for(let i=0;i<maxSteps&&!this.stopped&&this.level<3;i++){const level=curriculum[this.level];await this.adapter.trainStep(level);if(this.stopped)break;const scores=await this.adapter.evaluate(level);const score=reward(scores);this.history.push({level,score});if(score>=target&&scores[0]>=target){await this.adapter.checkpoint(level);this.level++;reportProgress('aisgo-training',this.level,3,'running',level+' aprovado pelo adaptador');}}this.state=this.level===3?'complete':this.stopped?'stopped':'budget-reached';reportProgress('aisgo-training',this.level,3,this.state==='complete'?'reviewed':this.stopped?'cancelled':'blocked','Níveis aprovados pelo adaptador; qualidade não certificada');return this.status();}catch(e){this.state='error';stopProgress('aisgo-training','failed',e.message);throw e;}}async command(text,options){const m=String(text).trim().match(/^\/Plugin#AISGOTraining(?:\s+(Status|Stop))?$/i);if(!m)throw Error('Comando inválido');if(m[1]?.toLowerCase()==='status')return this.status();if(m[1]?.toLowerCase()==='stop'){this.stop();return this.status();}return this.run(options);}}
export const AISGOTraining=new TrainingCenter();AISGOPlugin.training=AISGOTraining;
