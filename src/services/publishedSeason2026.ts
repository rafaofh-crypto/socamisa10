import snapshot from '../data/season2026Snapshot.json';
import type {CartolaData} from './cartolaService';

/** Published, homologated 2026 source. Never uses API reconstruction, demo data or browser cache. */
export function loadPublishedSeason2026():CartolaData {
 if(snapshot.season!==2026||snapshot.round!==38||snapshot.participants.length!==50||new Set(snapshot.participants.map(t=>t.id)).size!==50)throw new Error('Base oficial 2026 inválida.');
 for(const t of snapshot.participants)for(let round=1;round<=38;round++)for(const values of [t.scores,t.patrimonios]){
  const value=(values as Record<string,number>)[String(round)];if(typeof value!=='number'||!Number.isFinite(value))throw new Error('Base oficial 2026 incompleta.');
 }
 return {liga:{id:169382,nome:'Só Camisa 10 2026',slug:'so-camisa-10-2026',temporada:2026},rodadaAtual:38,rodadas:[],times:snapshot.participants.map(t=>({...t,scores:{...t.scores},patrimonios:{...t.patrimonios}})),offlineFallback:false};
}
export const PUBLISHED_2026_SOURCE={label:'Planilha oficial',modifiedAt:snapshot.modifiedTime,url:snapshot.sourceUrl} as const;
