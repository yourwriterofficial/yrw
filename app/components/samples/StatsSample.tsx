/* Worked example on illustrative data. All figures were computed from the two score lists below. */

const CONTROL = [62, 71, 68, 74, 65, 70, 77, 69];
const TUTORING = [72, 78, 75, 83, 70, 79, 85, 76];

const th = 'text-left text-[11px] uppercase tracking-widest text-[#6a6358] font-semibold py-2 pr-4';
const td = 'py-2 pr-4 border-t border-[#1a1612]/10';

export default function StatsSample() {
  // Mean bars with +/-1 SD whiskers
  const scale = (v: number) => 20 + ((v - 55) / (90 - 55)) * 260;
  const bars = [
    { label: 'Control', m: 69.5, sd: 4.75, color: '#a89f8c' },
    { label: 'Tutoring', m: 77.25, sd: 5.12, color: '#0f4a3a' },
  ];

  return (
    <article className="paper-sheet rounded-sm p-8 sm:p-12">
      <p className="text-xs uppercase tracking-[0.24em] text-[#0f4a3a] font-semibold">Statistics · Worked example</p>
      <h3 className="serif mt-3 text-3xl sm:text-4xl font-semibold leading-tight">Does weekly tutoring raise exam scores?</h3>
      <p className="mt-3 text-sm text-[#6a6358]">Illustrative data. Independent-samples t-test, two groups of 8 students.</p>

      <div className="mt-8 grid lg:grid-cols-2 gap-8">
        <div>
          <h4 className={th}>Descriptive statistics</h4>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Group</th><th className={th}>n</th><th className={th}>Mean</th><th className={th}>SD</th></tr></thead>
            <tbody>
              <tr><td className={td}>Control</td><td className={td}>8</td><td className={td}>69.50</td><td className={td}>4.75</td></tr>
              <tr><td className={td}>Tutoring</td><td className={td}>8</td><td className={td}>77.25</td><td className={td}>5.12</td></tr>
            </tbody>
          </table>

          <h4 className={`${th} mt-6`}>Raw scores</h4>
          <p className="text-sm text-[#3b362f] font-mono leading-relaxed">
            Control: {CONTROL.join(', ')}<br />Tutoring: {TUTORING.join(', ')}
          </p>
        </div>

        <figure>
          <svg viewBox="0 0 300 200" className="w-full" role="img" aria-label="Bar chart of mean exam score by group with standard deviation whiskers">
            <line x1="20" y1="170" x2="290" y2="170" stroke="#1a1612" strokeOpacity=".25" />
            {[60, 70, 80, 90].map((v) => (
              <g key={v}>
                <line x1={scale(v)} y1="30" x2={scale(v)} y2="170" stroke="#1a1612" strokeOpacity=".08" />
                <text x={scale(v)} y="188" fontSize="9" textAnchor="middle" fill="#6a6358">{v}</text>
              </g>
            ))}
            {bars.map((b, i) => {
              const y = 50 + i * 55;
              return (
                <g key={b.label}>
                  <text x="20" y={y - 8} fontSize="10" fill="#3b362f">{b.label}</text>
                  <rect x="20" y={y} width={scale(b.m) - 20} height="26" rx="3" fill={b.color} />
                  <line x1={scale(b.m - b.sd)} y1={y + 13} x2={scale(b.m + b.sd)} y2={y + 13} stroke="#17130f" strokeWidth="1.5" />
                  <line x1={scale(b.m - b.sd)} y1={y + 7} x2={scale(b.m - b.sd)} y2={y + 19} stroke="#17130f" strokeWidth="1.5" />
                  <line x1={scale(b.m + b.sd)} y1={y + 7} x2={scale(b.m + b.sd)} y2={y + 19} stroke="#17130f" strokeWidth="1.5" />
                  <text x={28} y={y + 17} fontSize="10" textAnchor="start" fill="#fff" fontWeight="600">{b.m.toFixed(2)}</text>
                </g>
              );
            })}
          </svg>
          <figcaption className="text-xs text-[#6a6358]">Mean exam score (%) with ±1 SD. Equal variances assumed (SD ratio 1.08).</figcaption>
        </figure>
      </div>

      <div className="mt-8 grid sm:grid-cols-4 gap-px bg-[#1a1612]/12 border border-[#1a1612]/12 rounded-lg overflow-hidden">
        {[
          ['t(14)', '3.14'],
          ['p', '.007'],
          ["Cohen's d", '1.57'],
          ['95% CI of difference', '[2.45, 13.05]'],
        ].map(([k, v]) => (
          <div key={k} className="bg-white p-4">
            <div className="text-[11px] uppercase tracking-widest text-[#6a6358]">{k}</div>
            <div className="serif text-2xl mt-1 text-[#0f4a3a]">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg bg-[#f5f0e6] p-5">
        <div className="text-[11px] uppercase tracking-widest text-[#6a6358] font-semibold">Written up in APA style</div>
        <p className="mt-2 text-[15px] leading-relaxed text-[#2a251f]">
          An independent-samples <em>t</em>-test showed that students in the tutoring group (<em>M</em> = 77.25, <em>SD</em> = 5.12)
          scored significantly higher than those in the control group (<em>M</em> = 69.50, <em>SD</em> = 4.75),
          <em> t</em>(14) = 3.14, <em>p</em> = .007, <em>d</em> = 1.57, 95% CI [2.45, 13.05]. The mean difference was 7.75 points.
        </p>
      </div>
    </article>
  );
}
