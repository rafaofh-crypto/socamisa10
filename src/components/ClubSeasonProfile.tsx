import {buildFinance2026,money2026,awardLabel2026} from '../services/finance2026';
import React, { useEffect, useMemo, useRef } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { Season2026 } from '../services/season2026';
import { getClubSeasonSummary, formatPoints, achievementCounts } from '../services/season2026';
import TeamShield from './TeamShield';

export const ClubSeasonProfile: React.FC<{season:Season2026;clubId:string;onClose:()=>void}> = ({season,clubId,onClose}) => {
  const closeRef=useRef<HTMLButtonElement>(null);
  const profile=useMemo(()=>getClubSeasonSummary(season,clubId),[season,clubId]);
  useEffect(()=>{
    const prior=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';closeRef.current?.focus();
    const key=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();onClose();}
      if(event.key==='Tab'){
        const dialog=document.getElementById('club-season-dialog');const nodes=dialog?.querySelectorAll<HTMLElement>('button,a[href],input,select,[tabindex="0"]');
        if(!nodes?.length)return;const first=nodes[0],last=nodes[nodes.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
    };
    document.addEventListener('keydown',key);return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',key);prior?.focus();};
  },[onClose]);
  if(!profile)return null;
  const {team}=profile;
  const finance=buildFinance2026(season);const clubFinance=finance.clubs.find(t=>t.club.id===team.id)!;
  const counts=achievementCounts(profile.achievements);
  return createPortal(<div className="fixed inset-0 z-[100] bg-black/80 p-3 sm:p-8 overflow-y-auto" onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section role="dialog" aria-modal="true" aria-labelledby="club-season-title" id="club-season-dialog" className="max-w-4xl mx-auto bg-[#0b1a3a] border border-[#D4AF37]/40 rounded-3xl p-5 sm:p-8 space-y-6 text-white">
      <header className="flex items-start justify-between gap-4"><div className="flex items-center gap-3"><TeamShield shieldUrl={team.shieldUrl} fallbackText={team.name} className="w-14 h-14 shrink-0"/><div><h2 id="club-season-title" className="font-display font-black text-lg sm:text-2xl">{team.name}</h2><p className="text-xs text-slate-400">{team.owner} · Temporada 2026 · Até R{profile.round}</p></div></div><button ref={closeRef} onClick={onClose} aria-label="Fechar perfil" className="p-2 rounded-lg border border-white/20"><X className="w-5 h-5"/></button></header>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[['Acumulado',formatPoints(profile.sum)],['Patrimônio',profile.patrimonio===null?'Não informado':'C$ '+formatPoints(profile.patrimonio)],['Centenárias',profile.centuries],['Média',profile.mean===null?'—':formatPoints(profile.mean)]].map(([label,value])=><div key={label} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-slate-400">{label}</p><strong className="font-mono text-lg text-[#D4AF37]">{value}</strong></div>)}</div>
      <section aria-label="Galeria de conquistas"><p className="text-xs text-slate-400 mb-3">Títulos: {counts.titles} · Pódios (2º/3º): {counts.podiums} · Outras colocações: {counts.otherPlaces} · Mitos regulares: {counts.myths} · Rodadas Especiais: {counts.specials} · Total de registros: {counts.total}.</p><h3 className="font-display font-bold text-[#D4AF37] mb-3">Galeria de conquistas e colocações reconhecidas</h3><p className="text-xs text-slate-400 mb-3">Temporada 2026 homologada pela Direção. Estatísticas não geram títulos adicionais; dinheiro e benefícios são identificados separadamente.</p>{profile.achievements.length?<ul className="grid sm:grid-cols-2 gap-2">{profile.achievements.map(a=><li key={a.id} data-achievement-id={a.id} className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm"><strong>{a.competition} · {a.rank}º</strong><p className="text-xs text-slate-400">{formatPoints(a.points)} pontos · {a.status==='homologada'?'Homologado':'Resultado apurado'}</p><p className="text-[10px] text-slate-400 mt-1">{awardLabel2026(a.competitionId,a.rank)}</p></li>)}</ul>:<p className="text-sm text-slate-400">Nenhuma colocação reconhecida encontrada no recorte verificado.</p>}</section>
      <section aria-label="Premiações do clube" className="text-sm text-slate-300 space-y-2"><h3 className="font-display font-bold text-[#D4AF37]">Premiações conquistadas</h3><p>Total conquistado: {money2026(clubFinance.total)}{!finance.complete?' · recorte incompleto':''}.</p><p className="text-xs text-slate-400">Pagamento não confirmado. Patrimônio em C$ não é prêmio em reais.</p><ul className="text-xs space-y-1">{clubFinance.records.map(r=><li key={r.id}>{r.competition} · {r.rank}º · {money2026(r.cents)}</li>)}</ul>{clubFinance.benefits.map(b=><p key={b} className="text-emerald-400">{b}</p>)}{finance.monthlyPending&&<p className="text-xs text-amber-300">Aguardando os nove recortes mensais da Direção para concluir o total.</p>}</section>
      {profile.cupParticipation&&<section className="space-y-3 text-sm text-slate-300"><h3 className="font-display font-bold text-[#D4AF37]">Participação nas copas</h3><p>M10: {profile.cupParticipation.m10.status}.</p><p>B10: {profile.cupParticipation.b10.status}. {profile.cupParticipation.b10.count} jogos, {profile.cupParticipation.b10.wins} vitórias e {profile.cupParticipation.b10.losses} derrotas no mata-mata.</p><div className="space-y-1">{profile.cupParticipation.b10.games.map((g,j)=><p key={j} className="text-xs">{g.phase} · {g.opponent}: {formatPoints(g.ownTotal)} × {formatPoints(g.opponentTotal)}</p>)}</div></section>}
      <section><h3 className="font-display font-bold text-[#D4AF37] mb-3">Classificações e colocações reconhecidas</h3><div className="overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr><th className="p-2">Competição</th><th className="p-2">Posição</th><th className="p-2">Pontos</th></tr></thead><tbody>{profile.rows.map(({competition,row})=><tr key={competition.id} className="border-t border-white/10"><td className="p-2">{competition.label}</td><td className="p-2">{row?`${row.rank}º`:'Não consta neste quadro de colocações'}</td><td className="p-2 font-mono">{row?formatPoints(row.points):'—'}</td></tr>)}</tbody></table></div></section>
      <section className="text-sm text-slate-300 space-y-2"><h3 className="font-display font-bold text-[#D4AF37]">Estatísticas descritivas</h3><p>Máxima: {profile.best===null?'—':formatPoints(profile.best)} · Mínima: {profile.worst===null?'—':formatPoints(profile.worst)} · Sequência máxima de centenárias: {profile.longestCenturyRun}.</p><p>Maior pontuador de rodada (inclui especiais): {profile.leadingRounds.length?profile.leadingRounds.map(r=>'R'+r).join(', '):'nenhuma até o recorte'}.</p><p>Melhor / pior posição observada na Geral: {profile.history.length?`${Math.min(...profile.history)}º / ${Math.max(...profile.history)}º`:'—'}.</p></section>
      <section><h3 className="font-display font-bold text-[#D4AF37] mb-3">Histórico das rodadas</h3><div className="grid grid-cols-3 sm:grid-cols-6 gap-2">{profile.values.map((v,j)=><div key={v.round} className="rounded-lg bg-white/5 p-2 text-xs"><span className="text-slate-400">R{v.round} · {profile.history[j]}º</span><strong className="block font-mono">{formatPoints(v.points)}</strong></div>)}</div></section>
    </section>
  </div>,document.body);
};
