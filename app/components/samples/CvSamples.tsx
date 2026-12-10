/* Three original CV designs with fictional details. Pure markup so they stay sharp at any size. */

// On phones each CV is shown at a readable fixed size and scrolls sideways; from tablet width they sit three across.
const sheet = 'paper-sheet aspect-[210/297] w-[min(86vw,460px)] shrink-0 md:w-full overflow-hidden text-[9.4px] leading-[1.45] md:text-[8.4px] lg:text-[8.8px]';

export function CvExecutive() {
  return (
    <div className={`${sheet} grid grid-cols-[34%_1fr]`}>
      <aside className="bg-[#14201b] text-[#e9efe9] p-[7%] flex flex-col gap-[6%]">
        <div>
          <div className="serif text-[2.1em] leading-[1.05] text-white">Ngozi<br />Adeyemi</div>
          <div className="mt-[4%] uppercase tracking-[.18em] text-[#9bb8a8] text-[.82em]">Operations Director</div>
        </div>
        <div>
          <div className="uppercase tracking-[.2em] text-[#9bb8a8] text-[.78em] mb-[3%]">Contact</div>
          <p>Lagos, Nigeria<br />name@example.com<br />+234 000 000 0000</p>
        </div>
        <div>
          <div className="uppercase tracking-[.2em] text-[#9bb8a8] text-[.78em] mb-[3%]">Expertise</div>
          <ul className="space-y-[2%]"><li>Supply chain strategy</li><li>P&amp;L ownership</li><li>Vendor negotiation</li><li>Lean operations</li><li>Team leadership</li></ul>
        </div>
        <div>
          <div className="uppercase tracking-[.2em] text-[#9bb8a8] text-[.78em] mb-[3%]">Education</div>
          <p>MBA, Operations<br /><span className="text-[#9bb8a8]">Sample University</span></p>
        </div>
      </aside>
      <main className="p-[6%] space-y-[5%]">
        <section>
          <h4 className="uppercase tracking-[.2em] text-[.82em] font-semibold text-[#14201b] border-b border-[#14201b]/20 pb-[1.5%] mb-[3%]">Profile</h4>
          <p>Operations leader with 14 years running multi-site logistics. Known for turning slow, costly processes into predictable, well-measured ones.</p>
        </section>
        <section>
          <h4 className="uppercase tracking-[.2em] text-[.82em] font-semibold text-[#14201b] border-b border-[#14201b]/20 pb-[1.5%] mb-[3%]">Experience</h4>
          <div className="space-y-[4%]">
            <div><div className="flex justify-between font-semibold"><span>Director of Operations, Northgate Foods</span><span className="font-normal text-[#6a6358]">2019 – Now</span></div>
              <ul className="list-disc pl-[4%] mt-[1%] text-[#3b362f]"><li>Led a 120-person team across four distribution hubs.</li><li>Cut average delivery time by redesigning route planning.</li><li>Owned a ₦2bn annual operating budget.</li></ul></div>
            <div><div className="flex justify-between font-semibold"><span>Senior Operations Manager, Crestline</span><span className="font-normal text-[#6a6358]">2014 – 2019</span></div>
              <ul className="list-disc pl-[4%] mt-[1%] text-[#3b362f]"><li>Introduced weekly performance reviews adopted company-wide.</li><li>Renegotiated supplier contracts, lowering unit costs.</li></ul></div>
          </div>
        </section>
        <p className="text-[.8em] text-[#8a8174]">Sample CV · fictional details</p>
      </main>
    </div>
  );
}

export function CvMinimal() {
  return (
    <div className={`${sheet} p-[8%] flex flex-col gap-[4%]`}>
      <header className="flex items-end justify-between border-b-2 border-[#1a1612] pb-[3%]">
        <div className="serif text-[2.6em] leading-none">Tunde Bello</div>
        <div className="text-right text-[#5b544a]">Data Analyst<br />Abuja · name@example.com</div>
      </header>
      <section>
        <h4 className="font-semibold uppercase tracking-[.18em] text-[.8em] text-[#0f4a3a] mb-[1.5%]">Summary</h4>
        <p>Analyst who turns messy datasets into clear decisions. Strong in SQL, Python and dashboard storytelling for non-technical teams.</p>
      </section>
      <section>
        <h4 className="font-semibold uppercase tracking-[.18em] text-[.8em] text-[#0f4a3a] mb-[1.5%]">Experience</h4>
        <div className="space-y-[3.5%]">
          <div><div className="flex justify-between font-semibold"><span>Data Analyst · Meridian Health</span><span className="font-normal text-[#6a6358]">2021 – Now</span></div>
            <ul className="list-disc pl-[4%] text-[#3b362f]"><li>Built a reporting layer used by 30 clinics.</li><li>Automated monthly reports, saving about 40 hours a month.</li></ul></div>
          <div><div className="flex justify-between font-semibold"><span>Junior Analyst · Bluepeak Retail</span><span className="font-normal text-[#6a6358]">2018 – 2021</span></div>
            <ul className="list-disc pl-[4%] text-[#3b362f]"><li>Forecast weekly demand for 200+ products.</li><li>Cleaned and merged data from five sources.</li></ul></div>
        </div>
      </section>
      <section>
        <h4 className="font-semibold uppercase tracking-[.18em] text-[.8em] text-[#0f4a3a] mb-[1.5%]">Skills</h4>
        <div className="flex flex-wrap gap-[1.5%]">{['SQL', 'Python', 'Power BI', 'Excel', 'Statistics', 'A/B testing'].map((s) => <span key={s} className="border border-[#1a1612]/25 rounded-full px-[3%] py-[.6%]">{s}</span>)}</div>
      </section>
      <section>
        <h4 className="font-semibold uppercase tracking-[.18em] text-[.8em] text-[#0f4a3a] mb-[1.5%]">Education</h4>
        <p>BSc Statistics, Sample University · 2018</p>
      </section>
      <p className="mt-auto text-[.8em] text-[#8a8174]">Sample CV · fictional details · ATS-friendly single column</p>
    </div>
  );
}

export function CvCreative() {
  return (
    <div className={sheet}>
      <header className="bg-[#c8501f] text-white px-[8%] py-[7%]">
        <div className="flex items-center gap-[4%]">
          <div className="w-[16%] aspect-square rounded-full bg-white/15 border border-white/40 flex items-center justify-center serif text-[2em]">CE</div>
          <div>
            <div className="serif text-[2.4em] leading-none">Chidera Eze</div>
            <div className="mt-[1.5%] uppercase tracking-[.2em] text-[.82em] text-white/85">Product Designer</div>
          </div>
        </div>
      </header>
      <div className="grid grid-cols-[1fr_32%] gap-[5%] p-[7%]">
        <div className="space-y-[5%]">
          <section><h4 className="serif text-[1.35em] text-[#c8501f]">About</h4><p className="mt-[1.5%]">Designer focused on products people return to. I research, prototype and ship with engineers, from first sketch to polished release.</p></section>
          <section><h4 className="serif text-[1.35em] text-[#c8501f]">Experience</h4>
            <div className="mt-[2%] space-y-[3.5%]">
              <div><div className="font-semibold">Lead Designer · Fieldly <span className="font-normal text-[#6a6358]">2022 – Now</span></div><p className="text-[#3b362f]">Redesigned onboarding and lifted week-one activation. Built the team's first shared component library.</p></div>
              <div><div className="font-semibold">Product Designer · Kora Labs <span className="font-normal text-[#6a6358]">2019 – 2022</span></div><p className="text-[#3b362f]">Designed a payments dashboard used daily by small-business owners.</p></div>
            </div>
          </section>
        </div>
        <aside className="space-y-[7%] text-[#3b362f]">
          <section><h4 className="uppercase tracking-[.16em] text-[.78em] font-semibold text-[#17130f]">Skills</h4><p className="mt-[3%]">Figma · Prototyping<br />User research<br />Design systems<br />Accessibility</p></section>
          <section><h4 className="uppercase tracking-[.16em] text-[.78em] font-semibold text-[#17130f]">Contact</h4><p className="mt-[3%]">Port Harcourt<br />name@example.com</p></section>
          <p className="text-[.8em] text-[#8a8174]">Sample CV · fictional details</p>
        </aside>
      </div>
    </div>
  );
}
