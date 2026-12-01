import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getPublishedGazetaEdition,getAvailableGazetaEditions} from './publishedGazetaArchive';
import {R37_CURATED_EDITION as e,R37_EDITORIAL_SOURCE as s} from './r37CuratedEdition';
import {R36_CURATED_EDITION as prev,R36_EDITORIAL_SOURCE as prevSource} from './r36CuratedEdition';
import {validateRoundScoreCandidate,isRecordedScore,getGazetaSourceWarning} from './editorialVerification';
assert.equal(getPublishedGazetaEdition(37),e);assert.ok(Object.isFrozen(e));assert.equal(getPublishedGazetaEdition(38),null);
assert.deepEqual(getAvailableGazetaEditions().map(t=>t.round),[37,36,35,34,33,32,31,30,29,28]);
assert.equal(e.featuredStories.length,10);assert.equal(e.editorialNotes?.length,16);assert.equal(e.radarClubs.length,50);assert.equal(new Set(e.radarClubs.map(t=>t.id)).size,50);
assert.equal(s.cupApproval.statement,'Confirmo a homologação da B10 e de novembro');assert.equal(s.monthlyApproval.statement,s.cupApproval.statement);
assert.equal(s.specialRoundEditorialConfirmation.statement,'Confirmo a Rodada Especial R38 com dez premiados e o mesmo formato na R1');assert.equal(s.specialRoundEditorialConfirmation.top,10);
assert.equal(createHash('sha256').update(readFileSync('docs/gazeta/EDICAO_R37_RECEBIDA.pdf')).digest('hex'),s.pdfSha256);
const received=readFileSync('docs/gazeta/EDICAO_R37_TEXTO_EXTRAIDO.md','utf8'),published=readFileSync('docs/gazeta/EDICAO_R37_PUBLICACAO.md','utf8');
assert.equal(published,received.replace('precisa descontar 13,75 pontos do Pirika para ultrapassá-lo','precisa descontar mais de 13,75 pontos do Pirika para ultrapassá-lo'));
const norm=(t:string)=>t.replace(/\\n/g,' ').replace(/\s+/g,' ').trim();const{whatsappText,...visible}=e;const corpus=norm(JSON.stringify(visible));
for(const p of published.split(/\n\s*\n/).map(norm).filter(p=>p&&!p.startsWith('#')&&p!=='GAZETA C10')){
 if(['Clube Pontuação Diferença','Pos. Clube Pontos'].includes(p))continue;
 if(/^\d+º /.test(p)&&/\d+,\d+/.test(p)){for(const v of p.match(/\d[\d.]*,\d{2}/g)||[])assert.ok(corpus.includes(v));continue}
 const body=p.startsWith('• ')?'- '+p.slice(2):p;assert.ok(corpus.includes(body),'Texto ausente: '+p);
}
for(const t of e.radarClubs){const fact=s.records.find(x=>x.id===t.id)!,prior=prev.radarClubs.find(x=>x.id===t.id)!;assert.ok(fact&&prior);assert.equal(t.name,fact.name);assert.equal(t.roundScore,fact.score);assert.equal(t.geralRankDelta,prior.geralRank-t.geralRank);for(const k of ['geralPoints','monthPoints']as const)assert.equal(Math.round(t[k]*100),Math.round(prior[k]*100)+Math.round(fact.score*100));assert.equal(fact.previousPatrimonio,prevSource.records.find(x=>x.id===t.id)!.patrimonio);
 const candidate={season:2026,round:37,clubId:fact.id,clubName:fact.name,score:fact.score,sourceId:s.id};assert.ok(validateRoundScoreCandidate(candidate));for(const bad of[{season:2027},{round:38},{score:fact.score+1},{clubId:'outro'},{clubName:'outro'},{sourceId:'outra'}])assert.equal(validateRoundScoreCandidate({...candidate,...bad}),false);
}
for(const key of ['geralPoints','monthPoints']as const)for(const[j,t]of [...e.radarClubs].sort((a,b)=>b[key]-a[key]).entries())assert.equal(key==='geralPoints'?t.geralRank:t.monthRank,j+1);
assert.equal(e.monthlyTop5[0].points,386.61);assert.equal(e.monthlyTop5[1].points,386.21);assert.equal(e.stats.highestScore?.score,120.36);assert.equal(e.stats.lowestScore?.score,23.40);assert.equal(e.stats.averageRoundScore,82.89);assert.equal(e.radarClubs.filter(t=>t.roundScore>=100).length,11);assert.equal(e.radarClubs.filter(t=>t.roundScore>prev.radarClubs.find(x=>x.id===t.id)!.roundScore).length,35);
assert.equal(e.b10Digest.length,0);assert.equal(e.b10FirstLegDigest,undefined);assert.equal(e.b10SingleLegDigest?.length,2);
for(const[j,m]of e.b10SingleLegDigest!.entries()){
 assert.equal(m.round,37);assert.equal(m.homeScore,s.records.find(t=>t.id===m.homeClub.id)!.score);assert.equal(m.awayScore,s.records.find(t=>t.id===m.awayClub.id)!.score);assert.equal(Math.round(m.diff*100),Math.abs(Math.round(m.homeScore*100)-Math.round(m.awayScore*100)));assert.notEqual(m.homeScore,m.awayScore);assert.ok(!('homeLeg2'in m)&&!('returnRound'in m));assert.equal(m.winnerId,e.b10Podium![j===0?0:2].club.id);
}
assert.deepEqual(e.b10SingleLegDigest!.map(m=>[m.homeScore,m.awayScore,m.diff]),[[102.06,98.26,3.8],[83.66,99.46,15.8]]);assert.deepEqual(e.b10Podium!.map(t=>t.club.id),s.cupApproval.podium);assert.equal(e.radarClubs.filter(t=>t.b10StatusLabel.includes('homologado')).length,4);
assert.equal(isRecordedScore(0),true);assert.equal(isRecordedScore(undefined),false);assert.ok(getGazetaSourceWarning(e.radarClubs.map(t=>({...t,scores:{37:999}}))as any,37));
const hashes=["6340d3f1ae55442174908457a64dbdc4e709456e41ee7f122080b6407b218eaa","d28a6ab9db5c28668c927a47a35d2b82f9ba60095048584084bba7515703b4f7","b5a027db4e744ec8d4459c59ee0afc1205f2461b5aa3fb00c20b0a70ad947436","3a1a453505a382a5c2f69648516110887b631877e888702d48e04e3c2d57cf04","f268b162c3452176b34f3e4fec0fbf24689811d2353a3174a4025e444a9fc8a1","4b6726edbb5be82c9880f1e61271414362c92c4324314cf3a65e5744e4affcf2","ed4748b47af4dbfef0ffcaeb344112a758a40973d581237a6da6206dc648b9af","91ae4c4b33d53a2c4b0f3e10a01d709ba8b83be0833c08d937be5cf10846269a","df1ac53353b76b8a08122a2fe1212e222a625afa1fdb6607cdcbe72fa94d6c19"];for(const[j,r]of[28,29,30,31,32,33,34,35,36].entries())assert.equal(createHash('sha256').update(JSON.stringify(getPublishedGazetaEdition(r))).digest('hex'),hashes[j],'Histórico alterado R'+r);
assert.ok(whatsappText.includes('Dez premiados.'));assert.ok(whatsappText.includes('mais de 13,75'));assert.ok(whatsappText.includes('A temporada está chegando ao fim. As histórias ainda não.'));
console.log('✓ R37: PDF/texto integral, 50 clubes/somas/posições/patrimônios, dois jogos únicos, pódio e novembro homologados, Rodada Especial confirmada, rejeição factual e R28–R36 idênticas.');
