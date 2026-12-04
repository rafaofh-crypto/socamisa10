import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import GazetaR38Edition,{R38_EDITION} from '../../components/GazetaR38Edition';
import order from '../../data/season2026OperationalOrder.json';
import {getPublishedGazetaEdition} from './publishedGazetaArchive';
const flat:string[]=[];
for(const chapter of R38_EDITION.chapters){
 for(const b of chapter.blocks){if(b.type==='table')flat.push(...b.headers,...b.rows.flat());else flat.push(b.text);}
 for(const p of chapter.profiles??[]){flat.push(p.clubHeading);for(const b of p.blocks){if(b.type==='table')flat.push(...b.headers,...b.rows.flat());else flat.push(b.text);}}
}
assert.equal(R38_EDITION.chapters.length,11);assert.equal(R38_EDITION.chapters[8].profiles!.length,50);assert.deepEqual(R38_EDITION.chapters[8].profiles!.map(p=>p.clubId),order);
assert.equal(createHash('sha256').update(JSON.stringify(flat)).digest('hex'),'f99e617943ee75f1237c05654ef16ec8cc1654b0e767c2bc62083040f4044a5d');
const html=renderToStaticMarkup(React.createElement(GazetaR38Edition));assert.equal((html.match(/data-r38-profile=/g)??[]).length,50);assert.equal((html.match(/data-r38-chapter=/g)??[]).length,11);assert.equal((html.match(/data-r38-table=/g)??[]).length,11);
assert.ok(html.includes('O ANO EM QUE A TAINHA CONQUISTOU O MAR!'));assert.ok(html.includes('Do zero aos três dígitos'));assert.ok(html.includes('A temporada termina. As histórias ficam.'));
for(const internal of ['Orientação editorial ao Codex','Conteúdo aprovado pela Direção. Implementar','Fluxo: apuração','Fonte editorial: RELATORIO_APURACAO'])assert.ok(!html.includes(internal));
assert.ok(!html.includes('Prévia editorial'));assert.ok(html.includes('data-published-edition="38"'));assert.ok(!/R\$\s*\d/.test(html));assert.equal(getPublishedGazetaEdition(38),null);assert.ok(getPublishedGazetaEdition(37));
console.log('✓ R38 publicada: 11 capítulos, 11 tabelas, 50 perfis na ordem oficial, texto DOCX integral por hash, orientações internas ausentes e catálogo histórico intacto.');
