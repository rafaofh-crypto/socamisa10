import {buildSeason2026,finiteScore} from '../services/season2026';
import {ClubSeasonProfile} from './ClubSeasonProfile';
import React, {useMemo,useState,useCallback} from "react";
import { calculateStandings, RankingStanding } from "../services/rankings";
import TeamShield from "./TeamShield";

interface RankingTableProps {
  standings: RankingStanding[];
  activeRounds: number[];
  selectedTurno?: "acumulado" | "turno1" | "turno2";
}

export default function RankingTable({ standings, activeRounds, selectedTurno }: RankingTableProps) {
  const round=activeRounds.length?Math.max(...activeRounds):0;
  const previousRanks=useMemo(()=>{
    const previous=activeRounds.filter(r=>r<round);
    if(!previous.length || !standings.every(t=>previous.every(r=>finiteScore(t.scores[r]))))return new Map<string,number>();
    return new Map(calculateStandings(standings,previous).map((t,j)=>[t.id,j+1]));
  },[standings,activeRounds,round]);
  const [clubId,setClubId]=useState<string|null>(null);const [search,setSearch]=useState('');
  const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const close=useCallback(()=>setClubId(null),[]);
  const profileSeason=useMemo(()=>buildSeason2026(standings,Math.max(0,...standings.flatMap(t=>Object.keys(t.scores).map(Number)))),[standings]);
  return (<>
    {clubId&&<ClubSeasonProfile season={profileSeason} clubId={clubId} onClose={close}/>}
    <section className="glass-effect rounded-2xl overflow-hidden text-white" id="main-ranking-table">
      <div className="p-5 border-b border-gold/10 bg-charcoal-dark/30 flex justify-between items-center">
        <div>
          <h3 className="font-display font-bold text-[15px] uppercase tracking-wider text-slate-100">Classificação {selectedTurno === "turno1" ? "do primeiro turno" : selectedTurno === "turno2" ? "do segundo turno" : "Geral"}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Posições calculadas com base no turno e filtros ativos.</p>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#ff6b35] uppercase px-2.5 py-1 rounded-full bg-[#ff6b35]/10 border border-[#ff6b35]/20">
          {standings.length} Times
        </span>
      </div>

      <div className="px-2 sm:px-4 py-3 border-b border-white/5"><input aria-label="Buscar na classificação" placeholder="Encontre seu clube ou participante" value={search} onChange={event=>setSearch(event.target.value)} className="w-full bg-black/20 border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-gold/50"/></div>
      {search.trim()&&!standings.some(t=>normalize(t.name+' '+t.owner).includes(normalize(search.trim())))&&<p role="status" className="p-4 text-sm text-slate-400">Nenhum clube encontrado. Tente outro nome.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-charcoal-dark/60 text-slate-400 font-mono text-[11px] uppercase tracking-wider border-b border-gold/10">
              <th className="py-3.5 px-2 sm:px-4 text-center w-12">Pos</th>
              <th className="py-3.5 px-2 sm:px-4 font-semibold">Time / Cartoleiro</th>
              <th className="hidden sm:table-cell py-3.5 px-2 sm:px-4 text-center w-28">Variação</th>
              <th className="py-3.5 px-2 sm:px-4 text-right w-32">Pontos Acumulados</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-charcoal-dark/20 text-slate-200">
            {standings.map((t, idx) => {
              const isFirst = idx === 0;
              const isTop10 = idx < 10;
              const delta=previousRanks.has(t.id)?previousRanks.get(t.id)!-(idx+1):0;
              const variation={type:delta>0?"up":delta<0?"down":"stable",value:Math.abs(delta)};
              return (
                <React.Fragment key={t.id}>
                  <tr hidden={!normalize(t.name+' '+t.owner).includes(normalize(search.trim()))} className={`hover:bg-white/5 transition ${isFirst ? "bg-[#ff6b35]/10" : ""}`}>
                    <td className="py-3 px-2 sm:px-4 text-center font-mono text-xs font-black">
                      <span className={isFirst ? "text-[#ff6b35]" : isTop10 ? "text-amber-500/80" : "text-slate-400"}>
                        {idx + 1}º
                      </span>
                    </td>
                    <td className="py-3 px-2 sm:px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center overflow-hidden">
                          <TeamShield shieldUrl={t.shieldUrl} fallbackText={t.name} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <button onClick={()=>setClubId(t.id)} className="font-semibold text-xs text-white uppercase tracking-wide text-left hover:underline" aria-label={`Consultar perfil de ${t.name}`}>{t.name}</button>
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono">{t.owner}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell py-3 px-2 sm:px-4 text-center font-mono text-xs font-bold">
                      {variation.type === "up" && (
                        <span className="text-emerald-400">↑ {variation.value}</span>
                      )}
                      {variation.type === "down" && (
                        <span className="text-rose-400">↓ {variation.value}</span>
                      )}
                      {variation.type === "stable" && (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-2 sm:px-4 text-right font-mono text-xs font-extrabold tracking-wide text-[#ff6b35]">
                      {t.calculatedPoints.toFixed(2)} pts
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section></>
  );
}
