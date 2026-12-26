/* Original sample pages written for this site. Every name, source, business and figure is invented.
   They are drawn in markup and sized from the page width, so they stay sharp as a thumbnail or full size. */

import s from './samples.module.css';

const thesis = (
  <div className={`${s.inner} ${s.serifPage}`}>
    <p className={s.running}>Mobile money and market traders</p>
    <h3 className={s.chapter}>Chapter Two<br />Literature Review</h3>
    <h4>2.1 Introduction</h4>
    <p className={s.indent}>This chapter examines what is already known about how small traders adopt mobile payments. It moves from the reasons for adoption to the obstacles, and ends with the gap this study addresses.</p>
    <h4>2.2 Why traders adopt</h4>
    <p className={s.indent}>Convenience is the reason most often given. Okafor (2021) found that traders valued not having to look for change, while Danjuma and Eze (2022) linked adoption to fear of theft. The two accounts are compatible: one describes the daily gain, the other the risk avoided.</p>
    <p className={s.indent}>Trust, however, shapes whether use continues. Where reversals were slow, traders returned to cash within months (Ibrahim, 2020). Adoption is therefore better read as a repeated decision than as a single event.</p>
    <h4>2.3 The gap</h4>
    <p className={s.indent}>Few studies follow the same traders over time. This study tracks one group for twelve months.</p>
    <p className={s.folio}>14</p>
  </div>
);

const results = (
  <div className={s.inner}>
    <p className={s.running}>Chapter Four: Results and discussion</p>
    <h3>4.3 Weekly tutoring and examination scores</h3>
    <p>An independent-samples t-test compared the scores of students who did and did not attend weekly tutoring.</p>
    <p className={s.tableTitle}>Table 4.3 Descriptive statistics</p>
    <table>
      <thead><tr><th>Group</th><th>n</th><th>Mean</th><th>SD</th></tr></thead>
      <tbody>
        <tr><td>Control</td><td>8</td><td>69.50</td><td>4.75</td></tr>
        <tr><td>Tutoring</td><td>8</td><td>77.25</td><td>5.12</td></tr>
      </tbody>
    </table>
    <div className={s.chart}>
      <div><i style={{ height: '77%' }} /><span>Control</span></div>
      <div><i style={{ height: '86%' }} /><span>Tutoring</span></div>
    </div>
    <p className={s.tableTitle}>Figure 4.1 Mean score by group</p>
    <p>Students who attended tutoring scored higher, <i>t</i>(14) = 3.14, <i>p</i> = .007, <i>d</i> = 1.57. The difference is large, but the groups are small and were not randomly assigned, so the result shows an association rather than proof of cause.</p>
  </div>
);

const essay = (
  <div className={`${s.inner} ${s.serifPage}`}>
    <h3 className={s.essayTitle}>The Last Ten Percent</h3>
    <p className={s.running}>An essay on finishing</p>
    <p className={s.dropcap}>Every project goes through the same quiet crisis. The research is done, the structure holds, the argument finally says what it was always meant to say, and then comes the last ten percent.</p>
    <p>It is the part nobody budgets for: reading the whole thing aloud, cutting the sentence you love because it only explains the one before it, checking that the third figure still matches the number in paragraph six.</p>
    <blockquote>Readers never see your effort. They see consistency.</blockquote>
    <p>It is tempting to call this stage polish. It is not. It is where a document stops being something you wrote and becomes something a stranger can trust.</p>
    <p>So I protect the last ten percent. I stop adding. I stop being clever. I read for what is missing, then for what is extra, and finally for what is merely mine.</p>
  </div>
);

const article = (
  <div className={s.inner}>
    <div className={s.banner}>
      <p>Home and money</p>
      <h3>Before you pay rent: seven things to check</h3>
    </div>
    <p className={s.standfirst}>A viewing lasts twenty minutes. The tenancy lasts a year. Use the twenty minutes well.</p>
    <h4>1. Turn on every tap</h4>
    <p>Weak pressure upstairs rarely fixes itself. Run the taps and flush the toilet at the same time.</p>
    <h4>2. Ask how power is billed</h4>
    <p>A shared meter can mean shared arguments. Find out whether the flat has its own.</p>
    <h4>3. Visit after rain</h4>
    <p>A dry street in January tells you little. Look for tide marks on walls and gates.</p>
    <h4>4. Get the total in writing</h4>
    <p>Rent is only one line. Ask for agency, legal and service charges before you agree.</p>
  </div>
);

const cv = (
  <div className={`${s.inner} ${s.cv}`}>
    <header>
      <h3>Amara Okeke</h3>
      <p>Programme Officer<br />Enugu · name@example.com</p>
    </header>
    <h4>Profile</h4>
    <p>Programme officer with six years in community health. Plans field work, keeps donors informed and turns monthly data into decisions.</p>
    <h4>Experience</h4>
    <p className={s.role}><b>Programme Officer, Brightpath Trust</b><span>2022 to now</span></p>
    <ul>
      <li>Coordinated 14 field volunteers across three districts.</li>
      <li>Raised on-time reporting from 62% to 95% in a year.</li>
      <li>Wrote the quarterly reports sent to two funders.</li>
    </ul>
    <p className={s.role}><b>Field Assistant, Unity Health Project</b><span>2019 to 2022</span></p>
    <ul>
      <li>Ran household surveys and checked entries for errors.</li>
      <li>Trained new enumerators on consent and record keeping.</li>
    </ul>
    <h4>Education</h4>
    <p className={s.role}><b>BSc Public Health, Sample University</b><span>2018</span></p>
    <h4>Skills</h4>
    <p>Monitoring and evaluation, SPSS, Excel, report writing, facilitation.</p>
  </div>
);

const ebook = (
  <div className={s.cover}>
    <p>A practical guide</p>
    <h3>The Small Shop Ledger</h3>
    <p className={s.subtitle}>Bookkeeping for your first year of trading</p>
    <ol>
      <li><span>Money in, money out</span><span>5</span></li>
      <li><span>Stock you can count</span><span>18</span></li>
      <li><span>Selling on credit</span><span>31</span></li>
      <li><span>Your month-end hour</span><span>44</span></li>
    </ol>
    <p className={s.author}>A sample eBook</p>
  </div>
);

export const SAMPLES = [
  { name: 'Thesis chapter', note: 'Literature review', page: thesis },
  { name: 'Data analysis', note: 'Results, table and chart', page: results },
  { name: 'Essay', note: 'Set for publication', page: essay },
  { name: 'Web article', note: 'Written to be found and read', page: article },
  { name: 'CV', note: 'Clear and scannable', page: cv },
  { name: 'eBook', note: 'Cover and contents', page: ebook },
];
