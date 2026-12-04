import React from 'react';
import type {Season2026} from '../services/season2026';
import {buildFinance2026,money2026} from '../services/finance2026';
export default function SeasonFinance2026({season}:{season:Season2026}){
 const finance=buildFinance2026(season);const ranking=[...finance.clubs].sort((a,b)=>b.total-a.total);
 return <section aria-label="Balanço financeiro 2026" className="rounded-2xl border border-[#D4AF37]/25 bg-[#121212]/90 p-5 space-y-3">
 <h3 className="font-display font-bold text-white">Premiações conquistadas · 2026</h3>
 <p className="text-sm text-[#D4AF37]">{finance.complete?'Total conquistado':'Subtotal do recorte verificado'}: {money2026(finance.total)} · {finance.records.length} premiações</p>
 <p className="text-xs text-slate-300">Valores calculados por conquista homologada. Não representam comprovação de pagamento efetuado.</p>
 {!finance.complete&&<p role="status" className="text-xs text-amber-300">Dados incompletos ou divergentes: o demonstrativo final só é exibido com a temporada verificada.</p>}
 <p className="text-xs text-slate-400">Março a novembro: nove mensais premiados. Fevereiro sem dinheiro, preservado como registro esportivo. B10 sem dinheiro: Everton recebe isenção do ticket da próxima edição. M10 premia somente 1º–4º; os R$ 15 excluídos não foram redistribuídos.</p>
 <details><summary className="cursor-pointer text-sm text-white">Ranking financeiro{finance.complete?'':' parcial'} · 50 clubes</summary><div className="overflow-x-auto mt-3"><table className="w-full text-xs text-left"><thead><tr><th className="p-2">Clube</th><th className="p-2">Dinheiro conquistado</th><th className="p-2">Situação</th></tr></thead><tbody>{ranking.map(r=><tr key={r.club.id} className="border-t border-white/10"><td className="p-2">{r.club.name}</td><td className="p-2 font-mono">{money2026(r.total)}</td><td className="p-2">{finance.complete?'Conquistado':'Recorte parcial'} · pagamento não confirmado</td></tr>)}</tbody></table></div></details>
 </section>;
}
