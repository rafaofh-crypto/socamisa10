import React from 'react';

/** Rendering for the supplied R36 editorial text only; no HTML injection or data calculation. */
export const R36EditorialBlock: React.FC<{ text: string }> = ({ text }) => {
  if (text.startsWith('|')) {
    const rows = text.split('\n').map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
    const [header, , ...body] = rows;
    return <div className="max-w-full overflow-x-auto rounded-xl border border-white/10 my-4">
      <table className="w-full text-[11px] sm:text-xs text-left" aria-label={header.join(' · ')}>
        <thead className="bg-white/5 text-[#D4AF37]"><tr>{header.map((cell, i) => <th key={i} scope="col" className="px-2 py-2 font-bold">{cell}</th>)}</tr></thead>
        <tbody>{body.map((row, i) => <tr key={i} className="border-t border-white/5">{row.map((cell, j) => <td key={j} className="px-2 py-2 tabular-nums">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>;
  }
  if (/^#{2,3} /.test(text)) return <h5 className="text-sm font-bold text-[#D4AF37] pt-3">{text.replace(/^#{2,3} /, '')}</h5>;
  if (text.startsWith('- ')) return <ul className="list-disc pl-5 space-y-2">{text.split('\n').map((line, i) => <li key={i}>{line.replace(/^- /, '')}</li>)}</ul>;
  return <p className="leading-relaxed">{text}</p>;
}
