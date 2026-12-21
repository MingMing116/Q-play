(() => {
  'use strict';

  // Each row is <left flank, missing A, missing B, right flank> and its count.
  // The known answer belongs to a separate, synthetic masked individual.
  const cases = [
    {
      name: '표본 A', flanks: [0, 1], truth: 3,
      rows: [['0000',4], ['0011',5], ['0110',3], ['0111',4], ['1001',1], ['1011',3], ['1110',1]],
      lesson: '이웃만 보면 A·T가 한 표 앞섰습니다. 전체 표본의 빈도와 상관을 쓴 두 방법은 G·T를 골라 두 칸을 맞혔습니다.'
    },
    {
      name: '표본 B', flanks: [1, 0], truth: 0,
      rows: [['0000',3], ['0010',3], ['0101',1], ['1000',5], ['1001',1], ['1010',2], ['1101',5]],
      lesson: '이 표본은 이웃이 닮은 DNA의 다수와 같은 A·G입니다. 전체 표본에 점수를 매긴 고전 전수 비교와 회로는 A·T를 추천해 두 번째 자리를 놓쳤습니다.'
    },
    {
      name: '표본 C', flanks: [1, 1], truth: 0,
      rows: [['0000',1], ['0011',4], ['0110',2], ['0111',4], ['1001',5], ['1010',3], ['1011',1]],
      lesson: '이웃에서 가장 흔한 조합과 두 자리가 함께 나타나는 경향이 모두 A·G를 가리킵니다. 이 표본에서는 두 방법이 모두 맞혔습니다.'
    }
  ];
  const names = ['00','01','10','11'];
  const gamma = 1, beta = -0.44;
  const num = n => (Math.abs(n) < .0005 ? 0 : n).toFixed(3);
  const pct = p => (100 * p).toFixed(1) + '%';

  function compute(example, lambda) {
    const {rows, flanks} = example;
    const total = rows.reduce((s, row) => s + row[1], 0);
    const mean = Array.from({length:4}, (_, i) => rows.reduce((s, [seq, n]) => s + Number(seq[i]) * n, 0) / total);
    function r(i, j) {
      const both = rows.reduce((s, [seq, n]) => s + Number(seq[i]) * Number(seq[j]) * n, 0) / total;
      const scale = Math.sqrt(mean[i]*(1-mean[i])*mean[j]*(1-mean[j]));
      return scale ? (both - mean[i]*mean[j])/scale : 0;
    }
    const counts = [0,0,0,0];
    for (const [seq, n] of rows) {
      if (Number(seq[0]) === flanks[0] && Number(seq[3]) === flanks[1]) counts[parseInt(seq.slice(1,3),2)] += n;
    }
    const matches = counts.reduce((x,y) => x+y, 0);
    const fields = [1,2].map(i => ((2*mean[i]-1) + r(i,0)*(2*flanks[0]-1) + r(i,3)*(2*flanks[1]-1))/3);
    const rho = r(1,2);
    const candidates = names.map((bits, index) => {
      const a = 2*Number(bits[0])-1, b = 2*Number(bits[1])-1;
      const field = -fields[0]*a-fields[1]*b;
      const pair = -lambda*rho*a*b;
      return {field, pair, cost:field+pair, bits, count:counts[index]};
    });
    const costs = candidates.map(c => c.cost);
    return {total, matches, fields, rho, candidates, costs, baseline:counts.indexOf(Math.max(...counts)), optimal:costs.indexOf(Math.min(...costs))};
  }

  // KEGG osa:4339270, first coding exon on the forward strand of NC_089039.1.
  // Only the reference letters come from rice. Panel counts and alternate alleles are simulated.
  const rice = {sequence:'ATGGCGACCATCGCCGCTGCC', start:25309822, accession:'NC_089039.1'};
  function sampleMode(model, count, rng = Math.random) {
    let randomHits = 0, circuitHits = 0;
    for (let i=0; i<count; i++) {
      if (rng() < 1/model.candidates.length) randomHits++;
      if (rng() < model.circuitChoice.probability) circuitHits++;
    }
    return {randomHits, circuitHits};
  }

  const markers = [
    {offset:2, alt:'C'}, {offset:6, alt:'G'}, {offset:12, alt:'T'}, {offset:18, alt:'A'}
  ];
  const targets = markers.slice(1,3);
  const flankOffsets = [markers[0].offset, markers[3].offset];
  const number = n => n.toLocaleString('en-US');
  const letter = (locus, bit) => bit === '?' ? '?' : Number(bit) ? locus.alt : rice.sequence[locus.offset];
  const targetLetters = bits => targets.map((locus,i) => letter(locus,bits[i]));
  const pairName = bits => targetLetters(bits).join('·');

  function sampleSequence(flanks, bits) {
    const seq = [...rice.sequence];
    const allBits = [flanks[0], bits[0], bits[1], flanks[1]];
    markers.forEach((locus,i) => { seq[locus.offset] = letter(locus,allBits[i]); });
    return seq.join('');
  }

  function alignment(ex, freq, best, answer, tutorEnabled) {
    const rows = [
      ['실제 참조', rice.sequence, 'ref'],
      ['가린 표본', sampleSequence(ex.flanks,'??'), 'masked'],
      ['이웃 다수결', sampleSequence(ex.flanks,freq), 'classic'],
      ['양자 복원 모형', sampleSequence(ex.flanks,best), 'quantum']
    ];
    if (answer !== null) rows.push(['모의 정답',sampleSequence(ex.flanks,answer),'truth']);
    function row([label,seq,kind]) {
      const letters = [...seq].map((base,i) => {
        const t = targets.findIndex(locus => locus.offset === i);
        const css = t >= 0 ? 'dn-site' : (kind !== 'ref' && flankOffsets.includes(i) ? 'dn-flank' : '');
        const split = t >= 0 && (kind === 'classic' || kind === 'quantum') && freq[t] !== best[t];
        if (tutorEnabled && t >= 0 && (kind === 'quantum' || kind === 'classic')) {
          const position = t === 0 ? '첫 번째' : '두 번째';
          const question = `${label}이 ${position} 빈칸에 ${base}를 고른 이유는?`;
          return `<button type="button" class="${css} dn-ask-base${split ? ' dn-split' : ''}" data-tutor-locus="${t}" data-ask-site="${question}" aria-label="${question} 양자 챗봇에게 묻기">${base}</button>`;
        }
        return `<i aria-hidden="true" class="${css}${split ? ' dn-split' : ''}">${base}</i>`;
      }).join('');
      return `<div class="dn-seq-row" data-dn-row="${kind}"><b>${label}</b><div class="dn-seq">${letters}</div><span class="dn-sr">${seq}.</span></div>`;
    }
    const markersLine = [...rice.sequence].map((_,i) => `<i>${i === targets[0].offset ? '①' : i === targets[1].offset ? '②' : ''}</i>`).join('');
    const locusLabels = targets.map((t,i) => `${i === 0 ? '①' : '②'} ${t.offset+1}번째 (염색체 ${number(rice.start+t.offset)}번)`).join(' · ');
    const compare = targets.map((t,i) => {
      const a=letter(t,freq[i]), b=letter(t,best[i]);
      const result = a === b ? `두 방법 모두 <b>${a}</b>` : `이웃 <b>${a}</b> · 양자 복원 모형 <b>${b}</b>`;
      const tag = a === b ? '같은 예측' : '다른 예측';
      const score = answer === null ? '' : `<span class="dn-score">모의 정답 ${letter(t,answer[i])} · 이웃 ${freq[i] === answer[i] ? '맞음' : '틀림'}, 양자 복원 모형 ${best[i] === answer[i] ? '맞음' : '틀림'}</span>`;
      return `<div><strong>${i === 0 ? '①' : '②'} ${t.offset+1}번째 · ${tag}</strong><span>${result}</span>${score}</div>`;
    }).join('');
    return `<figure class="dn-alignment"><figcaption><h3>벼 DNA에서 어느 글자가 달라질까요?</h3>
      <p>첫 줄은 벼 품종 니폰바레의 실제 DNA 21글자입니다. 네모는 교육용 표본에서 가린 자리, 회색은 이미 읽은 이웃 염기입니다. ${freq === best ? '이 조건에서는 두 방법이 같은 염기를 골랐습니다.' : '두 예측이 갈리는 글자는 주황색 이중 테두리로 표시합니다.'}</p></figcaption>
      <div class="dn-scroll-seq" tabindex="0" role="group" aria-label="벼 염기서열 비교. ${locusLabels}">
        <div class="dn-seq-body"><div class="dn-seq-row dn-ruler" aria-hidden="true"><b>5′ → 3′</b><div class="dn-seq">${markersLine}</div></div>
        ${rows.map(row).join('')}</div></div>
      <p class="dn-coordinates">${locusLabels}${tutorEnabled ? ' · 예측 행의 네모난 글자를 누르면 양자 챗봇이 선택 근거를 설명해요.' : ''}</p>
      <div class="dn-contrasts">${compare}</div>
    </figure>`;
  }

  const style = `
    .dn-lab{--dn-ink:#1e2840;--dn-muted:#4a5670;--dn-blue:#304fc0;--dn-line:#d5dbec;color:var(--dn-ink);font-size:1rem;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere}
    .dn-lab *{box-sizing:border-box}.dn-lab h3,.dn-lab h4{margin:0 0 .32em;font-size:1.125rem;line-height:1.35;letter-spacing:-.035em}.dn-lab p{margin:.3rem 0 .65rem}.dn-lab button,.dn-lab select{font:inherit;color:inherit}.dn-lab button,.dn-lab summary{cursor:pointer}
    .dn-case{display:flex;align-items:center;flex-wrap:wrap;gap:.65rem;margin:0 0 1.15rem}.dn-case label{font-weight:700}.dn-case select{max-width:100%;min-height:44px;border:1px solid #9ba9cd;border-radius:8px;background-color:white;padding:.45rem 2.2rem .45rem .75rem}
    .dn-alignment{margin:0 0 1rem;padding:clamp(.7rem,2.2vw,1.4rem);border:1px solid var(--dn-line);border-radius:14px;background:#fafbff}
    .dn-alignment h3{font-size:clamp(1.13rem,2.2vw,1.4rem)}.dn-alignment figcaption p,.dn-coordinates{color:var(--dn-muted)}.dn-lab .dn-coordinates{margin:.6rem 0 .8rem;font-size:.86rem}
    .dn-scroll-seq{overflow-x:auto;padding:0 .15rem .15rem;outline-offset:2px}.dn-scroll-seq:focus-visible{outline:2px solid var(--dn-blue)}.dn-seq-body{min-width:28em}
    .dn-seq-row{display:grid;grid-template-columns:6em minmax(0,1fr);align-items:center;gap:.45rem;padding:.17rem 0}.dn-seq-row>b{font-size:.88rem}.dn-seq{display:grid;grid-template-columns:repeat(21,minmax(0,1fr));max-width:46em;min-width:0}
    .dn-seq :is(i,.dn-ask-base){font:600 clamp(.85rem,1.6vw,1.08rem)/1.65 ui-monospace,monospace;color:#4c5770;text-align:center;font-style:normal;border:1.5px solid transparent;border-radius:4px}
    .dn-seq .dn-site{background:#e7eaff;border-color:#6676c3;color:#243a98;font-weight:800}.dn-seq .dn-flank{background:#e9edf3;color:#323e55}
    .dn-seq .dn-split{border:3px double #96451f;background:#fff1e7;color:#713214}
    .dn-seq .dn-ask-base{display:grid;place-content:center;min-width:0;padding:0;min-height:24px}.dn-seq .dn-ask-base:hover{box-shadow:inset 0 0 0 1px currentColor}.dn-seq .dn-ask-base:focus-visible{position:relative;z-index:1;outline-offset:0}
    [data-dn-row="masked"] .dn-site{border-style:dashed;background:#fff2ea;color:#843d28}.dn-ruler{padding:0}.dn-ruler>b,.dn-ruler .dn-seq i{color:#464f94;font-size:.82rem}.dn-ruler .dn-seq i{line-height:1}.dn-seq-row[data-dn-row="truth"]{border-top:1px solid #b9c1e0;margin-top:.2rem}
    .dn-sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
    .dn-contrasts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}.dn-contrasts>div{border:1px solid var(--dn-line);border-radius:8px;padding:.5rem .65rem;background:#fff}
    .dn-contrasts strong,.dn-contrasts span{display:block}.dn-contrasts strong,.dn-score{font-size:.86rem;color:var(--dn-muted)}
    .dn-code{font:700 1.25rem/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums}
    .dn-methods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.dn-method{border:1px solid var(--dn-line);background:#fafbff;padding:.85rem 1rem;border-radius:12px}.dn-method:last-child{border-color:#b8c5f3;background:#f0f3ff}.dn-method h3{display:flex;gap:.45rem;align-items:baseline;justify-content:space-between}.dn-method p{font-size:.96rem;margin:0;color:var(--dn-muted)}.dn-code{display:inline-block;letter-spacing:.08em;padding:.2rem .5rem;border-radius:6px;background:#fff;border:1px solid var(--dn-line);white-space:nowrap}.dn-method:last-child .dn-code{color:var(--dn-blue);border-color:#b6c4f0}
    .dn-focus{padding:clamp(.95rem,3vw,1.5rem);margin:1rem 0;border-radius:14px;background:#f4f6ff;border:1px solid #c4cef4}.dn-focus h3{font-size:clamp(1.15rem,2.2vw,1.45rem);color:#1d337f}
    .dn-chart{display:grid;grid-template-columns:minmax(6em,auto) 1fr auto;gap:.5rem .8rem;align-items:center;margin:1rem 0}.dn-chart .dn-num{font-size:1.2rem;text-align:right;font-weight:750;font-variant-numeric:tabular-nums;line-height:1}.dn-trackbar{display:block;background:#e1e5f3;border-radius:99px;height:.75rem;overflow:hidden}.dn-trackbar>i{display:block;height:100%;background:#75819c;border-radius:99px}.dn-qnum{color:#2a46b7}.dn-qbar>i{background:#405be3}
    .dn-actions{display:flex;gap:.7rem;align-items:center;flex-wrap:wrap;margin-top:.75rem}.dn-btn,.dn-knob{border:1px solid #8f9fc5;color:#22396e!important;background:white;border-radius:8px;padding:.5rem .85rem;min-height:42px;font-weight:650!important}.dn-primary,.dn-knob[aria-pressed=true]{background:#314cbc;color:white!important;border-color:#314cbc}.dn-btn:hover,.dn-knob:hover{filter:brightness(.96)}.dn-lab :is(button,select,summary):focus-visible{outline:3px solid #de7647;outline-offset:3px}
    .dn-stats{color:#32416a;font-size:.95rem;font-variant-numeric:tabular-nums}.dn-stats:empty{display:none}.dn-outcome{margin:1rem 0}.dn-truth{background:#fff6ee;color:#58311f;border-left:4px solid #d7814c;border-radius:7px;padding:.8rem 1rem}.dn-truth p{margin:0}
    .dn-details{border-top:1px solid var(--dn-line);margin:0;padding:.3rem 0;color:var(--dn-muted)}.dn-details summary{color:var(--dn-ink);font-weight:700;padding:.55rem 0;min-height:42px}.dn-details[open]{padding-bottom:.8rem}.dn-details[open]>summary{margin-bottom:.4rem}.dn-details h4{margin-top:1rem}.dn-details a{color:var(--dn-blue);text-decoration:underline;text-underline-offset:3px}
    .dn-scroll{overflow-x:auto}.dn-table{width:100%;border-collapse:collapse;font-size:.93rem;font-variant-numeric:tabular-nums;margin:.5rem 0}.dn-table th,.dn-table td{padding:.45rem .3rem;border-bottom:1px solid var(--dn-line);text-align:center}.dn-table th{color:#343f5c}.dn-table th[scope=row]{text-align:left}.dn-match{background:#f1f4ff}.dn-small{font-size:.9rem;color:var(--dn-muted)}
    @media(max-width:650px){.dn-seq-body{min-width:16.4rem}.dn-seq-row{grid-template-columns:1fr;gap:0}.dn-ruler{align-items:end}.dn-seq :is(i,.dn-ask-base){font-size:.87rem;line-height:1.35;border-width:1px}.dn-seq .dn-split{border-width:3px}.dn-contrasts{grid-template-columns:1fr}.dn-methods{grid-template-columns:1fr}.dn-chart{gap:.55rem}.dn-chart .dn-num{font-size:1.05rem}.dn-table{font-size:.88rem}}
  `;

  window.Labs = window.Labs || {};
  window.Labs.dna = function mountDna(root) {
    let selected = 0, lambda = 1, revealed = false, completionSent = false;
    let draws = 0, randomHits = 0, circuitHits = 0;

    const display = document.createElement('div');
    root.append(display);
    const tutorEnabled = Boolean(window.QPlayTutor && window.QPlayDnaTutor);
    let tutor, model, updateDraws, revision = 0;

    function calculate(coupling) {
      const result = compute(cases[selected], coupling);
      const probabilities = window.QPlaySim.qaoa(result.costs, gamma, beta);
      const candidates = result.candidates.map((c,i) => ({
        ...c, name:pairName(c.bits), letters:targetLetters(c.bits), probability:probabilities[i]
      }));
      const circuitChoice = candidates.reduce((best,candidate) => candidate.probability > best.probability ? candidate : best);
      return {...result, candidates, baseline:candidates[result.baseline], optimal:candidates[result.optimal], circuitChoice};
    }

    function state() {
      const ex = cases[selected];
      return {...model, name:ex.name, revision, lambda, draws, randomHits, circuitHits,
        truth:revealed ? model.candidates[ex.truth] : null};
    }

    function select(next) {
      if (selected === next) return;
      selected = next; lambda = 1; revealed = false; revision++;
      resetDraws(); render('[data-select]');
    }

    function setCoupling(next) {
      if (lambda === next) return;
      lambda = next; revision++; resetDraws(); render('[data-lam="' + next + '"]');
    }

    function reveal() {
      if (revealed) return;
      revealed = true; render('[data-reveal-result]');
      if (!completionSent) {
        completionSent = true; root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      }
    }

    function draw(n) {
      const sampled = sampleMode(model, n);
      randomHits += sampled.randomHits;
      circuitHits += sampled.circuitHits;
      draws += n; updateDraws(); tutor?.refresh();
    }

    function resetDraws() { draws = 0; randomHits = 0; circuitHits = 0; }

    function render(focusOn) {
      const open = new Set([...display.querySelectorAll('details[open]')].map(d => d.dataset.section));
      const ex = cases[selected];
      model = calculate(lambda);
      const best = model.circuitChoice, freq = model.baseline, exact = model.optimal;
      const hitP = best.probability, target = best.bits, actual = names[ex.truth];
      const correct = candidate => [...candidate.bits].filter((bit,i) => bit === actual[i]).length;
      const methods = [['고전 · 이웃 다수결',freq],['고전 · 네 점수 전수 비교',exact],['양자 · 회로 최빈 후보',best]];
      const scoreText = methods.map(([label,candidate]) => label+' '+candidate.name+(revealed ? ' '+correct(candidate)+'/2칸' : '')).join(', ');
      const comparison = `${lambda ? '두 자리 사이의 결합 점수 켬' : '두 자리 사이의 결합 점수 끔'}. ${scoreText}. ${revealed ? '숨겨 둔 모의 정답은 '+pairName(actual)+'입니다.' : '같은 표본의 두 빈칸을 공개하면 채점합니다.'} ${exact.bits === best.bits ? '같은 점수로 계산한 전수 비교와 회로의 최빈 예측이 일치합니다.' : '회로의 최빈 후보가 전수 비교의 최저점과 다릅니다.'}`;
      const options = cases.map((x,i) => `<option value="${i}" ${selected===i?'selected':''}>${x.name}</option>`).join('');
      const rawPanel = ex.rows.map(([seq,n]) => {
        const hit = Number(seq[0])===ex.flanks[0] && Number(seq[3])===ex.flanks[1];
        return `<tr class="${hit?'dn-match':''}"><td>${seq[0]}</td><td>${seq.slice(1,3)}</td><td>${seq[3]}</td><td>${n}개</td><td>${hit?'일치':'–'}</td></tr>`;
      }).join('');
      const rows = model.candidates.map(c => `<tr><th scope="row">${c.bits}</th><td>${c.count}/${model.matches}</td><td>${num(c.field)}</td><td>${num(c.pair)}</td><td>${num(c.cost)}</td><td>${pct(c.probability)}</td></tr>`).join('');
      const observedChange = hitP > .2505 ? `이 조건에서 이 조합이 무작위보다 약 ${(hitP/.25).toFixed(1)}배 자주 나옵니다.` : hitP < .2495 ? `이 조건에서 이 조합이 무작위보다 드물게 나옵니다.` : `두 방식에서 이 조합이 비슷하게 나옵니다.`;
      const visible = key => open.has(key) ? 'open' : '';
      const outcome = lambda ? ex.lesson : `두 자리 사이의 단서를 끈 조건에서, 이웃 다수결은 ${pairName(freq.bits)}, 양자 복원 모형은 ${pairName(target)}를 골랐습니다. 위 표에서 모의 정답과 자리별로 비교해 보세요.`;
      const sampling = () => draws ? `각각 ${draws}번 중 ${pairName(target)} 조합이 나온 횟수 · 무작위 ${randomHits}회(${pct(randomHits/draws)}), 양자 회로 ${circuitHits}회(${pct(circuitHits/draws)})` : '';
      const recap = () => {
        const resultText = `${ex.name} · ${comparison} 7·13번째를 이웃 다수결은 ${pairName(freq.bits)}(${freq.bits}), 양자 복원 모형은 ${pairName(target)}(${target})로 예측했습니다. 회로가 이 후보를 뽑을 이론 확률은 ${pct(hitP)}입니다.${draws ? ' '+sampling()+'.' : ''}${revealed ? ' 모의 정답은 '+pairName(actual)+'('+actual+')입니다.' : ''}`;
        root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{label:'벼 5번 염색체의 두 자리 · 교육용 표본',text:resultText}}));
      };
      display.innerHTML = `<style>${style}</style><div class="dn-lab">
        <div class="dn-case"><label for="dn-example">비교할 모의 표본</label><select id="dn-example" data-select>${options}</select></div>
        <section class="dn-focus" data-dn-comparison><h3>어느 방법이 숨긴 두 염기를 복원할까요?</h3>
          <p>같은 표에서 이웃 다수결은 양끝이 일치하는 행만 모아 가운데 두 염기의 조합을 셉니다. 나머지 두 방법은 전체 행의 자리별 빈도와 상관으로 네 후보에 점수를 매깁니다. 고전 전수 비교는 최저점, 회로는 가장 자주 나올 후보를 제출합니다.</p>
          <div class="dn-actions" role="group" aria-label="두 자리 사이의 결합"><button type="button" class="dn-knob" data-lam="0" aria-pressed="${lambda===0}">두 빈칸의 연관 끄기</button><button type="button" class="dn-knob" data-lam="1" aria-pressed="${lambda===1}">두 빈칸의 연관 켜기</button></div>
          <div class="dn-scroll"><table class="dn-table"><thead><tr><th scope="col">방법</th><th scope="col">예측 염기</th><th scope="col">맞힌 칸</th></tr></thead><tbody>${methods.map(([label,candidate])=>`<tr><th scope="row">${label}</th><td><b>${candidate.name}</b></td><td>${revealed ? correct(candidate)+' / 2' : '채점 전'}</td></tr>`).join('')}</tbody></table></div>
          <div class="dn-outcome">${revealed ? `<div class="dn-truth" role="status" tabindex="-1" data-reveal-result><strong>모의 정답 ${pairName(actual)} · ${actual}</strong><p>${outcome}</p></div>` : '<button type="button" class="dn-btn dn-primary" data-reveal>가려 둔 정답 공개</button>'}</div>
          <p class="dn-small">이 세 표본에서 두 자리의 결합 점수를 켜고 끈 여섯 조건 모두 전수 최적과 회로 최빈 후보가 같습니다. 표에서 제출한 회로 최빈값은 이상적 분포로 구했습니다. 아래에서 회로를 한 번씩 뽑으면 다른 후보도 나옵니다.</p>
        </section>
        ${alignment(ex,freq.bits,target,revealed ? actual : null,tutorEnabled)}
        <details class="dn-details" data-section="sampling" ${visible('sampling')}><summary>회로에서 이 후보가 나오는 횟수 살펴보기</summary>
        <section class="dn-focus"><h3>양자 회로를 쓰면 ${pairName(target)}가 얼마나 자주 나올까요?</h3><p>네 후보를 똑같이 뽑을 때와, DNA 단서에 맞춰 후보가 나올 확률을 바꿨을 때를 비교하세요.</p>
          <div class="dn-chart" role="group" aria-label="후보 ${pairName(target)}의 이론 확률"><span>무작위 추출</span><span class="dn-trackbar" aria-hidden="true"><i style="width:25%"></i></span><strong class="dn-num">25%</strong>
            <span class="dn-qnum">양자 회로</span><span class="dn-trackbar dn-qbar" aria-hidden="true"><i style="width:${100*hitP}%"></i></span><strong class="dn-num dn-qnum">${pct(hitP)}</strong></div>
          <p class="dn-small"><strong>${observedChange}</strong> 교육용 표본의 두 염기를 맞혔는지는 정답을 열어 확인하세요.</p>
          <div class="dn-actions"><button type="button" class="dn-btn" data-sample>각 방식으로 20번 뽑기</button><span class="dn-stats" data-draws role="status">${sampling()}</span></div>
        </section>
        </details>
        <details class="dn-details" data-section="source" ${visible('source')}><summary>참고사항 · 실제 서열의 출처와 모의 표본</summary>
          <p>벼(Oryza sativa Japonica Group, 니폰바레) 5번 염색체 참조 서열 ${rice.accession}, ${number(rice.start)}–${number(rice.start+rice.sequence.length-1)}번입니다. 좌표는 1부터 세며 양끝을 포함합니다. 정방향으로 표시했습니다.</p>
          <p>표본과 대체 염기는 이 체험을 위해 만들었습니다. 7번째는 A(0)와 G(1), 13번째는 G(0)와 T(1)로 계산합니다. 양쪽 단서로 쓰는 3번째와 19번째의 참조 염기는 모두 G(0)이고, 대체 염기(1)는 각각 C와 A입니다. 나머지 자리에는 실제 참조 서열을 그대로 표시합니다.</p>
          <p><a href="https://www.ncbi.nlm.nih.gov/nuccore/NC_089039.1?from=25309822&amp;to=25309842" target="_blank" rel="noopener noreferrer">NCBI 염색체 구간</a> · <a href="https://www.ncbi.nlm.nih.gov/gene/4339270" target="_blank" rel="noopener noreferrer">NCBI 유전자 기록</a> · <a href="https://www.kegg.jp/entry/osa:4339270" target="_blank" rel="noopener noreferrer">KEGG 염기서열</a></p></details>
        <details class="dn-details" data-section="rice" ${visible('rice')}><summary>실제 벼 연구에서 두 오류는 어떻게 달라졌을까요?</summary>
          <p>벼 100자원에서 연구진이 제안한 복원 모형은 <strong>변이가 없는 자리에 있다고 잘못 표시한 비율</strong>이 더 낮았습니다. 실제 희귀 변이 보유자를 찾아낸 비율은 비교 방법인 Beagle이 더 높았습니다.</p>
          <div class="dn-scroll"><table class="dn-table"><thead><tr><th scope="col">희귀 변이 판정</th><th scope="col">연구진의 복원 모형</th><th scope="col">Beagle</th></tr></thead><tbody><tr><th scope="row">없는 변이를 있다고 표시</th><td>0.038%</td><td>0.223%</td></tr><tr><th scope="row">실제 보유자를 찾아냄</th><td>0.54%</td><td>2.52%</td></tr></tbody></table></div>
          <p class="dn-small">이 수치는 고전 계산으로 평가한 연구 결과입니다. 별도의 작은 문제는 실제 IBM Fez 양자 장비에서도 풀었습니다. <a target="_blank" rel="noopener noreferrer" href="https://doi.org/10.64898/2026.09.26.754587">벼 유전형 복원 연구 원문 (프리프린트)</a></p></details>
        <details class="dn-details" data-section="costs" ${visible('costs')}><summary>참고사항 · 계산 원리와 수식</summary>
          <p>체험의 다수결은 이웃이 같은 하플로타입의 빈도를 사용합니다. 연구에서 비교한 Beagle 5.4는 더 복잡한 통계 모형을 사용합니다. 회로는 후보의 에너지를 위상에 반영해 여러 후보가 나올 확률을 조절합니다. 최빈 후보를 가장 유력한 예측으로 채점합니다. 네 후보의 점수를 모두 계산하면 고전 컴퓨터로도 같은 최저점을 찾을 수 있습니다.</p>
          <div class="dn-scroll"><table class="dn-table"><thead><tr><th>후보</th><th>이웃 득표</th><th>자리 비용</th><th>결합 비용</th><th>에너지</th><th>회로 확률</th></tr></thead><tbody>${rows}</tbody></table></div>
          <p>Ising 에너지 <code>E = −hA·sA − hB·sB − λ·rAB·sA·sB</code>에서 0은 s=−1, 1은 s=+1입니다. 현재 hA=${num(model.fields[0])}, hB=${num(model.fields[1])}, rAB=${num(model.rho)}, λ=${lambda}입니다.</p>
          <p>각 h는 자리별 변이 빈도(2p−1)와 좌우 이웃 상관에 관측 부호를 곱한 값을 평균한 교육용 계수입니다. 브라우저의 이상적 2큐비트 QAOA 회로는 각 후보의 에너지로 위상을 조절한 뒤 진폭을 섞습니다. 한 층을 쓰고, γ=1과 β=−0.44라디안으로 고정했습니다.</p></details>
        <details class="dn-details" data-section="panel" ${visible('panel')}><summary>참고사항 · 두 방법에 준 DNA 자료</summary><p>양끝이 맞는 줄은 이웃 다수결에, 전체 줄은 자리별 빈도와 상관 계산에 사용합니다. 정답은 별도의 모의 표본에 보관했습니다.</p>
          <div class="dn-scroll"><table class="dn-table"><thead><tr><th>왼쪽</th><th>가운데 두 자리</th><th>오른쪽</th><th>DNA 수</th><th>양끝</th></tr></thead><tbody>${rawPanel}</tbody></table></div></details></div>`;
      display.querySelector('[data-select]').addEventListener('change', event => select(Number(event.target.value)));
      for (const button of display.querySelectorAll('[data-lam]')) {
        button.addEventListener('click', () => setCoupling(Number(button.dataset.lam)));
      }
      for (const button of display.querySelectorAll('[data-ask-site]')) {
        button.addEventListener('click', () => tutor?.ask(button.dataset.askSite));
      }
      updateDraws = () => { display.querySelector('[data-draws]').textContent = sampling(); recap(); };
      display.querySelector('[data-sample]').addEventListener('click', () => draw(20));
      display.querySelector('[data-reveal]')?.addEventListener('click', reveal);
      recap(); tutor?.refresh();
      if (focusOn) display.querySelector(focusOn)?.focus({preventScroll:true});
    }
    render();
    if (tutorEnabled) {
      tutor = window.QPlayTutor.mount(root, window.QPlayDnaTutor.create(state, {alternative:calculate, select, setCoupling, reveal, draw}));
    }
  };
})();
