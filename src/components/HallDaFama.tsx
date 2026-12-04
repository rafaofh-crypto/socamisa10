import SeasonFinance2026 from './SeasonFinance2026';
import {awardLabel2026} from '../services/finance2026';
import React, {useMemo,useState,useCallback} from 'react';
import {Trophy,Search} from 'lucide-react';
import TeamShield from './TeamShield';
import type {CartolaTeam} from '../services/cartollaApi';
import {buildSeason2026,formatPoints,achievementCounts} from '../services/season2026';
import {ClubSeasonProfile} from './ClubSeasonProfile';

const tabs=[['campeoes','Campeões'],['mensais','Mensais'],['rodadas','Rodadas'],['clubes','Meu clube'],['premios','Premiações']] as const;
type HallTab=typeof tabs[number][0];
const searchable=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function HallDaFama({teams,currentRound}:{teams:CartolaTeam[];currentRound:number}){
 const season=useMemo(()=>buildSeason2026(teams,currentRound),[teams,currentRound]);
 const [clubId,setClubId]=useState<string|null>(null),[tab,setTab]=useState<HallTab>('campeoes'),[query,setQuery]=useState('');
 const close=useCallback(()=>setClubId(null),[]);
 const general=season.competitions.find(c=>c.id==='geral');
 const rankById=new Map<string,number>(general?.standings.map(r=>[r.club.id,r.rank] as const)??[]);
 const clubs=[...season.participants].sort((a,b)=>(rankById.get(a.id)??51)-(rankById.get(b.id)??51));
 const visibleClubs=new Set(clubs.filter(t=>searchable(t.name+' '+t.owner+' '+t.id).includes(searchable(query.trim()))).map(t=>t.id));
 const panel=(id:HallTab)=>({id:'hall-panel-'+id,role:'tabpanel' as const,'aria-labelledby':'hall-tab-'+id,hidden:tab!==id,className:tab===id?'space-y-5':'hidden'});
 const competitionCards=(ids:string[])=> <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">{ids.map(id=>season.competitions.find(c=>c.id===id)).filter(c=>!!c).map(comp=>{
  const ready=comp.status==='encerrada'||comp.status==='homologada';
  return <section key={comp.id} data-competition-id={comp.id} className="bg-[#121212]/90 border border-[#D4AF37]/25 rounded-2xl p-5 space-y-4 self-start">
   <header><p className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 mb-1">{comp.status==='homologada'?'Resultado homologado':ready?'Resultado apurado':'Dados em conferência'}</p><h3 className="font-display font-bold text-xl text-white">{comp.label}</h3><p className="text-xs text-slate-500 mt-1">{comp.id==='mensal-fevereiro'?'Histórico esportivo · sem premiação financeira':comp.kind==='copa'?'Pódio final · temporada 2026':`R${comp.rounds[0]}${comp.rounds.length>1?' a R'+comp.rounds.at(-1):''}`}</p></header>
   {ready?<ol className="space-y-2">{comp.standings.slice(0,comp.recognizedPlaces).map(row=><li key={row.club.id} data-achievement-id={`${comp.id}:${row.rank}:${row.club.id}`} className={`rounded-xl p-3 border ${row.rank===1?'border-[#D4AF37]/40 bg-amber-500/5':'border-white/10 bg-white/5'}`}>
    <button onClick={()=>setClubId(row.club.id)} className="w-full flex items-center gap-3 text-left"><span className="text-[#D4AF37] font-mono text-xs shrink-0">{row.rank}º</span><TeamShield shieldUrl={row.club.shieldUrl} fallbackText={row.club.name} className="w-9 h-9 shrink-0"/><span className="text-sm text-white font-bold flex-1 min-w-0">{row.club.name}</span><span className="text-sm font-mono text-slate-200 shrink-0">{formatPoints(row.points)}</span></button>
    <p className="text-[11px] text-slate-400 mt-2">{awardLabel2026(comp.id,row.rank)}</p>
   </li>)}</ol>:<p role="status" className="text-xs text-amber-300">Aguardando dados completos e verificados.</p>}
  </section>;
 })}</div>;
 return <div id="hall-of-fame-section" className="space-y-5 animate-fadeIn">
  <header className="bg-gradient-to-r from-amber-600/15 via-[#D4AF37]/10 to-transparent border border-[#D4AF37]/25 p-5 sm:p-6 rounded-2xl flex items-center gap-4">
   <Trophy className="w-9 h-9 shrink-0 text-[#D4AF37]"/><div><p className="text-xs text-emerald-400 mb-1">{season.completed?'Temporada 2026 · encerrada e homologada':'Temporada 2026'}</p><h2 className="font-display font-black text-2xl text-white">HALL DA FAMA SÓ CAMISA 10</h2><p className="text-xs text-slate-400 mt-1">Os campeões, as conquistas e a história dos nossos clubes.</p></div>
  </header>
  {season.issues.length>0&&<div role="status" className="rounded-xl border border-amber-500/30 p-4 text-sm text-amber-300">{season.issues.join(' ')} Dados ausentes não são estimados.</div>}
  <div role="tablist" aria-label="Áreas do Hall da Fama" className="grid grid-cols-3 sm:grid-cols-5 gap-2">{tabs.map(([id,label],i)=><button key={id} id={'hall-tab-'+id} role="tab" aria-selected={tab===id} aria-controls={'hall-panel-'+id} tabIndex={tab===id?0:-1} onClick={()=>setTab(id)} onKeyDown={event=>{let n=i;if(event.key==='ArrowRight')n=(i+1)%tabs.length;else if(event.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')n=0;else if(event.key==='End')n=tabs.length-1;else return;event.preventDefault();setTab(tabs[n][0]);document.getElementById('hall-tab-'+tabs[n][0])?.focus();}} className={`rounded-xl px-3 py-3 text-xs sm:text-sm font-bold transition ${tab===id?'bg-[#D4AF37] text-[#121212]':'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'}`}>{label}</button>)}</div>
  <div {...panel('campeoes')}>{competitionCards(['geral','m10','b10','turno1','turno2'])}</div>
  <div {...panel('mensais')}><p className="text-sm text-slate-400">Março a novembro: nove mensais premiados. Fevereiro é preservado como registro esportivo, sem dinheiro.</p>{competitionCards(season.competitions.filter(c=>c.kind==='mensal').map(c=>c.id))}</div>
  <div {...panel('rodadas')}>{competitionCards(['especial-r1','especial-r38'])}<section className="rounded-2xl border border-[#D4AF37]/25 bg-[#121212]/90 p-5"><h3 className="font-display font-bold text-lg text-white mb-1">Mitos das rodadas</h3><p className="text-xs text-slate-400 mb-4">R2 a R37 · os maiores pontuadores de cada rodada.</p><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">{season.competitions.filter(c=>c.kind==='mito'&&(c.status==='encerrada'||c.status==='homologada')).map(comp=>{const row=comp.standings[0];return <button key={comp.id} data-achievement-id={`${comp.id}:1:${row.club.id}`} onClick={()=>setClubId(row.club.id)} className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-left"><strong className="text-[#D4AF37]">{comp.label}</strong><span className="block text-white mt-1">{row.club.name}</span><span className="font-mono text-slate-400">{formatPoints(row.points)} · {awardLabel2026(comp.id,1)}</span></button>;})}</div></section></div>
  <div {...panel('clubes')}><section className="rounded-2xl border border-white/10 p-5 space-y-4"><div><h3 className="font-display font-bold text-xl text-white">Encontre seu clube</h3><p className="text-xs text-slate-400 mt-1">Posição final, histórico, conquistas e premiações em uma só ficha.</p></div><label className="flex items-center gap-2 bg-black/20 border border-white/15 rounded-xl px-3 py-3"><Search className="w-4 h-4 text-slate-500"/><input aria-label="Buscar clube ou participante" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nome do clube ou participante" className="bg-transparent outline-none text-sm text-white w-full min-w-0"/></label><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">{clubs.map(team=><button key={team.id} hidden={!visibleClubs.has(team.id)} onClick={()=>setClubId(team.id)} data-club-profile={team.id} className={`${visibleClubs.has(team.id)?'flex':'hidden'} items-center gap-3 text-sm text-left bg-white/5 border border-white/5 p-3 rounded-xl text-slate-300 hover:bg-white/10`}><span className="font-mono text-[#D4AF37] text-xs w-7 shrink-0">{rankById.get(team.id)??'—'}º</span><TeamShield shieldUrl={team.shieldUrl} fallbackText={team.name} className="w-8 h-8 shrink-0"/><span className="min-w-0"><strong className="block text-white">{team.name}</strong><span className="block text-[11px] text-slate-500">{team.owner} · {achievementCounts(season.achievements[team.id]).total} conquistas</span></span></button>)}</div>{visibleClubs.size===0&&<p role="status" className="text-sm text-slate-400">Nenhum clube encontrado. Tente outro nome.</p>}</section></div>
  <div {...panel('premios')}><SeasonFinance2026 season={season}/></div>
  {clubId&&<ClubSeasonProfile season={season} clubId={clubId} onClose={close}/>}
 </div>;
}
