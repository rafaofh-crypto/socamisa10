import GazetaR38Edition from '../components/GazetaR38Edition';
import {buildSeason2026} from '../services/season2026';
import React, {useMemo,useState} from 'react';
import { CartolaTeam } from '../services/cartolaService';
import GazetaEditionView from '../components/GazetaEditionView';
import ErrorBoundary from '../components/ErrorBoundary';

interface GazetaC10Props {
  teams: CartolaTeam[];
  currentRound: number;
}

export default function GazetaC10({ teams = [], currentRound = 30 }: GazetaC10Props) {
  const [currentEdition,setCurrentEdition]=useState(true);
  const safeRound = Number.isFinite(currentRound) ? currentRound : 30;

  const completed=useMemo(()=>buildSeason2026(teams,safeRound).completed,[teams,safeRound]);
  return (
    <ErrorBoundary fallbackTitle="Instabilidade temporária na Gazeta Só Camisa 10">
      <div className="flex flex-wrap gap-2 mb-5" aria-label="Escolher edição da Gazeta"><button onClick={()=>setCurrentEdition(true)} className={`rounded-xl px-4 py-3 text-xs font-bold ${currentEdition?'bg-[#D4AF37] text-black':'bg-white/5 text-slate-300 border border-white/10'}`}>Edição 38</button><button onClick={()=>setCurrentEdition(false)} className={`rounded-xl px-4 py-3 text-xs font-bold ${!currentEdition?'bg-[#D4AF37] text-black':'bg-white/5 text-slate-300 border border-white/10'}`}>Edições anteriores</button></div>
      {currentEdition?<GazetaR38Edition/>:<>
      {completed&&<div className="mb-5 rounded-xl border border-emerald-500/30 p-4 text-sm text-slate-300">R38 apurada · temporada 2026 encerrada. As edições abaixo preservam o contexto e os resultados da época de sua publicação.</div>}
      <GazetaEditionView teams={teams} currentRound={safeRound} />
      </>}
    </ErrorBoundary>
  );
}
