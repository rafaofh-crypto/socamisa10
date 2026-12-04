import type {Season2026} from './season2026';

/** Direção: relatório final de 03/12/2026. Valores em centavos; não comprova pagamentos. */
export const FINANCE_2026 = Object.freeze({
  geral:[28000,20000,18000,16000,12000,7500,6000,4000,4000,4000],
  turno:[16000,11000,9000],mensal:[13000,9000,7000],m10:[13000,9000,7000,5000],
  especial:[10000,8000,6500,6000,4500,2000,2000,1500,1500,1500],mito:8000
});
// Homologação final da Direção: fevereiro e dezembro sem mensal financeiro.
export const APPROVED_PAID_MONTH_IDS: readonly string[] = Object.freeze(['mensal-março','mensal-abril','mensal-maio','mensal-junho','mensal-julho','mensal-agosto','mensal-setembro','mensal-outubro','mensal-novembro']);
export const money2026=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
export function cashPrize2026(id:string,rank:number):number|null {
  if(!Number.isInteger(rank)||rank<1)return 0;
  if(id.startsWith('mensal-'))return APPROVED_PAID_MONTH_IDS.includes(id)?(FINANCE_2026.mensal[rank-1]??0):0;
  if(id==='b10')return 0;
  const rates=id==='geral'?FINANCE_2026.geral:id==='turno1'||id==='turno2'?FINANCE_2026.turno:id==='m10'?FINANCE_2026.m10:id==='especial-r1'||id==='especial-r38'?FINANCE_2026.especial:null;
  if(rates)return rates[rank-1]??0;
  const r=/^mito-r(\d+)$/.exec(id);return r&&+r[1]>=2&&+r[1]<=37&&rank===1?FINANCE_2026.mito:0;
}
export function awardLabel2026(id:string,rank:number):string {
  if(id==='b10')return rank===1?'Isenção de inscrição na próxima edição · sem dinheiro':'Reconhecimento esportivo · sem dinheiro';
  const amount=cashPrize2026(id,rank);return amount===null?'Premiação mensal: recorte pendente da Direção':amount>0?money2026(amount):'Sem prêmio em dinheiro';
}
export interface CashRecord2026 {id:string;clubId:string;competitionId:string;competition:string;rank:number;cents:number;paymentStatus:'não confirmado'}
export function buildFinance2026(season:Season2026){
 const records:CashRecord2026[]=[];
 for(const comp of season.competitions){
  if(!['encerrada','homologada'].includes(comp.status))continue;
  for(const row of comp.standings.slice(0,comp.recognizedPlaces)){
   const amount=cashPrize2026(comp.id,row.rank);
   if(amount!==null&&amount>0)records.push({id:`cash:${comp.id}:${row.rank}:${row.club.id}`,clubId:row.club.id,competitionId:comp.id,competition:comp.label,rank:row.rank,cents:amount,paymentStatus:'não confirmado'});
  }
 }
 const total=records.reduce((sum,r)=>sum+r.cents,0);
 const clubs=season.participants.map(t=>({club:t,records:records.filter(r=>r.clubId===t.id),total:records.filter(r=>r.clubId===t.id).reduce((sum,r)=>sum+r.cents,0),benefits:season.competitions.find(c=>c.id==='b10'&&c.status==='homologada')?.standings[0]?.club.id===t.id?['Isenção do ticket de inscrição na próxima edição da liga (B10)']:[]}));
 const paidCompetitions=season.competitions.filter(c=>c.standings.some(r=>(cashPrize2026(c.id,r.rank)??0)>0));
 const complete=season.completed && APPROVED_PAID_MONTH_IDS.every(id=>season.competitions.some(c=>c.id===id&&c.status==='homologada')) && paidCompetitions.every(c=>c.status==='homologada') && new Set(records.map(r=>r.id)).size===records.length;
 return {records,total,clubs,monthlyPending:false,complete};
}
