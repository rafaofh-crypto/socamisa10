import React from 'react';
import TeamShield from './TeamShield';
import type { GazetaEdition } from '../services/gazeta/types';

/** The editorial, homologated R37 snapshot. No sports inputs or results are changed. */
export const R37CupResults: React.FC<{ edition: GazetaEdition }> = ({ edition }) => (
  <section aria-label="Resultados homologados da Copa B10 R37" className="rounded-3xl border border-[#D4AF37]/25 bg-[#121216] p-5 sm:p-6 space-y-5">
    <div className="space-y-2">
      <span className="text-[10px] font-mono font-bold text-[#D4AF37] uppercase">Jogo único · R37</span>
      <h3 className="text-xl sm:text-2xl font-black font-display text-white uppercase">Copa B10 · Competição encerrada</h3>
      <span className="inline-block text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg">HOMOLOGADOS PELA DIREÇÃO</span>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {edition.b10SingleLegDigest?.map(match => (
        <article key={match.matchNumber} className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-3">
          <h4 className="font-bold text-[#D4AF37]">{match.title}</h4>
          {[{club:match.homeClub,score:match.homeScore},{club:match.awayClub,score:match.awayScore}].map(({club,score}) => (
            <div key={club.id} className={`flex items-center gap-2 rounded-xl p-2 border ${club.id===match.winnerId?'border-emerald-500/50 bg-emerald-500/5':'border-white/5'}`}>
              <TeamShield shieldUrl={club.shieldUrl} fallbackText={club.name} className="w-8 h-8 shrink-0" />
              <span className="text-xs sm:text-sm text-slate-200 flex-1 min-w-0">{club.name}</span>
              <strong className="font-mono text-lg text-white shrink-0">{score.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong>
            </div>
          ))}
          <p className="text-xs text-slate-400">Margem: {match.diff.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} pontos.</p>
        </article>
      ))}
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Classificação final B10">
      {edition.b10Podium?.map(({rank,club}) => (
        <div key={club.id} className="rounded-xl border border-white/10 p-3 space-y-2 text-center">
          <span className="text-xs font-bold text-[#D4AF37]">{rank===1?'Campeão':rank===2?'Vice-campeão':`${rank}º lugar`}</span>
          <TeamShield shieldUrl={club.shieldUrl} fallbackText={club.name} className="w-10 h-10 mx-auto" />
          <p className="text-xs text-slate-200 font-bold">{club.name}</p>
        </div>
      ))}
    </div>
  </section>
);
