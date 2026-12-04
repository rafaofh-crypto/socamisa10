import {useState,useCallback} from 'react';
import {loadPublishedSeason2026,PUBLISHED_2026_SOURCE} from '../services/publishedSeason2026';

/** Season 2026 is an approved historical archive, not a live Cartola feed. */
export function usePublishedSeason2026(){
 const [data,setData]=useState(loadPublishedSeason2026);
 const sync=useCallback(async(onProgress?:(message:string)=>void)=>{
  setData(loadPublishedSeason2026());onProgress?.('Temporada 2026 carregada da planilha oficial homologada.');
 },[]);
 const lastSync=new Date(PUBLISHED_2026_SOURCE.modifiedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'});
 return {data,loading:false,error:null,sync,lastSync,progressLog:['Planilha oficial · 50 clubes · 38 rodadas homologadas.'],source:'PLANILHA_OFICIAL' as const};
}
