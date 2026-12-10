/* An original essay written for this page. */

export default function WritingSample() {
  return (
    <article className="paper-sheet rounded-sm p-8 sm:p-14 max-w-3xl mx-auto">
      <p className="text-xs uppercase tracking-[0.24em] text-[#0f4a3a] font-semibold">Essay · Craft</p>
      <h3 className="serif mt-4 text-4xl sm:text-6xl font-semibold leading-[1.02]">The Last Ten Percent</h3>
      <p className="mt-5 text-[#6a6358] text-sm">An original sample by YourResearchWriter</p>
      <hr className="my-8 border-[#1a1612]/15" />
      <div className="text-[1.08rem] leading-[1.8] text-[#2a251f] space-y-5">
        <p className="dropcap">Every project goes through the same quiet crisis. The research is done, the structure holds, the argument finally says what it was always meant to say, and then comes the last ten percent. It is the part nobody budgets for: reading the whole thing aloud, cutting the sentence you love because it only explains the one before it, checking that the third figure still matches the number in paragraph six.</p>
        <blockquote className="serif border-l-4 border-[#0f4a3a] pl-6 py-1 text-2xl sm:text-3xl leading-snug text-[#0f4a3a]">
          Readers never see your effort. They see consistency.
        </blockquote>
        <p>It is tempting to call this stage polish. It is not. It is where a document stops being something you wrote and becomes something a stranger can trust. A reader sees the same spelling of a name on page two and page forty, a citation that leads somewhere, a table whose totals add up. Each small match is a promise kept, and readers add promises up without noticing.</p>
        <p>So I protect the last ten percent the way a carpenter protects the final sanding. I stop adding. I stop being clever. I read for what is missing, then for what is extra, and finally for what is merely mine. What remains is quiet and plain, and plain is what lets a hard idea travel.</p>
      </div>
    </article>
  );
}
