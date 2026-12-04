import {awardLabel2026} from '../services/finance2026';
import React, {useMemo} from 'react';
import {CartolaTeam} from '../services/cartollaApi';
import {buildSeason2026,formatPoints} from '../services/season2026';
import TeamShield from './TeamShield';

export const SpecialRoundResults:React.FC<{teams:CartolaTeam[];round:number}>=({teams,round})=>{
  const result=useMemo(()=>buildSeason2026(teams,round).competitions.find(t=>t.id==='especial-r'+round),[teams,round]);
  if(!result)return null;
  return <section aria-label={`Rodada Especial R${round}`} className="rounded-3xl border border-[#D4AF37]/35 bg-[#121212]/80 p-5 sm:p-7 space-y-4">
    <h3 className="font-display font-black text-xl text-[#D4AF37]">Rodada Especial R{round} · Dez primeiros</h3>
    <p className="text-xs text-slate-400">Competição especial de uma rodada, sem título mensal. Colocações homologadas pela Direção; não representam comprovação de pagamento.</p>
    {(result.status==='encerrada'||result.status==='homologada')?<ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">{result.standings.slice(0,10).map(t=><li key={t.club.id} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3"><span className="font-mono text-[#D4AF37] text-sm">{t.rank}º</span><TeamShield shieldUrl={t.club.shieldUrl} fallbackText={t.club.name} className="w-8 h-8 shrink-0"/><span className="text-xs text-white font-bold flex-1 min-w-0">{t.club.name}</span><strong className="font-mono text-sm text-white">{formatPoints(t.points)}<span className="block text-xs text-[#D4AF37]">{awardLabel2026(result.id,t.rank)}</span></strong></li>)}</ol>:<p className="text-sm text-amber-300">Aguardando pontuações completas e verificadas para as colocações desta rodada.</p>}
  </section>;
};
