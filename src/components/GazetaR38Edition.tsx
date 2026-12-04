import React,{useState} from 'react';
import {BookOpen,Search,ArrowUpRight,Newspaper} from 'lucide-react';
import data from '../data/gazetaR38Edition.json';
import snapshot from '../data/season2026Snapshot.json';
import TeamShield from './TeamShield';

type TextBlock={type:'heading'|'paragraph';text:string;sourceParagraph:number};
type TableBlock={type:'table';headers:string[];rows:string[][];sourceParagraph:number};
type Block=TextBlock|TableBlock;
type Profile={number:number;clubId:string;clubHeading:string;blocks:Block[]};
type Chapter={id:string;title:string;blocks:Block[];profiles?:Profile[]};
export const R38_EDITION=data as {edition:number;dateLabel:string;strapline:string;sourceDocxSha256:string;chapters:Chapter[]};
const normal=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const EditorialTable:React.FC<{block:TableBlock}>=({block})=>{
 return <div className="overflow-x-auto rounded-xl border border-[#D4AF37]/20 my-6"><table className="w-full text-left text-xs sm:text-sm" data-r38-table={block.sourceParagraph}><thead className="bg-[#D4AF37]/10 text-[#D4AF37]"><tr>{block.headers.map((h,i)=><th key={i} scope="col" className="p-3 font-bold whitespace-normal">{h}</th>)}</tr></thead><tbody className="divide-y divide-white/5">{block.rows.map((row,i)=><tr key={i} className={i===0?'bg-[#D4AF37]/5':'bg-black/10'}>{row.map((cell,j)=><td key={j} className={`p-3 ${j===row.length-1?'font-mono text-white':'text-slate-300'}`}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
function ArticleBody({blocks}:{blocks:Block[]}){
 const chunks:Block[][]=[];
 for(const block of blocks){if(block.type==='table')chunks.push([block]);else if(chunks.length&&chunks.at(-1)![0].type!=='table')chunks.at(-1)!.push(block);else chunks.push([block]);}
 return <>{chunks.map((chunk,i)=>chunk[0].type==='table'?<EditorialTable key={i} block={chunk[0] as TableBlock}/>:<div key={i} className={`${chunk.length>2?'md:columns-2 md:gap-9':''} space-y-4 text-sm sm:text-base leading-relaxed text-slate-300 [&>p]:break-inside-avoid`}>{chunk.map((block,j)=><p key={j} data-r38-paragraph={block.sourceParagraph}>{(block as TextBlock).text}</p>)}</div>)}</>;
}
function Articles({chapter,hero=false}:{chapter:Chapter;hero?:boolean}){
 const articles:{title?:string;source?:number;blocks:Block[]}[]=[];
 for(const b of chapter.blocks){if(b.type==='heading')articles.push({title:b.text,source:b.sourceParagraph,blocks:[]});else{if(!articles.length)articles.push({blocks:[]});articles.at(-1)!.blocks.push(b);}}
 return <div className="space-y-6">{articles.map((article,i)=><article key={i} data-r38-article={article.source??chapter.id} className={`rounded-2xl border ${hero&&i===0?'border-[#D4AF37]/40 bg-gradient-to-br from-[#D4AF37]/10 via-[#111116] to-[#111116] p-5 sm:p-9':'border-white/10 bg-[#111116] p-5 sm:p-7'}`}>
  {hero&&i===0&&<div className="flex items-center justify-between gap-4 mb-5"><span className="text-[10px] sm:text-xs tracking-widest uppercase font-mono text-[#D4AF37]">Especial de encerramento · 2026</span><TeamShield shieldUrl={snapshot.participants.find(t=>t.id==='tainha-ovada-fc')!.shieldUrl} fallbackText="Tainha Ovada FC" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"/></div>}
  {article.title&&<h3 data-r38-paragraph={article.source} className={`${hero&&i===0?'text-3xl sm:text-5xl lg:text-6xl':'text-xl sm:text-3xl'} font-display font-black uppercase tracking-tight text-white leading-tight mb-5`}>{article.title}</h3>}
  <ArticleBody blocks={article.blocks}/>
 </article>)}</div>;
}
export default function GazetaR38Edition(){
 const [query,setQuery]=useState('');const profiles=R38_EDITION.chapters[8].profiles!;
 const matches=(p:Profile)=>{const team=snapshot.participants.find(t=>t.id===p.clubId)!;return normal(p.clubHeading+' '+team.name+' '+team.owner+' '+p.clubId).includes(normal(query.trim()));};
 const found=profiles.filter(matches).length;
 return <div id="gazeta-r38-edition" className="space-y-7 text-white" data-published-edition="38">
  <header className="border-y border-[#D4AF37]/25 py-6 sm:py-8 text-center space-y-3"><div className="flex items-center justify-center gap-3 text-[#D4AF37]"><Newspaper className="w-7 h-7"/><h1 className="font-display font-black text-4xl sm:text-6xl tracking-tight">GAZETA C10</h1></div><p className="font-mono text-[10px] sm:text-xs tracking-wider text-slate-400">{R38_EDITION.dateLabel}</p><p className="text-sm text-[#D4AF37]">{R38_EDITION.strapline}</p></header>
  <div className="flex flex-col sm:flex-row gap-3"><details className="group flex-1 rounded-xl bg-white/5 border border-white/10 p-4"><summary className="cursor-pointer flex items-center gap-2 text-sm font-bold"><BookOpen className="w-4 h-4 text-[#D4AF37]"/>Navegar pelos 11 capítulos</summary><nav aria-label="Capítulos da edição 38" className="grid sm:grid-cols-2 gap-2 mt-4">{R38_EDITION.chapters.map(ch=><a key={ch.id} href={'#r38-'+ch.id} className="rounded-lg bg-black/20 p-3 text-xs text-slate-300 hover:text-white hover:bg-white/5">{ch.title}</a>)}</nav></details><a href="#r38-capitulo-9" className="rounded-xl border border-[#D4AF37]/30 px-4 py-4 text-sm font-bold text-[#D4AF37] flex items-center justify-center gap-2">Encontrar meu clube<ArrowUpRight className="w-4 h-4"/></a></div>
  {R38_EDITION.chapters.map((ch,i)=><section key={ch.id} id={'r38-'+ch.id} aria-labelledby={'r38-title-'+ch.id} className="scroll-mt-48 space-y-5" data-r38-chapter={i+1}><div className="pt-5 border-t border-[#D4AF37]/20"><h2 id={'r38-title-'+ch.id} className="font-display font-bold text-sm sm:text-lg uppercase tracking-wider text-[#D4AF37]">{ch.title}</h2></div>
   <Articles chapter={ch} hero={i===0}/>
   {ch.profiles&&<><label className="flex items-center gap-3 p-4 rounded-xl border border-white/15 bg-black/20"><Search className="w-5 h-5 text-slate-400"/><input aria-label="Buscar clube ou participante na edição 38" placeholder="Encontre seu clube ou participante" value={query} onChange={e=>setQuery(e.target.value)} className="bg-transparent outline-none w-full min-w-0 text-sm text-white"/></label><p className="text-xs text-slate-500" data-r38-found>{query.trim()?`${found} de 50 clubes`:'50 clubes · ordem oficial da temporada'}</p><div className="grid md:grid-cols-2 gap-4" data-r38-profiles>{ch.profiles.map(profile=>{const team=snapshot.participants.find(t=>t.id===profile.clubId)!;return <article key={profile.clubId} hidden={!matches(profile)} data-r38-profile={profile.clubId} data-search={normal(profile.clubHeading+' '+team.name+' '+team.owner+' '+profile.clubId)} className={`${matches(profile)?'block':'hidden'} rounded-2xl border border-white/10 bg-[#111116] p-5 sm:p-6`}><div className="flex items-center gap-3 mb-4"><TeamShield shieldUrl={team.shieldUrl} fallbackText={team.name} className="w-11 h-11 shrink-0"/><h3 className="font-display font-black text-sm sm:text-base text-white">{profile.clubHeading}</h3></div>{profile.blocks.map((b,j)=>b.type==='table'?<EditorialTable key={j} block={b}/>:<p key={j} data-r38-paragraph={b.sourceParagraph} className={j===0?'font-display font-bold text-[#D4AF37] mb-3':'text-sm text-slate-300 leading-relaxed mt-3'}>{b.text}</p>)}</article>})}</div>{found===0&&<p role="status" className="text-sm text-slate-400">Nenhum clube encontrado. Tente outro nome.</p>}</>}
  </section>)}
 </div>;
}
