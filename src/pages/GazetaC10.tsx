import {buildSeason2026} from '../services/season2026';
import React, {useMemo} from 'react';
import { CartolaTeam } from '../services/cartolaService';
import GazetaEditionView from '../components/GazetaEditionView';
import ErrorBoundary from '../components/ErrorBoundary';

interface GazetaC10Props {
  teams: CartolaTeam[];
  currentRound: number;
}

export default function GazetaC10({ teams = [], currentRound = 30 }: GazetaC10Props) {
  const safeRound = Number.isFinite(currentRound) ? currentRound : 30;

  const completed=useMemo(()=>buildSeason2026(teams,safeRound).completed,[teams,safeRound]);
  return (
    <ErrorBoundary fallbackTitle="Instabilidade temporária na Gazeta Só Camisa 10">
      {completed&&<div className="mb-5 rounded-xl border border-emerald-500/30 p-4 text-sm text-slate-300">R38 apurada · temporada 2026 encerrada. As edições abaixo preservam o contexto e os resultados da época de sua publicação.</div>}
      <GazetaEditionView teams={teams} currentRound={safeRound} />
    </ErrorBoundary>
  );
}
