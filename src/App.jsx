import { useState, useEffect, useRef } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set, get } from "firebase/database";
import firebaseConfig from "./firebaseConfig.js";

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

// ── Pelaajat ────────────────────────────────────────────────────────────────
const PLAYERS = [
  { name:"Veli-Matti", initials:"VM", bg:"#185FA5", fg:"#E6F1FB" },
  { name:"Teemu",      initials:"TE", bg:"#3B6D11", fg:"#EAF3DE" },
  { name:"Lasse",      initials:"LA", bg:"#712B13", fg:"#FAECE7" },
  { name:"Jucci",      initials:"JU", bg:"#3C3489", fg:"#EEEDFE" },
  { name:"Toffe",      initials:"TO", bg:"#633806", fg:"#FAEEDA" },
];

// ── Suoritukset ──────────────────────────────────────────────────────────────
const ACH = [
  {id:"f1",cat:"Laiva – meno",   icon:"🚢", title:"Business Lounge avattu",          desc:"Ensimmäinen lasillinen Itämerellä",               pts:2},
  {id:"f2",cat:"Laiva – meno",   icon:"🌊", title:"Merimaisema nautittu",             desc:"Olut kädessä kannella tai ikkunan äärellä",       pts:3},
  {id:"f3",cat:"Laiva – meno",   icon:"🛍️", title:"Duty-free kierros tehty",          desc:"Tarjontaan tutustuttu – tieteellisessä mielessä",  pts:1},
  {id:"t1",cat:"Vanha kaupunki", icon:"🔭", title:"Patkuli-näköalapaikka",            desc:"Panoraama koko kaupungille ja satamaan",          pts:3},
  {id:"t2",cat:"Vanha kaupunki", icon:"🍺", title:"Olut mäelle mukaan",               desc:"Beer Gardenista nappiina ennen nousua",           pts:5},
  {id:"t3",cat:"Vanha kaupunki", icon:"🪨", title:"Katariina käik läpi",              desc:"Tunnelmallinen kivikuja navigoitu",               pts:2},
  {id:"t4",cat:"Vanha kaupunki", icon:"🍲", title:"III Draakon – hirvikeitto",        desc:"Ateria noin 1300-luvulla",                       pts:4},
  {id:"t5",cat:"Vanha kaupunki", icon:"📸", title:"Selfie Raekoja platsilla",         desc:"Pakollinen turistikuva otettu",                   pts:1},
  {id:"d1",cat:"Illallinen",     icon:"🔥", title:"VÕIVÕI – illallinen syöty",        desc:"Avoin keittiö, annokset isompia kuin odotti",     pts:3},
  {id:"d2",cat:"Illallinen",     icon:"🍸", title:"VÕIVÕI – cocktail yläkerrassa",    desc:"Illallisen jälkeen baariin",                      pts:4},
  {id:"b1",cat:"Baari-ilta",     icon:"💧", title:"Millimallikas tilattu",            desc:"Valli Bar – Sambuca + tequila + Tabasco",         pts:6},
  {id:"b2",cat:"Baari-ilta",     icon:"🚪", title:"Whisper Sister – päästiin sisään", desc:"Eksklusiivinen speakeasy löydetty",               pts:8},
  {id:"b3",cat:"Baari-ilta",     icon:"🗺️", title:"Sessel Speakeasy – löydetty",      desc:"Piilobaari kaupan yläkerrassa",                  pts:6},
  {id:"b4",cat:"Baari-ilta",     icon:"🍺", title:"Koht – harvinainen olut",          desc:"600+ valikoimasta jotain erikoista",              pts:5},
  {id:"b5",cat:"Baari-ilta",     icon:"🕹️", title:"DM Baar – flipperi pelattu",       desc:"Kolikko koneen syöttöön, DM taustalla",           pts:5},
  {id:"b6",cat:"Baari-ilta",     icon:"🎵", title:"Labor Baar – lattia tärisee",      desc:"Alakerrassa tanssittu",                           pts:6},
  {id:"b7",cat:"Baari-ilta",     icon:"🌙", title:"Viimeinen lähtijä",                desc:"Baari suljettiin ympäriltä",                      pts:10},
  {id:"b8",cat:"Baari-ilta",     icon:"🍻", title:"Hell Hunt – oma tumma olut",       desc:"Tallinnan vanhin pubi, 1993–",                    pts:3},
  {id:"s1",cat:"Aqua Spa",       icon:"🧖", title:"Sauna läpäisty",                   desc:"Vähintään yksi kierros – hammam lasketaan",        pts:4},
  {id:"s2",cat:"Aqua Spa",       icon:"🍹", title:"Pool bar – drinkit altaalla",      desc:"Lasillinen kädessä vedessä",                      pts:6},
  {id:"s3",cat:"Aqua Spa",       icon:"🏊", title:"Ulkoallas käyty",                  desc:"Toukokuun Tallinna ei pelota",                     pts:5},
  {id:"c1",cat:"Haasteet",       icon:"🗣️", title:"Viroa puhunut",                    desc:"Paikallinen ymmärsi – edes vähän",                pts:5},
  {id:"c2",cat:"Haasteet",       icon:"🎤", title:"Karaoke suoritettu",               desc:"Itsetunto koetuksella",                           pts:8},
  {id:"c3",cat:"Haasteet",       icon:"👥", title:"Koko sakki yhteiskuvassa",         desc:"Kaikki viisi samassa kuvassa",                    pts:5},
  {id:"c4",cat:"Haasteet",       icon:"🥃", title:"Saanut muille ostettua shotin",    desc:"Myyntitaito koetuksella",                         pts:8},
  {id:"c5",cat:"Haasteet",       icon:"🌅", title:"Herännyt ennen 9 lauantaina",      desc:"Koko reissun jälkeen. Oikeasti.",                 pts:3},
  {id:"r1",cat:"Paluu",          icon:"⚓", title:"Terminaalissa ajoissa",            desc:"Laiva ei jäänyt odottamaan",                      pts:3},
  {id:"r2",cat:"Paluu",          icon:"🏠", title:"Selvinnyt kotiin",                 desc:"Reissu paketissa, muistot ikuisina",               pts:10},
];

const CATS    = ["Laiva – meno","Vanha kaupunki","Illallinen","Baari-ilta","Aqua Spa","Haasteet","Paluu"];
const ACH_PTS = ACH.reduce((s,a) => s+a.pts, 0);
const ME_KEY  = "tallinna_me";
const rc      = (i) => i===0?"#BA7517":i===1?"#5F5E5A":i===2?"#712B13":"#888";

// ── Helpers ──────────────────────────────────────────────────────────────────
const emptyPD  = () => ({ completed:{}, beers:0 });
const getScore = (pd) => {
  const achPts = Object.keys(pd.completed||{}).reduce((s,id) => {
    const a = ACH.find(x => x.id===id); return s+(a?.pts||0);
  }, 0);
  return achPts + (pd.beers||0);
};

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [me,   setMe]   = useState(() => localStorage.getItem(ME_KEY));
  const [game, setGame] = useState({});        // { playerName: { completed:{}, beers:0 } }
  const [tab,  setTab]  = useState("ach");
  const [saving, setSaving] = useState(false);
  const [flash, setFlash]   = useState(null);
  const [bf, setBf]         = useState(false);
  const unsub = useRef(null);

  // Kuuntele Firebase-muutoksia
  useEffect(() => {
    const r = ref(db, "game");
    unsub.current = onValue(r, snap => {
      setGame(snap.val() || {});
    });
    return () => unsub.current?.();
  }, []);

  const pd    = (n) => game[n] || emptyPD();
  const comp  = (n) => pd(n).completed || {};
  const beers = (n) => pd(n).beers || 0;
  const isDone= (id) => !!comp(me||"")[id];
  const score = (n)  => getScore(pd(n));

  const sel = (n) => {
    localStorage.setItem(ME_KEY, n);
    setMe(n);
    setTab("ach");
  };

  // Kirjoita pelaajan data Firebaseen
  const save = async (fn) => {
    if (saving) return;
    setSaving(true);
    try {
      const snap = await get(ref(db, `game/${me}`));
      const cur  = snap.val() || emptyPD();
      fn(cur);
      await set(ref(db, `game/${me}`), cur);
    } catch(e) { console.error(e); }
    setSaving(false);
  };

  const tog = (id) => save(p => {
    const c = p.completed || {};
    if (c[id]) { delete c[id]; }
    else { c[id] = true; setFlash(id); setTimeout(()=>setFlash(null), 800); }
    p.completed = c;
  });

  const addB = () => {
    setBf(true); setTimeout(()=>setBf(false), 350);
    save(p => { p.beers = (p.beers||0)+1; });
  };
  const rmB  = () => save(p => { p.beers = Math.max(0,(p.beers||0)-1); });

  const lb = () => PLAYERS
    .map(p => ({...p, score:score(p.name), done:Object.keys(comp(p.name)).length, beers:beers(p.name)}))
    .sort((a,b) => b.score-a.score || b.done-a.done);

  const ms = me?score(me):0;
  const md = me?Object.keys(comp(me)).length:0;
  const mb = me?beers(me):0;
  const myP = PLAYERS.find(p=>p.name===me);

  // ── Pelaajan valinta ────────────────────────────────────────────────────────
  if (!me) return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#f5f2ec",minHeight:"100vh",paddingBottom:"2rem"}}>
      <div style={{background:"#1a2b1e",padding:"24px 16px 18px",textAlign:"center"}}>
        <div style={{fontSize:11,color:"#6a9a7a",textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:6}}>Tallinnan valloitus 2026</div>
        <div style={{fontSize:22,fontWeight:700,color:"#fff",marginBottom:4}}>Kuka pelaa?</div>
        <div style={{fontSize:13,color:"#8ab89a"}}>Valitse nimesi jatkaaksesi</div>
      </div>
      <div style={{padding:"16px 12px 0"}}>
        {lb().map((p,i) => (
          <button key={p.name} onClick={()=>sel(p.name)}
            style={{display:"flex",alignItems:"center",gap:12,padding:"13px 14px",marginBottom:8,
              background:"#fff",border:"1px solid #e8e5de",borderRadius:12,
              cursor:"pointer",width:"100%",textAlign:"left"}}>
            <div style={{width:20,textAlign:"center",fontSize:14,fontWeight:700,color:rc(i),flexShrink:0}}>{i+1}.</div>
            <div style={{width:38,height:38,borderRadius:"50%",background:p.bg,color:p.fg,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{p.initials}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:15,fontWeight:500,color:"#1a1a1a"}}>{p.name}</div>
              <div style={{fontSize:12,color:"#888",marginTop:2}}>{p.done} suoritusta · 🍺 {p.beers}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:22,fontWeight:700,color:"#1a1a1a",lineHeight:1}}>{p.score}</div>
              <div style={{fontSize:11,color:"#888"}}>p</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // ── Peli ────────────────────────────────────────────────────────────────────
  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#f5f2ec",minHeight:"100vh"}}>

      {/* Header */}
      <div style={{background:"#1a2b1e",padding:"13px 16px",display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:38,height:38,borderRadius:"50%",background:myP.bg,color:myP.fg,
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{myP.initials}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:10,color:"#6a9a7a",textTransform:"uppercase",letterSpacing:"0.08em"}}>Pelaaja</div>
          <div style={{fontSize:15,fontWeight:600,color:"#fff"}}>{me}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:10,color:"#6a9a7a",textTransform:"uppercase",letterSpacing:"0.08em"}}>Pisteet</div>
          <div style={{fontSize:24,fontWeight:700,color:"#fff",lineHeight:1}}>{ms}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",background:"#fff",borderBottom:"1px solid #e8e5de"}}>
        {[{id:"ach",label:"Suoritukset"},{id:"lb",label:"Tulokset"},{id:"sw",label:"Vaihda"}].map(t => (
          <button key={t.id} onClick={()=>t.id==="sw"?setMe(null)||localStorage.removeItem(ME_KEY):setTab(t.id)}
            style={{flex:1,padding:"11px 4px",border:"none",background:"transparent",cursor:"pointer",
              borderBottom:tab===t.id?"2.5px solid #3B6D11":"2.5px solid transparent",
              color:tab===t.id?"#3B6D11":"#888",fontSize:13,fontWeight:tab===t.id?700:400}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Suoritukset */}
      {tab==="ach" && (
        <div style={{paddingBottom:"3rem"}}>

          {/* Olutlaskuri */}
          <div style={{margin:"14px 12px 10px",background:"#1a2b1e",borderRadius:14,padding:"16px 18px"}}>
            <div style={{fontSize:10,color:"#6a9a7a",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:12}}>
              Juodut oluet · +1 p / kerta
            </div>
            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <button onClick={addB}
                style={{flex:1,padding:"16px 0",border:"none",borderRadius:10,cursor:"pointer",
                  background:bf?"#C0DD97":"#3B6D11",transition:"background 0.15s",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
                <span style={{fontSize:26}}>🍺</span>
                <span style={{fontSize:17,fontWeight:700,color:bf?"#173404":"#fff"}}>+ Olut juotu</span>
              </button>
              <div style={{textAlign:"center",minWidth:56}}>
                <div style={{fontSize:38,fontWeight:700,color:"#fff",lineHeight:1}}>{mb}</div>
                <div style={{fontSize:10,color:"#6a9a7a",marginTop:3}}>olutta</div>
              </div>
              <button onClick={rmB} disabled={mb===0}
                style={{width:44,height:44,border:"1px solid rgba(255,255,255,0.2)",borderRadius:10,
                  background:"transparent",cursor:mb===0?"default":"pointer",
                  fontSize:22,color:"#8ab89a",opacity:mb===0?0.3:1}}>−</button>
            </div>
            <div style={{marginTop:12,fontSize:12,color:"#4a8a5a"}}>
              {mb} olutta = {mb} pistettä · yhteensä {ms} p
            </div>
          </div>

          {/* Edistymispalkki */}
          <div style={{padding:"0 14px 4px",display:"flex",justifyContent:"space-between"}}>
            <div style={{fontSize:12,color:"#888"}}>{md}/{ACH.length} suoritusta</div>
            <div style={{fontSize:12,color:"#888"}}>{ms} p</div>
          </div>
          <div style={{margin:"0 12px 12px",height:6,background:"#e8e5de",borderRadius:3}}>
            <div style={{height:"100%",background:"#3B6D11",borderRadius:3,
              width:`${Math.min(100,Math.round(ms/Math.max(1,ACH_PTS)*100))}%`,transition:"width 0.4s"}}/>
          </div>

          {/* Kategoriat */}
          {CATS.map(cat => {
            const as=ACH.filter(a=>a.cat===cat), cd=as.filter(a=>isDone(a.id)).length;
            return (
              <div key={cat}>
                <div style={{padding:"10px 16px 4px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",color:"#888"}}>{cat}</div>
                  <div style={{fontSize:11,color:cd===as.length?"#3B6D11":"#aaa"}}>
                    {cd===as.length?"✓ ":""}{cd}/{as.length}
                  </div>
                </div>
                <div style={{padding:"0 10px",display:"flex",flexDirection:"column",gap:5}}>
                  {as.map(a => {
                    const d=isDone(a.id), jf=flash===a.id;
                    return (
                      <button key={a.id} onClick={()=>tog(a.id)}
                        style={{display:"flex",alignItems:"center",gap:10,padding:"12px 13px",
                          background:jf?"#C0DD97":d?"#EAF3DE":"#fff",
                          border:d?"1px solid #97C459":"1px solid #e8e5de",
                          borderRadius:11,cursor:"pointer",textAlign:"left",width:"100%",transition:"background 0.15s"}}>
                        <div style={{width:36,height:36,borderRadius:8,flexShrink:0,fontSize:20,
                          background:d?"#C0DD97":"#f5f2ec",display:"flex",alignItems:"center",justifyContent:"center"}}>
                          {d?"✓":a.icon}
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:14,fontWeight:500,lineHeight:1.3,color:d?"#173404":"#1a1a1a"}}>{a.title}</div>
                          <div style={{fontSize:12,color:d?"#3B6D11":"#888",marginTop:2,lineHeight:1.4}}>{a.desc}</div>
                        </div>
                        <div style={{fontSize:14,fontWeight:700,flexShrink:0,color:d?"#27500A":"#aaa"}}>+{a.pts}p</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tulostaulukko */}
      {tab==="lb" && (
        <div style={{padding:"14px 12px 3rem"}}>
          {lb().map((p,i) => (
            <div key={p.name}
              style={{display:"flex",alignItems:"center",gap:12,padding:"13px 14px",marginBottom:8,
                background:p.name===me?"#EAF3DE":"#fff",
                border:p.name===me?"1px solid #97C459":"1px solid #e8e5de",
                borderRadius:12}}>
              <div style={{width:20,textAlign:"center",fontSize:15,fontWeight:700,color:rc(i),flexShrink:0}}>{i+1}.</div>
              <div style={{width:38,height:38,borderRadius:"50%",background:p.bg,color:p.fg,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{p.initials}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:14,fontWeight:p.name===me?700:400,color:"#1a1a1a"}}>{p.name}</div>
                <div style={{fontSize:11,color:"#888",marginTop:2}}>{p.done}/{ACH.length} suoritusta · 🍺 {p.beers}</div>
                <div style={{marginTop:6,height:4,background:"#e8e5de",borderRadius:2}}>
                  <div style={{height:"100%",background:i===0?"#BA7517":p.bg,borderRadius:2,
                    width:`${Math.min(100,Math.round(p.score/Math.max(1,ACH_PTS)*100))}%`}}/>
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:24,fontWeight:700,color:i===0?rc(0):"#1a1a1a",lineHeight:1}}>{p.score}</div>
                <div style={{fontSize:11,color:"#888"}}>pistettä</div>
              </div>
            </div>
          ))}
          <div style={{marginTop:10,padding:"10px 14px",background:"#e8e5de",borderRadius:10,
            fontSize:12,color:"#888",textAlign:"center"}}>
            Pisteet synkronoituvat reaaliajassa 🔥
          </div>
        </div>
      )}
    </div>
  );
}
