(() => {
  'use strict';

  function expected(size, interception, noise) {
    const mismatch = noise + (1 - 2 * noise) * interception / 4;
    return {
      classical: size * noise,
      quantum: size * mismatch,
      classicalAlert: 1 - (1 - noise) ** size,
      quantumAlert: 1 - (1 - mismatch) ** size
    };
  }

  // Only positions with matching sender/receiver bases enter the public check.
  function sample(size, interception, noise, random = Math.random) {
    return Array.from({length: size}, () => {
      const sent = Number(random() < 0.5);
      const senderBasis = Number(random() < 0.5);
      let received = sent;
      if (random() < interception) {
        const intermediateBasis = Number(random() < 0.5);
        if (senderBasis !== intermediateBasis) received = Number(random() < 0.5);
      }
      const channelFlip = Number(random() < noise);
      return {sent, classical: sent ^ channelFlip, quantum: received ^ channelFlip};
    });
  }

  function mount(root) {
    root.innerHTML = '<div class="pchannel"><header><h3>전송 도중 누군가 비트를 읽으면 흔적이 남을까요?</h3><p>보낸 사람과 받은 사람이 일부 비트를 공개해 대조합니다. 같은 비트를 알려진 기준으로 읽는 일반 통신과, 광자의 편광 기준을 두 가지로 바꾸는 BB84를 비교하세요.</p></header>' +
      '<div class="pc-inputs"><label>중간에서 읽는 비율<select data-pc="read"><option value="0">읽지 않음</option><option value=".5">절반 읽기</option><option selected value="1">전부 읽기</option></select></label>' +
      '<label>공개할 비트 수<select data-pc="size"><option>4</option><option selected>8</option><option>16</option></select></label>' +
      '<label>통신선 자체 오류율<select data-pc="noise"><option value="0">0% · 이상적 통신선</option><option value=".05">5% · 잡음 포함</option></select></label></div>' +
      '<div class="pc-methods"><article><h4>일반 비트 전송</h4><p>기준이 알려져 있어 값을 읽고 같은 신호를 전달할 수 있습니다.</p><strong data-pc="classic"></strong></article>' +
      '<article><h4>광자 편광으로 전송 · BB84</h4><p>중간에서 기준을 잘못 골라 읽으면 받는 사람이 다른 값을 얻을 수 있습니다.</p><strong data-pc="quantum"></strong></article></div>' +
      '<p data-pc="outlook" class="pc-outlook"></p><button type="button" class="next-button" data-pc="run">공개 표본 대조하기</button>' +
      '<div class="pc-result" data-pc="result" aria-live="polite"></div><details class="ref-notes"><summary>비교 조건과 해석</summary>' +
      '<p>두 방식 모두 같은 개수의 비트를 공개합니다. BB84에서는 송신·수신 기준이 일치한 자리만 남겨, 이상적으로 처음 보낸 광자의 약 절반을 사용할 수 있습니다. 공개한 비트는 키에서 제외합니다.</p>' +
      '<p>모든 비트를 가로채 임의의 기준으로 읽어 다시 보내면 기준을 틀릴 확률은 절반이고, 그때 수신값이 달라질 확률도 절반입니다. 통신선 자체에 잡음이 있으면 두 방식 모두 불일치가 생길 수 있습니다. 한 번의 표본만으로 원인을 단정할 수 없습니다. 실제 키 분배에는 인증된 공개 채널과 추가 검증이 필요합니다.</p>' +
      '<a class="source-link" href="https://doi.org/10.1016/j.tcs.2014.05.025" target="_blank" rel="noopener noreferrer">Bennett·Brassard의 광자 키 분배 제안</a></details></div>';
    const el = key => root.querySelector('[data-pc="' + key + '"]');
    const percent = value => (100 * value).toFixed(1) + '%';
    const options = () => ({size:Number(el('size').value), read:Number(el('read').value), noise:Number(el('noise').value)});
    let trial = null;
    function refresh(status) {
      const {size, read, noise} = options();
      const pred = expected(size, read, noise);
      const classical = pred.classical.toFixed(2);
      const quantum = pred.quantum.toFixed(2);
      el('classic').textContent = '예상 불일치 ' + classical + '개 / ' + size + '개';
      el('quantum').textContent = '예상 불일치 ' + quantum + '개 / ' + size + '개';
      el('outlook').textContent = '공개할 ' + size + '자리를 모으는 데 BB84는 이상적 조건에서 평균 ' + (2 * size) + '개의 광자를 보냅니다. 공개한 자리는 키에서 뺍니다. 한 자리라도 다를 확률은 일반 통신 ' + percent(pred.classicalAlert) + ', BB84 ' + percent(pred.quantumAlert) + '입니다. 예상 불일치 수는 여러 표본의 평균입니다.';
      const conditions = '공개 ' + size + '비트, 중간 확인 ' + percent(read) + ', 통신선 오류 ' + percent(noise) + '. ';
      let text = conditions + '예상 불일치는 일반 통신 ' + classical + '개, BB84 ' + quantum + '개입니다.';
      const out = el('result');
      if (trial) {
        const errors = key => trial.reduce((acc, bit) => acc + Number(bit[key] !== bit.sent), 0);
        const observation = '이번에 달라진 자리는 일반 통신 ' + errors('classical') + '개, BB84 ' + errors('quantum') + '개입니다.';
        const rows = [['보낸 값','sent'],['일반 수신','classical'],['BB84 수신','quantum']].map(([label,key]) => {
          const cells = trial.map((bit,i) => '<td' + (bit[key] !== bit.sent ? ' class="pc-error"' : '') + ' aria-label="' + (i + 1) + '번 자리, ' + bit[key] + (bit[key] !== bit.sent ? ', 불일치' : '') + '">' + bit[key] + (bit[key] !== bit.sent ? '<sup>×</sup>' : '') + '</td>').join('');
          return '<tr><th scope="row">' + label + '</th>' + cells + '</tr>';
        }).join('');
        out.innerHTML = '<strong>' + observation + '</strong><div class="pc-scroll" role="region" aria-label="자리별 전송·수신 비트" tabindex="0"><table><caption>× 표시는 보낸 값과 달라진 자리입니다.</caption><tbody>' + rows + '</tbody></table></div>';
        text += ' ' + observation;
      } else {
        out.textContent = '공개 표본을 대조하면 어느 자리의 값이 달라졌는지 볼 수 있습니다.';
      }
      if (status) root.dispatchEvent(new CustomEvent('labresult', {bubbles:true, detail:{status, channel:{size, read, noise}, label:trial ? '광자 통신 · 공개 표본 대조' : '광자 통신 · 예상 불일치', text}}));
    }
    root.addEventListener('change', () => { trial = null; refresh('preview'); });
    el('run').addEventListener('click', () => {
      const {size, read, noise} = options();
      trial = sample(size, read, noise);
      refresh('scored');
      root.dispatchEvent(new CustomEvent('labcomplete', {bubbles:true}));
    });
    refresh(false);
    return {activate:() => refresh('preview')};
  }
  window.QPlayPolarChannel = {mount, expected, sample};
})();
