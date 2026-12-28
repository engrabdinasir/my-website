// LIVE NUMBERS: asks OpenAlex, a free and open research database, for your newest numbers.
// It finds you by your ORCID. If OpenAlex does not answer, the numbers written in index.html stay.
{
const ORCID = "0000-0001-8543-6134";
const put = (id, text) => { document.getElementById(id).textContent = text; };

put("n-papers", papers.length);   // counts the list in papers.js

fetch(`https://api.openalex.org/authors/orcid:${ORCID}?select=cited_by_count,summary_stats,updated_date`)
  .then(answer => { if (!answer.ok) throw new Error(answer.status); return answer.json(); })
  .then(me => {
    const citations = me.cited_by_count, h = me.summary_stats.h_index, day = new Date(me.updated_date);
    if (!(citations > 0 && h > 0) || isNaN(day)) return;      // ignore a broken answer
    put("n-citations", citations.toLocaleString("en"));
    put("n-hindex", h);
    put("n-date", day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
  })
  .catch(() => {});
}
