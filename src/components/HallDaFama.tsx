import SeasonFinance2026 from './SeasonFinance2026';
import {awardLabel2026,FINANCE_2026,money2026} from '../services/finance2026';
import React, { useMemo, useState, useCallback } from 'react';
import { Trophy } from 'lucide-react';
import TeamShield from './TeamShield';
import { CartolaTeam } from '../services/cartollaApi';
import { buildSeason2026, formatPoints, achievementCounts } from '../services/season2026';
import { ClubSeasonProfile } from './ClubSeasonProfile';

export default function HallDaFama({teams,currentRound}:{teams:CartolaTeam[];currentRound:number}){
  const season=useMemo(()=>buildSeason2026(teams,currentRound),[teams,currentRound]);
  const [clubId,setClubId]=useState<string|null>(null);const close=useCallback(()=>setClubId(null),[]);
  const competitions=season.competitions.filter(c=>c.kind!=='mito');
  return <div id="hall-of-fame-section" className="space-y-8 animate-fadeIn">
    <header className="bg-gradient-to-r from-amber-600/20 via-[#D4AF37]/15 to-emerald-600/10 border border-[#D4AF37]/35 p-6 rounded-3xl text-center space-y-3">
      <Trophy className="w-9 h-9 mx-auto text-[#D4AF37]"/><h2 className="font-display font-black text-2xl text-white">HALL DA FAMA SÓ CAMISA 10</h2><p className="text-sm text-slate-300">Temporada 2026 · {season.completed?'38 rodadas · temporada encerrada e homologada':'Resultados do recorte disponível'}</p>
      <p className="text-xs text-slate-400">Conquistas, pódios e colocações reconhecidas. Resultados apurados e homologações são identificados separadamente. Toque no clube para consultar sua ficha.</p>
    </header>
    {season.issues.length>0&&<div role="status" className="rounded-xl border border-amber-500/30 p-4 text-sm text-amber-300">{season.issues.join(' ')} Nenhum dado ausente é completado para atribuir conquistas.</div>}
    <SeasonFinance2026 season={season}/>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">{competitions.map(comp=><section key={comp.id} data-competition-id={comp.id} className="bg-[#121212]/90 border border-[#D4AF37]/25 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/10 pb-3"><h3 className="font-display font-black text-lg text-white">{comp.label}</h3><p className="text-xs text-emerald-400">{comp.status==='homologada'?'Encerrada · homologada':comp.status==='encerrada'?'Encerrada · resultado apurado':comp.status==='em_andamento'?'Em andamento':comp.status==='aguardando'?'Ainda não iniciada':'Aguardando validação dos dados'}</p><p className="text-[10px] font-mono text-slate-500">{comp.kind==='copa'?'Pontuação da decisão de cada colocação':comp.rounds.map(r=>'R'+r).join(' · ')}</p></div>
      {(comp.status==='encerrada'||comp.status==='homologada')?<ol className="space-y-2">{comp.standings.slice(0,comp.recognizedPlaces).map(row=><li key={row.club.id} data-achievement-id={`${comp.id}:${row.rank}:${row.club.id}`} className={`rounded-xl p-3 border ${row.rank===1?'border-[#D4AF37]/40 bg-amber-500/5':'border-white/10 bg-white/5'}`}><button onClick={()=>setClubId(row.club.id)} className="w-full flex items-center gap-2 text-left"><span className="text-[#D4AF37] font-mono text-xs">{row.rank}º</span><TeamShield shieldUrl={row.club.shieldUrl} fallbackText={row.club.name} className="w-8 h-8 shrink-0"/><span className="text-xs text-white font-bold flex-1 min-w-0">{row.club.name}</span><span className="text-xs font-mono text-slate-300">{formatPoints(row.points)}</span></button><p className="text-[10px] text-slate-400 mt-2">{awardLabel2026(comp.id,row.rank)}</p></li>)}</ol>:<p className="text-xs text-slate-400">O quadro de conquistas será disponibilizado com os dados completos e verificados desta competição.</p>}
      {comp.id==='geral'&&<p className="text-[10px] text-slate-400">Prêmio do campeão confirmado pela Direção: {money2026(FINANCE_2026.geral[0])}.</p>}
    </section>)}</div>
    <section className="rounded-2xl border border-[#D4AF37]/25 bg-[#121212]/90 p-5"><h3 className="font-display font-bold text-white mb-4">Mitos das rodadas regulares · R2–R37</h3><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">{season.competitions.filter(c=>c.kind==='mito'&&(c.status==='encerrada'||c.status==='homologada')).map(comp=>{const row=comp.standings[0];return <button key={comp.id} data-achievement-id={`${comp.id}:1:${row.club.id}`} onClick={()=>setClubId(row.club.id)} className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-left"><strong className="text-[#D4AF37]">{comp.label}</strong><span className="block text-white mt-1">{row.club.name}</span><span className="font-mono text-slate-400">{formatPoints(row.points)} · {awardLabel2026(comp.id,1)}</span></button>;})}</div><p className="text-xs text-slate-500 mt-3">R1 e R38 possuem quadros próprios de Rodada Especial, sem título mensal ou prêmio regular adicional inferido.</p></section>
    <section className="rounded-2xl border border-white/10 p-5"><h3 className="font-display font-bold text-white mb-4">Fichas dos 50 clubes</h3><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">{season.participants.map(team=><button key={team.id} onClick={()=>setClubId(team.id)} data-club-profile={team.id} className="text-xs text-left bg-white/5 p-3 rounded-xl text-slate-300 hover:text-white">{team.name}<span className="block text-[10px] text-slate-500 mt-1">{achievementCounts(season.achievements[team.id]).total} registros · {achievementCounts(season.achievements[team.id]).titles} títulos</span></button>)}</div></section>
    {clubId&&<ClubSeasonProfile season={season} clubId={clubId} onClose={close}/>}
  </div>;
}
