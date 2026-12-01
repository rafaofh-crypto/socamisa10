import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { getPublishedGazetaEdition, getAvailableGazetaEditions } from './publishedGazetaArchive';
import { R36_CURATED_EDITION as e, R36_EDITORIAL_SOURCE as s } from './r36CuratedEdition';
import { R35_CURATED_EDITION as previous, R35_EDITORIAL_SOURCE as priorSource } from './r35CuratedEdition';
import { buildVerifiedGazetaEdition, validateRoundScoreCandidate, isRecordedScore, getGazetaSourceWarning } from './editorialVerification';
const approved = s.cupApproval.status === 'HOMOLOGADO';
assert.equal(buildVerifiedGazetaEdition(36), approved ? e : null);
assert.equal(getPublishedGazetaEdition(36), approved ? e : null);
assert.equal(getPublishedGazetaEdition(38), null);
assert.deepEqual(getAvailableGazetaEditions().map(x=>x.round), approved ? [37,36,35,34,33,32,31,30,29,28] : [35,34,33,32,31,30,29,28]);
assert.equal(e.featuredStories.length,12);assert.equal(e.editorialNotes?.length,15);
assert.equal(e.radarClubs.length,50);assert.equal(new Set(e.radarClubs.map(t=>t.id)).size,50);
const received=readFileSync('docs/gazeta/EDICAO_R36_TEXTO_RECEBIDO.md','utf8');
const published=readFileSync('docs/gazeta/EDICAO_R36_PUBLICACAO.md','utf8');
assert.equal(published,received.replace('O DOMINGO DAS GRANDES DECISÕES ESTÁ CHEGANDO!','A RODADA DAS GRANDES DECISÕES ESTÁ CHEGANDO!'));
const norm=(t:string)=>t.replaceAll('*','').replace(/\\n/g,' ').replace(/\s+/g,' ').trim();
const {whatsappText,...visible}=e;const corpus=norm(JSON.stringify(visible));
for(const para of published.split(/\n\s*\n/).map(norm).filter(p=>p&&p!=='---'&&!p.startsWith('#'))){
 if(para.startsWith('|')){for(const cell of para.split('|').map(norm).filter(c=>c&&!/^[:\-\s]+$/.test(c)))assert.ok(corpus.includes(cell),'Célula ausente: '+cell);}
 else if(para.includes(' — ')){const [title,...body]=para.split(' — ');assert.ok(corpus.includes(title));assert.ok(corpus.includes(body.join(' — ')));}
 else assert.ok(corpus.includes(para),'Parágrafo ausente: '+para);
}
assert.ok(whatsappText.includes('Ainda tem jogo!'));assert.ok(!whatsappText.includes('DOMINGO'));
for(const record of s.records){
 const t=e.radarClubs.find(t=>t.id===record.id)!;const p=previous.radarClubs.find(t=>t.id===record.id)!;assert.ok(t&&p);
 assert.equal(t.name,record.name);assert.equal(t.roundScore,record.score);assert.equal(t.geralRankDelta,p.geralRank-t.geralRank);
 for(const key of ['geralPoints','monthPoints'] as const)assert.equal(Math.round(t[key]*100),Math.round(p[key]*100)+Math.round(record.score*100));
 assert.equal(record.previousPatrimonio,priorSource.records.find(t=>t.id===record.id)!.patrimonio);
 const fact={season:2026,round:36,clubId:record.id,clubName:record.name,score:record.score,sourceId:s.id};assert.ok(validateRoundScoreCandidate(fact));
 for(const bad of [{round:37},{season:2027},{score:record.score+1},{clubId:'inexistente'},{clubName:'não confirmado'},{sourceId:'outra'}])assert.equal(validateRoundScoreCandidate({...fact,...bad}),false);
}
for(const field of ['geralPoints','monthPoints'] as const)for(const[i,t]of [...e.radarClubs].sort((a,b)=>b[field]-a[field]).entries())assert.equal(field==='geralPoints'?t.geralRank:t.monthRank,i+1);
assert.equal(e.stats.highestScore?.score,107.45);assert.equal(e.stats.lowestScore?.score,44.90);assert.equal(e.stats.averageRoundScore,75.10);
assert.equal(e.radarClubs.filter(t=>t.roundScore>=100).length,2);assert.equal(e.radarClubs.filter(t=>t.roundScore>previous.radarClubs.find(p=>p.id===t.id)!.roundScore).length,38);
assert.equal(e.monthlyTop5[0].points,275.55);assert.equal(e.monthlyTop5[1].points,274.28);
assert.equal(e.geralTop5[0].points,3188.80);assert.equal(e.geralTop5[1].points,3183.73);
assert.equal(e.b10Digest.length,2);assert.equal(e.b10FirstLegDigest,undefined);
const expected=[['pretinho99-f-c','everton-ultramaratonista-f-c',57.99,85.09,143.08,66.59,89.81,156.40,13.32],['camisa-pesada-sa','furacao-k7-fc',62.59,82.73,145.32,66.69,95.31,162,16.68]];
for(const[i,m]of e.b10Digest.entries()){
 assert.deepEqual([m.homeClub.id,m.awayClub.id,m.homeLeg1,m.homeLeg2,m.homeAggregate,m.awayLeg1,m.awayLeg2,m.awayAggregate,m.diff],expected[i]);
 assert.equal(m.winnerId,m.awayClub.id);assert.equal(m.status,'ENCERRADO');assert.notEqual(m.homeAggregate,m.awayAggregate);
 assert.ok(m.awayLeg1>m.homeLeg1&&m.awayLeg2>m.homeLeg2);
}
assert.equal(e.radarClubs.filter(t=>t.b10StatusLabel==='Classificado à Final · R37').length,2);
assert.equal(e.radarClubs.filter(t=>t.b10StatusLabel==='Disputa de terceiro lugar · R37').length,2);
assert.equal(isRecordedScore(undefined),false);assert.equal(isRecordedScore(0),true);assert.equal(isRecordedScore(-1),true);
assert.ok(getGazetaSourceWarning(e.radarClubs.map(t=>({...t,scores:{36:999}})) as any,36));
const hashes: string[]=["6340d3f1ae55442174908457a64dbdc4e709456e41ee7f122080b6407b218eaa","d28a6ab9db5c28668c927a47a35d2b82f9ba60095048584084bba7515703b4f7","b5a027db4e744ec8d4459c59ee0afc1205f2461b5aa3fb00c20b0a70ad947436","3a1a453505a382a5c2f69648516110887b631877e888702d48e04e3c2d57cf04","f268b162c3452176b34f3e4fec0fbf24689811d2353a3174a4025e444a9fc8a1","4b6726edbb5be82c9880f1e61271414362c92c4324314cf3a65e5744e4affcf2","ed4748b47af4dbfef0ffcaeb344112a758a40973d581237a6da6206dc648b9af","91ae4c4b33d53a2c4b0f3e10a01d709ba8b83be0833c08d937be5cf10846269a"];
for(const[i,r]of[28,29,30,31,32,33,34,35].entries())assert.equal(createHash('sha256').update(JSON.stringify(getPublishedGazetaEdition(r))).digest('hex'),hashes[i],'Histórico alterado R'+r);
console.log('✓ R36: texto integral, 50 identidades/somas/posições/patrimônios, 12 reportagens, 15 notas, agregados, gate de homologação, rejeição factual, zero/ausência e R28–R35 idênticas.');
