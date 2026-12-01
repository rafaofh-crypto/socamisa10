import { R37_CURATED_EDITION, R37_EDITORIAL_SOURCE } from './r37CuratedEdition';
import { R36_CURATED_EDITION, R36_EDITORIAL_SOURCE } from './r36CuratedEdition';
import { R35_CURATED_EDITION, R35_EDITORIAL_SOURCE } from './r35CuratedEdition';
import { R34_CURATED_EDITION, R34_EDITORIAL_SOURCE } from './r34CuratedEdition';
import { R33_CURATED_EDITION, R33_EDITORIAL_SOURCE } from './r33CuratedEdition';
import { R32_CURATED_EDITION, R32_EDITORIAL_SOURCE } from './r32CuratedEdition';
import { R31_CURATED_EDITION, R31_EDITORIAL_SOURCE } from './r31CuratedEdition';
import type { CartolaTeam } from '../cartolaService';
import type { GazetaEdition } from './types';
import { CONFIRMED_SEASON_TEAMS, CONFIRMED_SOURCE } from './confirmedSeason2026';
import { buildConfirmedEdition } from './confirmedGazetaBuilder';

export interface ConfirmedRoundScore {
  season: number; round: number; clubId: string; clubName: string;
  score: number; sourceId: string;
}

// Editorial only: this confirmation does not change sporting data.
const APPROVED_SOURCES = Object.freeze({
  [R37_EDITORIAL_SOURCE.id]: Object.freeze({authority:'Planilha oficial R37, B10 e novembro homologados pela Direção',reference:R37_EDITORIAL_SOURCE.url+' · '+R37_EDITORIAL_SOURCE.modified}),
  [R36_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R36 conferida para a edição autorizada', reference: R36_EDITORIAL_SOURCE.url + ' · ' + R36_EDITORIAL_SOURCE.modified}),
  [R35_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R35 conferida para a edição autorizada', reference: R35_EDITORIAL_SOURCE.url + ' · ' + R35_EDITORIAL_SOURCE.modified}),
  [R34_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R34 conferida e quartas homologadas pela Direção', reference: R34_EDITORIAL_SOURCE.url + ' · ' + R34_EDITORIAL_SOURCE.modified}),
  [R33_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R33 conferida para a prévia editorial', reference: R33_EDITORIAL_SOURCE.url + ' · ' + R33_EDITORIAL_SOURCE.modified}),
  [R32_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R32 conferida para a prévia editorial', reference: R32_EDITORIAL_SOURCE.url + ' · ' + R32_EDITORIAL_SOURCE.modified}),
  [R31_EDITORIAL_SOURCE.id]: Object.freeze({authority: 'Planilha oficial R31 conferida para a prévia editorial', reference: R31_EDITORIAL_SOURCE.url + ' · ' + R31_EDITORIAL_SOURCE.modified}),
  [CONFIRMED_SOURCE.id]: Object.freeze({authority:'Planilha oficial corrigida pelo diretor',reference:CONFIRMED_SOURCE.url+' · '+CONFIRMED_SOURCE.modified}),
  'diretor-buske-r30-2026-10-14': Object.freeze({
    authority: 'Responsável pelo Só Camisa 10',
    reference: 'Mensagem do diretor: "ele fez na rodada 30 - 80.58 pontos"',
  }),
});
export const CONFIRMED_ROUND_SCORES: readonly Readonly<ConfirmedRoundScore>[] = Object.freeze([
  ...R37_EDITORIAL_SOURCE.records.map(t=>Object.freeze({season:2026,round:37,clubId:t.id,clubName:t.name,score:t.score,sourceId:R37_EDITORIAL_SOURCE.id})),
  ...R36_EDITORIAL_SOURCE.records.map(t => Object.freeze({season:2026,round:36,clubId:t.id,clubName:t.name,score:t.score,sourceId:R36_EDITORIAL_SOURCE.id})),
  ...R35_EDITORIAL_SOURCE.records.map(t => Object.freeze({season:2026,round:35,clubId:t.id,clubName:t.name,score:t.score,sourceId:R35_EDITORIAL_SOURCE.id})),
  ...R34_EDITORIAL_SOURCE.records.map(t => Object.freeze({season:2026,round:34,clubId:t.id,clubName:t.name,score:t.score,sourceId:R34_EDITORIAL_SOURCE.id})),
  ...R33_EDITORIAL_SOURCE.records.map(t => Object.freeze({season:2026,round:33,clubId:t.id,clubName:t.name,score:t.score,sourceId:R33_EDITORIAL_SOURCE.id})),
  ...R32_EDITORIAL_SOURCE.records.map(t => Object.freeze({season: 2026, round: 32, clubId: t.id, clubName: t.name, score: t.score, sourceId: R32_EDITORIAL_SOURCE.id})),
  ...R31_EDITORIAL_SOURCE.records.map(t => Object.freeze({season: 2026, round: 31, clubId: t.id, clubName: t.name, score: t.score, sourceId: R31_EDITORIAL_SOURCE.id})),
  Object.freeze({ season: 2026, round: 30, clubId: 'capita-buske', clubName: 'Capitã Buske',
    score: 80.58, sourceId: 'diretor-buske-r30-2026-10-14' }),
  ...CONFIRMED_SEASON_TEAMS.flatMap(team => [28,29,30].map(round => Object.freeze({season:2026,round,clubId:team.id,clubName:team.name,score:team.scores[round],sourceId:CONFIRMED_SOURCE.id}))),
]);

/** An absent score never becomes zero; a real numeric zero remains a score. */
export function isRecordedScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** A verified flag does not approve a fact: identity, round, source and value must match. */
export function validateRoundScoreCandidate(candidate: ConfirmedRoundScore): boolean {
  if (!candidate || !isRecordedScore(candidate.score) ||
      !Number.isInteger(candidate.round) || candidate.round < 1 || candidate.round > 38 ||
      !Object.hasOwn(APPROVED_SOURCES, candidate.sourceId)) return false;
  return CONFIRMED_ROUND_SCORES.some(fact =>
    fact.season === candidate.season && fact.round === candidate.round &&
    fact.clubId === candidate.clubId && fact.clubName === candidate.clubName &&
    fact.score === candidate.score && fact.sourceId === candidate.sourceId);
}

const normalize = (value: string) => value.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** Read-only diagnostics. Never overwrite sports data or certify other clubs. */
export function getGazetaSourceWarning(teams: CartolaTeam[], round: number): string | null {
  for (const fact of CONFIRMED_ROUND_SCORES.filter(item => item.round === round)) {
    const matches = teams.filter(team => team.id === fact.clubId ||
      normalize(team.name || '') === normalize(fact.clubName));
    if (matches.length === 0) continue;
    if (matches.length !== 1 || !isRecordedScore(matches[0].scores?.[round]) ||
        matches[0].scores[round] !== fact.score) {
      if (round === 37) return 'Há divergência ou ausência de dados na leitura da R37. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 36) return 'Há divergência ou ausência de dados na leitura da R36. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 35) return 'Há divergência ou ausência de dados na leitura da R35. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 34) return 'Há divergência ou ausência de dados na leitura da R34. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 33) return 'Há divergência ou ausência de dados na leitura da R33. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 32) return 'Há divergência ou ausência de dados na leitura da R32. A Gazeta preserva a edição conferida com a planilha oficial.';
      if (round === 31) return 'Há divergência ou ausência de dados na leitura da R31. A Gazeta preserva a edição conferida com a planilha oficial.';
      return 'Há divergência ou ausência de dados na leitura da rodada. A Gazeta utiliza a edição retificada e conferida com a planilha oficial.';
    }
  }
  return null;
}

/** Every score in the story and WhatsApp comes from the same confirmed fact. */
export function buildVerifiedGazetaEdition(round: number): GazetaEdition | null {
  if (round === 37) {
    const source=R37_EDITORIAL_SOURCE, edition=R37_CURATED_EDITION;
    if (source.season!==2026 || source.round!==37 || source.records.length!==50 ||
        new Set(source.records.map(t=>t.id)).size!==50 || edition.radarClubs.length!==50 ||
        new Set(edition.radarClubs.map(t=>t.id)).size!==50 || edition.b10Digest.length!==0 ||
        edition.b10FirstLegDigest!==undefined || edition.b10SingleLegDigest?.length!==2 ||
        edition.b10Podium?.length!==4 || source.cupApproval.status!=='HOMOLOGADO' ||
        source.cupApproval.authority!=='Direção Só Camisa 10' ||
        source.cupApproval.statement!=='Confirmo a homologação da B10 e de novembro' ||
        source.monthlyApproval.statement!==source.cupApproval.statement ||
        source.monthlyApproval.month!=='Novembro') return null;
    for (const record of source.records) {
      const previous=R36_CURATED_EDITION.radarClubs.find(t=>t.id===record.id);
      const digest=edition.radarClubs.find(t=>t.id===record.id);
      if (!previous || !digest || previous.name!==record.name ||
          !validateRoundScoreCandidate({season:2026,round:37,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore!==record.score ||
          Math.round(digest.geralPoints*100)!==Math.round(previous.geralPoints*100)+Math.round(record.score*100) ||
          Math.round(digest.monthPoints*100)!==Math.round(previous.monthPoints*100)+Math.round(record.score*100) ||
          record.previousPatrimonio!==R36_EDITORIAL_SOURCE.records.find(t=>t.id===record.id)?.patrimonio) return null;
    }
    const podium=edition.b10Podium;
    if (podium.some((t,i)=>t.rank!==i+1 || t.club.id!==source.cupApproval.podium[i])) return null;
    const semiWinners=R36_CURATED_EDITION.b10Digest.map(t=>t.winnerId);
    const finalPair=edition.b10SingleLegDigest[0], thirdPair=edition.b10SingleLegDigest[1];
    if (!semiWinners.includes(finalPair.homeClub.id) || !semiWinners.includes(finalPair.awayClub.id) ||
        semiWinners.includes(thirdPair.homeClub.id) || semiWinners.includes(thirdPair.awayClub.id)) return null;
    const participants=new Set<string>();
    for (const [index,match] of edition.b10SingleLegDigest.entries()) {
      const home=source.records.find(t=>t.id===match.homeClub.id),away=source.records.find(t=>t.id===match.awayClub.id);
      if (!home || !away || match.round!==37 || match.homeScore!==home.score || match.awayScore!==away.score ||
          match.homeScore===match.awayScore || participants.has(home.id) || participants.has(away.id) ||
          match.winnerId!==(match.homeScore>match.awayScore?home.id:away.id) ||
          match.winnerName!==(match.winnerId===home.id?home.name:away.name) ||
          Math.round(match.diff*100)!==Math.abs(Math.round(home.score*100)-Math.round(away.score*100))) return null;
      const winnerRank=index===0?1:3,loserRank=index===0?2:4;
      if (podium.find(t=>t.rank===winnerRank)?.club.id!==match.winnerId ||
          podium.find(t=>t.rank===loserRank)?.club.id!==(match.winnerId===home.id?away.id:home.id)) return null;
      participants.add(home.id);participants.add(away.id);
    }
    if (participants.size!==4 || !edition.radarClubs.filter(t=>participants.has(t.id))
        .every(t=>t.b10StatusLabel.includes('homologado')) ||
        edition.monthlyTop5[0]?.name!==edition.radarClubs.find(t=>t.id===source.monthlyApproval.championId)?.name ||
        edition.monthlyTop5[0]?.points!==386.61) return null;
    return edition;
  }
  if (round === 36) {
    const source = R36_EDITORIAL_SOURCE;
    const edition = R36_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 36 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 ||
        new Set(edition.radarClubs.map(t => t.id)).size !== 50 || edition.b10Digest.length !== 2 ||
        source.cupApproval.status !== 'HOMOLOGADO' || !source.cupApproval.statement ||
        source.cupApproval.authority !== 'Direção Só Camisa 10') return null;
    for (const record of source.records) {
      const previous = R35_CURATED_EDITION.radarClubs.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!previous || !digest || previous.name !== record.name ||
          !validateRoundScoreCandidate({season:2026,round:36,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints*100) !== Math.round(previous.geralPoints*100)+Math.round(record.score*100) ||
          Math.round(digest.monthPoints*100) !== Math.round(previous.monthPoints*100)+Math.round(record.score*100) ||
          record.previousPatrimonio !== R35_EDITORIAL_SOURCE.records.find(t => t.id === record.id)?.patrimonio) return null;
    }
    const winners = new Set<string>();
    const participants = new Set<string>();
    for (const match of edition.b10Digest) {
      const firstLeg = R35_CURATED_EDITION.b10FirstLegDigest?.find(t => t.matchNumber === match.matchNumber);
      const home = source.records.find(t => t.id === match.homeClub.id);
      const away = source.records.find(t => t.id === match.awayClub.id);
      if (!firstLeg || !home || !away || firstLeg.homeClub.id !== home.id || firstLeg.awayClub.id !== away.id ||
          match.homeLeg1 !== firstLeg.homeScore || match.awayLeg1 !== firstLeg.awayScore ||
          match.homeLeg2 !== home.score || match.awayLeg2 !== away.score || match.status !== 'ENCERRADO' ||
          Math.round(match.homeAggregate*100) !== Math.round(match.homeLeg1*100)+Math.round(match.homeLeg2*100) ||
          Math.round(match.awayAggregate*100) !== Math.round(match.awayLeg1*100)+Math.round(match.awayLeg2*100) ||
          match.homeAggregate === match.awayAggregate ||
          match.winnerId !== (match.homeAggregate > match.awayAggregate ? home.id : away.id) ||
          Math.round(match.diff*100) !== Math.abs(Math.round(match.homeAggregate*100)-Math.round(match.awayAggregate*100)) ||
          match.winnerName !== (match.winnerId === home.id ? home.name : away.name) ||
          participants.has(home.id) || participants.has(away.id)) return null;
      participants.add(home.id); participants.add(away.id); winners.add(match.winnerId);
    }
    if (participants.size !== 4 || winners.size !== 2 || !edition.radarClubs.filter(t => participants.has(t.id))
        .every(t => t.b10StatusLabel === (winners.has(t.id) ? 'Classificado à Final · R37' : 'Disputa de terceiro lugar · R37'))) return null;
    return edition;
  }
  if (round === 35) {
    const source = R35_EDITORIAL_SOURCE;
    const edition = R35_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 35 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 ||
        new Set(edition.radarClubs.map(t => t.id)).size !== 50 || edition.b10Digest.length !== 0 ||
        edition.b10FirstLegDigest?.length !== 2) return null;
    for (const record of source.records) {
      const previous = R34_CURATED_EDITION.radarClubs.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!previous || !digest || previous.name !== record.name ||
          !validateRoundScoreCandidate({season:2026,round:35,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints*100) !== Math.round(previous.geralPoints*100)+Math.round(record.score*100) ||
          Math.round(digest.monthPoints*100) !== Math.round(previous.monthPoints*100)+Math.round(record.score*100)) return null;
    }
    const participants = new Set<string>();
    for (const [index, match] of edition.b10FirstLegDigest.entries()) {
      const pair = R34_EDITORIAL_SOURCE.cupApproval.semifinals[index];
      const home = source.records.find(t => t.id === match.homeClub.id);
      const away = source.records.find(t => t.id === match.awayClub.id);
      if (!home || !away || match.round !== 35 || match.returnRound !== 36 ||
          match.homeClub.id !== pair[0] || match.awayClub.id !== pair[1] ||
          match.homeScore !== home.score || match.awayScore !== away.score ||
          participants.has(home.id) || participants.has(away.id)) return null;
      participants.add(home.id); participants.add(away.id);
    }
    if (participants.size !== 4 || !edition.radarClubs.filter(t => participants.has(t.id))
        .every(t => t.b10StatusLabel === 'Semifinais · volta pendente')) return null;
    return edition;
  }
  if (round === 34) {
    const source = R34_EDITORIAL_SOURCE;
    const edition = R34_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 34 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 ||
        new Set(edition.radarClubs.map(t => t.id)).size !== 50 || edition.b10Digest.length !== 4 ||
        source.cupApproval.authority !== 'Direção Só Camisa 10' ||
        source.cupApproval.statement !== 'Confirmo a homologação dos quatro resultados e das semifinais') return null;
    for (const record of source.records) {
      const previous = R33_CURATED_EDITION.radarClubs.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!previous || !digest || previous.name !== record.name ||
          !validateRoundScoreCandidate({season:2026,round:34,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints*100) !== Math.round(previous.geralPoints*100)+Math.round(record.score*100) ||
          digest.monthPoints !== record.score) return null;
    }
    const winners = new Set<string>();
    const participants = new Set<string>();
    for (const match of edition.b10Digest) {
      const firstLeg = R33_CURATED_EDITION.b10FirstLegDigest?.find(t => t.matchNumber === match.matchNumber);
      const home = source.records.find(t => t.id === match.homeClub.id);
      const away = source.records.find(t => t.id === match.awayClub.id);
      if (!firstLeg || !home || !away || firstLeg.homeClub.id !== home.id || firstLeg.awayClub.id !== away.id ||
          match.homeLeg1 !== firstLeg.homeScore || match.awayLeg1 !== firstLeg.awayScore ||
          match.homeLeg2 !== home.score || match.awayLeg2 !== away.score || match.status !== 'ENCERRADO' ||
          Math.round(match.homeAggregate*100) !== Math.round(match.homeLeg1*100)+Math.round(match.homeLeg2*100) ||
          Math.round(match.awayAggregate*100) !== Math.round(match.awayLeg1*100)+Math.round(match.awayLeg2*100) ||
          match.homeAggregate === match.awayAggregate ||
          match.winnerId !== (match.homeAggregate > match.awayAggregate ? home.id : away.id) ||
          participants.has(home.id) || participants.has(away.id)) return null;
      participants.add(home.id); participants.add(away.id); winners.add(match.winnerId);
    }
    if (winners.size !== 4 || source.cupApproval.semifinals.flat().length !== 4 ||
        new Set(source.cupApproval.semifinals.flat()).size !== 4 ||
        !source.cupApproval.semifinals.flat().every(id => winners.has(id))) return null;
    for (const digest of edition.radarClubs) {
      if (winners.has(digest.id) && digest.b10StatusLabel !== 'Classificado às Semifinais') return null;
      if (participants.has(digest.id) && !winners.has(digest.id) && digest.b10StatusLabel !== 'Eliminado nas Quartas') return null;
    }
    return edition;
  }
  if (round === 33) {
    const source = R33_EDITORIAL_SOURCE;
    const edition = R33_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 33 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 ||
        new Set(edition.radarClubs.map(t => t.id)).size !== 50 || edition.b10Digest.length !== 0 ||
        edition.b10FirstLegDigest?.length !== 4) return null;
    for (const record of source.records) {
      const previous = R32_CURATED_EDITION.radarClubs.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!previous || !digest || previous.name !== record.name ||
          !validateRoundScoreCandidate({season:2026,round:33,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints*100) !== Math.round(previous.geralPoints*100)+Math.round(record.score*100) ||
          Math.round(digest.monthPoints*100) !== Math.round(previous.monthPoints*100)+Math.round(record.score*100)) return null;
    }
    for (const match of edition.b10FirstLegDigest) {
      const home = source.records.find(t => t.id === match.homeClub.id);
      const away = source.records.find(t => t.id === match.awayClub.id);
      if (!home || !away || match.round !== 33 || match.returnRound !== 34 || match.homeScore !== home.score || match.awayScore !== away.score) return null;
    }
    return edition;
  }
  if (round === 32) {
    const source = R32_EDITORIAL_SOURCE;
    const edition = R32_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 32 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 ||
        new Set(edition.radarClubs.map(t => t.id)).size !== 50 || edition.b10Digest.length !== 8) return null;
    for (const record of source.records) {
      const previous = R31_CURATED_EDITION.radarClubs.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!previous || !digest || previous.name !== record.name ||
          !validateRoundScoreCandidate({season:2026,round:32,clubId:record.id,clubName:record.name,score:record.score,sourceId:source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints * 100) !== Math.round(previous.geralPoints * 100) + Math.round(record.score * 100) ||
          Math.round(digest.monthPoints * 100) !== Math.round(previous.monthPoints * 100) + Math.round(record.score * 100)) return null;
    }
    for (const match of edition.b10Digest) {
      const home31 = R31_EDITORIAL_SOURCE.records.find(t => t.id === match.homeClub.id);
      const away31 = R31_EDITORIAL_SOURCE.records.find(t => t.id === match.awayClub.id);
      const home32 = source.records.find(t => t.id === match.homeClub.id);
      const away32 = source.records.find(t => t.id === match.awayClub.id);
      if (!home31 || !away31 || !home32 || !away32 || match.homeLeg1 !== home31.score || match.awayLeg1 !== away31.score ||
          match.homeLeg2 !== home32.score || match.awayLeg2 !== away32.score ||
          Math.round(match.homeAggregate*100) !== Math.round(match.homeLeg1*100)+Math.round(match.homeLeg2*100) ||
          Math.round(match.awayAggregate*100) !== Math.round(match.awayLeg1*100)+Math.round(match.awayLeg2*100) ||
          match.homeAggregate === match.awayAggregate ||
          match.winnerId !== (match.homeAggregate > match.awayAggregate ? match.homeClub.id : match.awayClub.id)) return null;
    }
    return edition;
  }
  if (round === 31) {
    const source = R31_EDITORIAL_SOURCE;
    const edition = R31_CURATED_EDITION;
    if (source.season !== 2026 || source.round !== 31 || source.records.length !== 50 ||
        new Set(source.records.map(t => t.id)).size !== 50 || edition.radarClubs.length !== 50 || new Set(edition.radarClubs.map(t => t.id)).size !== 50) return null;
    for (const record of source.records) {
      const team = CONFIRMED_SEASON_TEAMS.find(t => t.id === record.id);
      const digest = edition.radarClubs.find(t => t.id === record.id);
      if (!team || !digest || team.name !== record.name || !validateRoundScoreCandidate({season: 2026, round: 31, clubId: record.id, clubName: record.name, score: record.score, sourceId: source.id}) ||
          digest.roundScore !== record.score ||
          Math.round(digest.geralPoints * 100) !== Object.values(team.scores).reduce((n, v) => n + Math.round(v * 100), 0) + Math.round(record.score * 100)) return null;
    }
    return edition;
  }
  const facts=CONFIRMED_ROUND_SCORES.filter(fact=>fact.round===round && fact.sourceId===CONFIRMED_SOURCE.id);
  if(facts.length!==50 || !facts.every(validateRoundScoreCandidate))return null;
  return buildConfirmedEdition(round);
}
