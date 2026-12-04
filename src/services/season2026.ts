import operationalOrder from '../data/season2026OperationalOrder.json';
import cupParticipation from '../data/season2026CupParticipation.json';
import snapshot from '../data/season2026Snapshot.json';
import { CartolaTeam, MONTH_TO_ROUNDS } from './cartollaApi';
import { calculateStandings } from './rankings';
import { R37_EDITORIAL_SOURCE } from './gazeta/r37CuratedEdition';
import { OFFICIAL_CUP_REGISTRY } from './gazeta/cupOfficialRegistry';

export const OFFICIAL_2026_SLUGS: readonly string[] = Object.freeze(snapshot.participants.map(t=>t.id));
// Fixed operational order from the official sheet; never reorder the internal participant list.
export const OPERATIONAL_2026_SLUGS:readonly string[]=Object.freeze([...operationalOrder]);
export const SPECIAL_ROUNDS = [1,38] as const;
export const isSpecialRound = (round:number) => SPECIAL_ROUNDS.some(r=>r===round);
export const finiteScore = (value:unknown): value is number => typeof value==='number' && Number.isFinite(value);
export const formatPoints = (value:number) => value.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const cents = (value:number) => Math.round(value*100);
const rounds = (a:number,b:number) => Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);

export interface SeasonResultRow { club:CartolaTeam; rank:number; points:number; }
export interface SeasonCompetition {
  id:string; label:string; rounds:number[]; kind:'geral'|'turno'|'mensal'|'copa'|'especial'|'mito';
  status:'aguardando'|'em_andamento'|'encerrada'|'homologada'|'validacao';
  standings:SeasonResultRow[]; recognizedPlaces:number; source:string;
}
export interface SeasonAchievement { id:string; competitionId:string; competition:string; rank:number; points:number; kind:SeasonCompetition['kind']; status:SeasonCompetition['status']; }
export interface Season2026 {
  competitions:SeasonCompetition[]; achievements:Record<string,SeasonAchievement[]>;
  issues:string[]; completed:boolean; verifiedRounds:number; participants:CartolaTeam[];
}

/** Read-only view over the official source: never feeds or modifies competition engines. */
export function buildSeason2026(teams:CartolaTeam[], currentRound:number):Season2026 {
  const limit=Math.max(0,Math.min(38,Math.floor(currentRound)));
  const issues:string[]=[];const index=new Map(teams.map(t=>[t.id,t]));
  const validIdentity=teams.length===50 && index.size===50 && OFFICIAL_2026_SLUGS.every(id=>index.has(id));
  if(!validIdentity)issues.push('Cadastro incompleto, duplicado ou divergente dos 50 slugs oficiais.');
  const ordered=validIdentity?OFFICIAL_2026_SLUGS.map(id=>index.get(id)!):[];
  let verifiedRounds=0;
  for(let r=1;r<=limit && validIdentity;r++){
    const exact=ordered.every((t,j)=>finiteScore(t.scores?.[r]) && cents(t.scores[r])===cents(snapshot.participants[j].scores[String(r) as keyof typeof snapshot.participants[0]['scores']]));
    if(!exact){issues.push(`R${r}: pontuação ausente ou divergente da captura oficial auditada.`);break;}
    verifiedRounds=r;
  }
  const competitions:SeasonCompetition[]=[];
  const achievements:Record<string,SeasonAchievement[]>=Object.fromEntries(OFFICIAL_2026_SLUGS.map(id=>[id,[]]));
  function add(id:string,label:string,rs:number[],kind:SeasonCompetition['kind'],recognizedPlaces:number,homologated=true){
    const played=rs.filter(r=>r<=limit);const available=played.length>0 && validIdentity && played.every(r=>r<=verifiedRounds);
    const rows=available?calculateStandings(ordered,played).map((t,j)=>({club:t,rank:j+1,points:t.calculatedPoints})):[];
    let status:SeasonCompetition['status']=played.length===0?'aguardando':!available?'validacao':played.length<rs.length?'em_andamento':homologated?'homologada':'encerrada';
    // A tie affecting recognized places requires a sporting decision, never a new criterion here.
    if((status==='encerrada'||status==='homologada') && rows.some((t,j)=>j>0&&j<=recognizedPlaces&&t.points===rows[j-1].points)){
      status='validacao';issues.push(`${label}: empate nas colocações reconhecidas; requer validação da Direção.`);
    }
    competitions.push({id,label,rounds:rs,kind,status,standings:rows,recognizedPlaces,source:'Planilha oficial · '+snapshot.modifiedTime});
  }
  // Existing recognized places: Geral top 10, turnos/mensais top 3; special rounds top 10 by the Director.
  add('geral','Campeonato Geral',rounds(1,38),'geral',10);
  add('turno1','Primeiro turno',rounds(1,19),'turno',3);
  add('turno2','Segundo turno',rounds(20,38),'turno',3);
  for(const [month,rs]of Object.entries(MONTH_TO_ROUNDS))if(rs.length)add('mensal-'+month.toLowerCase(),month,rs,'mensal',3);
  for(const round of SPECIAL_ROUNDS)add('especial-r'+round,'Rodada Especial R'+round,[round],'especial',10);
  // Special rounds have their own recognized top 10; no second cash prize is inferred for the leader.
  for(let round=2;round<=37;round++)add('mito-r'+round,'Mito R'+round,[round],'mito',1);
  const cup = (id:string,label:string,rs:number[],ids:string[],pts:number[]) => {
    const ready=validIdentity && rs.every(r=>r<=verifiedRounds) && limit>=Math.max(...rs);
    competitions.push({id,label,rounds:rs,kind:'copa',recognizedPlaces:4,status:ready?'homologada':limit<Math.max(...rs)?'em_andamento':'validacao',standings:ready?ids.map((clubId,j)=>({club:index.get(clubId)!,rank:j+1,points:pts[j]})):[],source:id==='m10'?'Registro de Fatos Homologados da M10':'Direção · homologação expressa da B10 R37'});
  };
  const reg=OFFICIAL_CUP_REGISTRY.m10;
  cup('m10','Copa M10',rounds(20,29),[reg.championId,reg.runnerUpId,reg.thirdPlaceId,reg.fourthPlaceId],[reg.finalMatch.score1,reg.finalMatch.score2,reg.thirdPlaceMatch.score1,reg.thirdPlaceMatch.score2]);
  cup('b10','Copa B10',rounds(25,37),R37_EDITORIAL_SOURCE.cupApproval.podium,R37_EDITORIAL_SOURCE.cupApproval.podium.map(id=>R37_EDITORIAL_SOURCE.records.find(t=>t.id===id)!.score));
  for(const comp of competitions)if(comp.status==='encerrada'||comp.status==='homologada')for(const row of comp.standings.slice(0,comp.recognizedPlaces)){
    achievements[row.club.id].push({id:`${comp.id}:${row.rank}:${row.club.id}`,competitionId:comp.id,competition:comp.label,rank:row.rank,points:row.points,kind:comp.kind,status:comp.status});
  }
  return {competitions,achievements,issues,completed:limit===38&&verifiedRounds===38,verifiedRounds,participants:ordered};
}

export function getClubSeasonSummary(season:Season2026,id:string){
  const team=season.participants.find(t=>t.id===id);if(!team)return null;
  const limit=season.verifiedRounds;const values=rounds(1,limit).map(r=>({round:r,points:team.scores[r]}));
  const history=rounds(1,limit).map(r=>calculateStandings(season.participants,rounds(1,r)).findIndex(t=>t.id===id)+1);
  const leaders=rounds(1,limit).filter(r=>team.scores[r]===Math.max(...season.participants.map(t=>t.scores[r])));
  const sum=values.reduce((a,t)=>a+cents(t.points),0)/100;
  let longest=0,run=0;for(const v of values){run=v.points>=100?run+1:0;longest=Math.max(longest,run);}
  return {team,round:limit,values,history,cupParticipation:limit>=37?cupParticipation[id as keyof typeof cupParticipation]:null,sum,mean:limit?sum/limit:null,best:values.length?Math.max(...values.map(v=>v.points)):null,worst:values.length?Math.min(...values.map(v=>v.points)):null,centuries:values.filter(v=>v.points>=100).length,longestCenturyRun:longest,leadingRounds:leaders,patrimonio:observedPatrimonio(team,limit),patrimonioDelta:observedPatrimonio(team,limit)!==null&&observedPatrimonio(team,limit-1)!==null?(cents(team.patrimonios![limit])-cents(team.patrimonios![limit-1]))/100:null,achievements:season.achievements[id],rows:season.competitions.filter(c=>c.kind!=='mito').map(comp=>({competition:comp,row:comp.standings.find(t=>t.club.id===id)}))};
}

export const observedPatrimonio=(team:CartolaTeam,round:number):number|null=>{
  const raw=team.patrimonios?.[round];
  const expected=snapshot.participants.find(t=>t.id===team.id)?.patrimonios as Record<string,number>|undefined;
  return finiteScore(raw)&&finiteScore(expected?.[round])&&cents(raw)===cents(expected![round])?raw:null;
};

export function achievementCounts(items:SeasonAchievement[]){
  const main=items.filter(a=>a.kind!=='mito'&&a.kind!=='especial');
  return {titles:main.filter(a=>a.rank===1).length,podiums:main.filter(a=>a.rank===2||a.rank===3).length,otherPlaces:main.filter(a=>a.rank>=4).length,myths:items.filter(a=>a.kind==='mito').length,specials:items.filter(a=>a.kind==='especial').length,total:items.length};
}
