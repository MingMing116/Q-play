/* Language and instrument help for the two-source mission. Answers refer to the ideal sources actually used by the game. */
(() => {
  'use strict';

  const ids = [
    ['goal', '양자 감식반은 무엇을 알아보는 체험인가요?', '양자 감식반에 관해 소개해줘|양자감식반 설명해줘|양자 감식반에 대해 알려줘|Can you explain quantum forensics in simple terms?|두 상자의 정체가 뭐죠?|이 사건에서 뭘 찾아야 해요?|양자 탐정은 무슨 게임이에요?|양자 수사대가 뭔가요?|두 상자 실험의 목표는?|What is quantum forensics?|What do the mystery boxes do?|What am I investigating?', 'A와 B 중 하나는 매번 같은 플러스 중첩 상태를 보내고, 다른 하나는 0 또는 1을 무작위로 골라 보냅니다. 두 상자 모두 처음 눈금에서는 동전처럼 보입니다. 고리의 방향을 바꿔 신호를 모은 다음, 어느 상자가 중첩을 준비했는지 증거와 함께 판정하는 체험입니다.', 'start,difference'],
    ['start', '감식반에서 처음엔 무엇부터 하면 돼요?', '양자감식반 사용법 알려줘|감식반 도와줘|양자 감식반 가이드|What are the rules of the detective game?|양자감식반 하는 법|처음인데 뭐 해야 돼요?|이 게임 어떻게 해?|감식반 진행 순서가 뭐예요?|How do I play quantum detective?|Walk me through the two-box game|How do I get started?', '① A나 B 상자를 중앙에 끌어 놓거나 ‘상자 장착’ 버튼을 누르세요. ② 고리를 돌려 측정할 각도를 정하고 스캔을 길게 누르세요. ③ 수첩에서 상자·각도·신호 세 칸을 함께 읽으세요. 첫 신호부터 판정을 쓸 수 있고, 두 상자를 합쳐 여섯 번까지 검사할 수 있습니다.', 'controls,strategy'],
    ['story', '감식반이 실제 경찰 수사를 하는 건가요?', '감식이라는 이름은 왜 붙었죠?|범인이 있는 건가요?|범인은 누구예요?|CSI나 범죄수사와 관련 있어요?|Is this a crime scene?|Is there a culprit?|Is this real police forensics?', '여기서 감식할 대상은 서로 다른 방식으로 큐비트를 준비하는 두 상자입니다. 수사에서 단서를 대조하듯, 측정 각도와 신호를 수첩에 모아 어느 준비 방식이 기록과 맞는지 판단해요.', 'goal,notebook'],
    ['source', '플러스 상태와 무작위 상자는 어떻게 다른가요?', '두 상자가 똑같이 0과 1 반반 아닌가요?|혼합과 중첩 차이가 뭐죠?|플러스 상자는 뭘 보내요?|무작위 상자에 무엇이 들어 있어요?|How is a superposition different from a mixture?|What do the two sources prepare?|Are both boxes just random bits?', '중첩 상자는 매번 0과 1 성분 사이의 위상 관계가 일정한 같은 플러스 상태를 준비합니다. 무작위 상자는 매번 0 상태 또는 1 상태 중 하나만 반반으로 골라 준비해요. Z축 기록은 둘 다 반반이지만 X축에서는 그 준비 방식의 차이가 드러납니다.', 'z,x'],
    ['z', 'Z축으로 읽으면 왜 둘 다 반반인가요?', '0도에서는 두 상자를 못 구별하나요?|기본 방향에서 계속 읽으면 어떻게 돼?|Z만으로 알 수 있어요?|Why do both boxes look random on Z?|Can enough Z readings tell them apart?', 'Z축은 0과 1을 구별하는 눈금입니다. 플러스 상태는 이 눈금에서 0과 1로 반반 나오고, 다른 상자는 애초에 0과 1을 반반 준비합니다. 그래서 Z축 기록만 있다면 횟수를 늘려도 두 가설은 그 기록에 똑같은 확률을 줍니다.', 'x,advantage'],
    ['x', 'X축으로 고리를 돌리면 무엇이 달라지나요?', '왜 X축을 써요?|왜 플러스만 나와요?|90도는 어떤 뜻이에요?|What changes when I turn to the X basis?|Why does the plus state always give plus along X?', '90°의 X축은 플러스 상태와 마이너스 상태를 구분하는 눈금입니다. 중첩 상자는 이미 플러스 상태를 준비했으므로 여기선 +만 나옵니다. 0이나 1을 골라 보낸 상자는 여전히 +와 −가 반반입니다. 따라서 같은 + 신호라도 − 신호와는 증거의 강도가 달라요.', 'minus,plus'],
    ['sign', '수첩의 플러스와 마이너스는 무슨 뜻이에요?', '플러스가 무조건 0인가요?|더하기 빼기 표시가 점수인가요?|0과 1인데 왜 +와 -?|What do the plus and minus signs mean?|Is a minus a wrong answer?', '＋와 −는 선택한 축에서 나온 두 검출 결과입니다. 0°(Z)에서는 ＋가 0, −가 1입니다. 90°(X)에서는 같은 기호가 X축의 플러스 상태와 마이너스 상태를 가리킵니다. 기호만 보지 말고 같은 행의 각도도 같이 읽어 보세요.', 'z,x'],
    ['minus', '마이너스가 나오면 어느 상자를 배제할 수 있나요?', 'X축에서 마이너스가 나왔어요|감식반 X-가 결정적이라는 이유는?|음수 신호면 바로 범인을 아나요?|Why is a minus decisive?|What if I get a negative signal?|Can a superposition box give a minus?', '먼저 각도를 확인하세요. 이 게임에서 정확히 X축(90°)의 −는 플러스 중첩 상자에서는 나올 수 없습니다. 그 신호를 낸 상자가 무작위이고 다른 상자가 중첩이라는 결정적인 단서예요. 0°나 45°에서 본 −는 두 상자 모두 낼 수 있습니다.', 'tilt,plus'],
    ['plus', 'X축에서 플러스가 한 번 나오면 확정인가요?', '양수 한 번에 알 수 있어요?|플러스 하나면 중첩인가요?|Only got a plus on X, is that proof?|Does a positive reading identify the box?', 'X축의 +는 플러스 중첩 상자에서 항상 나오지만 무작위 상자에서도 절반의 확률로 나옵니다. 그래서 한 번의 +는 중첩 쪽에 무게를 더할 뿐입니다. 다른 단서 없이 동등하게 시작했다면 한 상자의 X축 + 한 번 뒤 그 상자가 중첩일 확률은 2/3입니다.', 'streak,minus'],
    ['streak', '같은 상자에서 플러스만 연속으로 나오면요?', 'X에서 6번 모두 +가 나왔어요|계속 플러스만 떠요|마이너스가 한 번도 안 나왔어요|What if I get six pluses in a row?|All positive readings from one box|Nothing but plus at X', '각도를 먼저 확인하세요. 같은 상자를 X축에서 여섯 번 읽었다면, 중첩 상자는 매번 +이고 무작위 상자도 64번 중 한 번꼴로 여섯 번 모두 +가 나옵니다. 두 배치가 처음에 반반이고 그 여섯 번만 증거라면, 그 상자가 중첩일 확률은 64/65(약 98.5%)입니다. 여러 상자나 다른 각도를 섞은 기록에는 이 수치를 그대로 적용할 수 없어요.', 'posterior,minus'],
    ['angle', '45도에서는 각 상자의 신호 확률이 얼마인가요?', '고리를 30도로 놓으면 어떻게 되나요?|각도별 검출 확률 알려줘|89도에서도 마이너스가 나오나요?|What is the probability at 45 degrees?|At 30° which signals can each source produce?|What about 89 degrees?', angleAnswer, 'minus,tilt'],
    ['tilt', '고리를 돌린다는 게 무슨 뜻이에요?', '각도를 바꾸면 상자도 달라지나요?|측정 기준이 뭐죠?|왜 고리를 움직여요?|What does the ring angle change?|Are we changing the source or the measurement?|What is the measurement basis?', '고리는 큐비트에 어떤 질문을 할지 정하는 측정 축입니다. 0°에서는 0과 1 중 어느 쪽인지 읽고, 90°에서는 플러스와 마이너스 중 어느 쪽인지 읽어요. 각도를 중간에 두면 두 기준 사이를 잇는 방향으로 읽습니다. 상자 속 준비 방식은 한 사건 내내 같습니다.', 'angle,x'],
    ['phase', '간섭과 위상이 상자를 구분하는 데 왜 중요한가요?', '위상이 일정하다는 게 무슨 말인가요?|중첩의 간섭을 어떻게 보죠?|두 성분이 X에서 왜 더해져요?|What role does phase play?|Where does interference occur in the boxes?', '플러스 상태의 0 성분과 1 성분에는 일정한 위상 관계가 있습니다. X축으로 읽을 때 두 성분은 + 결과 쪽에서는 같은 방향으로 더해지고 − 결과 쪽에서는 상쇄됩니다. 무작위 상자의 0과 1은 서로 다른 시행에서 따로 준비되므로 그 사이에 이런 간섭이 생기지 않습니다.', 'source,x'],
    ['advantage', '감식반에서 양자를 쓰면 고전 방식보다 무엇이 좋아요?', '양자 원리를 쓰는 이유가 뭐예요?|동전 던지기와 무슨 차이예요?|속도가 빨라지나요?|이 체험이 보여주는 장점은?|What is the quantum advantage here?|Is this faster than a classical computer?|How is this different from a coin toss?', '비교 대상은 같은 두 상자를 Z축으로만 읽는 검사와, X축으로 바꿔 읽는 검사입니다. Z축에서 똑같이 반반이던 두 준비 방식이 X축에서는 ‘항상 +’와 ‘반반’으로 갈립니다. 이 체험이 보여 주는 이점은 측정 기준을 골라 숨은 차이를 검출하는 것이고, 계산 속도는 재지 않습니다. 수첩을 읽고 증거를 비교하는 일은 고전적인 통계입니다.', 'z,phase'],
    ['strategy', '검사 기회가 적을 때 어떤 순서로 시험해요?', '어떤 축이 제일 좋아요?|무엇부터 눌러야 유리해요?|힌트 주세요|A부터 할까요 B부터 할까요?|양자감식반 공략|What is a good strategy?|Give me a hint|What should I scan next?|Which axis is best for the case?', strategyAnswer, 'minus,hold'],
    ['distinguish', '감식반에서 두 상자를 어떻게 구별해요?', '어느 상자가 어떤 종류인지 어떻게 찾아내나요?|두 상자 구분법 알려줘|무작위 상자랑 중첩 상자는 무슨 수로 가려내나요?|How can I tell the two mystery boxes apart?|How can we distinguish the two sources?|Can the instrument identify the coherent box?', '한 상자를 골라 고리를 90°(X축)로 돌려 읽어보세요. −가 나오면 그 상자는 무작위이고 다른 상자가 중첩입니다. +가 나오면 두 종류가 모두 가능하므로 어느 상자를 어떤 눈금으로 다시 읽을지 정하세요. 0°(Z축)만으로는 두 종류 모두 반반이어서 구별할 수 없습니다.', 'certainty,minus'],
    ['certainty', '그럼 여섯 번으로 확정할 수 있어요?', '여섯 번 다 하면 항상 정답이 나오죠?|6 shot이면 둘을 확실하게 나눌 수 있나요?|몇 번 검사하면 무조건 알죠?|여섯 번이 충분한가요?|Are six scans enough for certainty?|Can I always identify the box in six shots?|Can we be sure after six tests?', '기록에 따라 달라집니다. 정확히 X축(90°)에서 − 신호를 하나라도 얻으면 그 상자가 무작위임을 판별할 수 있습니다. 반면 두 상자를 Z축으로만 여섯 번 읽으면 어느 배치가 맞는지 증거가 전혀 늘지 않습니다. X축이라도 +만 이어지면 상대적으로 유력한 쪽을 찾을 수는 있지만 확정을 보장하지는 않습니다.', 'streak,hold'],
    ['budget', '여섯 번은 상자마다 여섯 번인가요?', '기회는 총 몇 번이에요?|검사 몇 회까지 가능해요?|한 상자만 여섯 번 써도 되나요?|왜 6번밖에 못해요?|How many scans do I get?|Six shots per box or in total?|Can I use all six on A?', '여섯 번은 A와 B를 합친 한 사건의 검사 예산입니다. 한 상자에 모두 쓰거나 두 상자에 나눌 수 있어요. 상자 선택이나 각도 변경은 횟수를 쓰지 않고, 스캔이 끝나 결과가 한 줄 기록될 때 1회가 줄어듭니다. 첫 기록부터 일찍 판정할 수도 있습니다.', 'strategy,hold'],
    ['controls', '스캔을 눌러도 아무것도 안 나와요.', '버튼이 안 돼요|어떻게 스캔해요?|모바일에서 고리가 안 돌아가요|길게 눌러야 하나요?|한 번 누르기와 키보드 사용법|How do I scan?|Scan button is disabled|Can I play on a phone or with a keyboard?', '먼저 ‘A 상자’나 ‘B 상자’를 눌러 장착하세요. 각도 눈금을 움직인 뒤 ‘길게 눌러 스캔’을 신호가 잡힐 때까지 누릅니다. 짧게 놓으면 횟수는 그대로예요. ‘기기 사용법과 감식 단서’에서 ‘한 번 눌러 스캔’을 켤 수 있고, 키보드는 각도 조절기의 방향키와 스캔 버튼의 Enter를 쓸 수 있습니다.', 'start,budget'],
    ['fresh', '같은 큐비트를 여섯 번 읽는 건가요?', '첫 측정에 붕괴되는데 다시 어떻게 재요?|매번 같은 입자를 검사해요?|한 번의 스캔이 한 샷인가요?|Is each scan a shot?|Are we measuring the same qubit repeatedly?|Does collapse spoil the next scan?', '스캔 한 번에 그 상자가 새 큐비트 하나를 준비하고, 고른 축으로 한 번 측정해 결과 한 개를 얻습니다. 같은 상자를 다시 누르면 같은 방식으로 준비한 새 시료를 받습니다. 앞선 측정은 수첩과 다음 선택에 영향을 주지만 다음 시료의 상태를 바꾸지는 않습니다.', 'budget,source'],
    ['variation', '같은 상자를 재도 신호가 달라지는 이유가 뭐예요?', '같은 상자인데 왜 계속 결과가 다르죠?|한 상자를 읽을 때마다 다른 값이 나와요|왜 조금 전이랑 신호가 달라요?|Why does the same box give different results?|Can one box produce both signals?', '한 상자를 다시 검사할 때도 매번 새 큐비트를 준비합니다. 예를 들어 Z축에서는 두 종류의 상자 모두 +와 −를 반반 내므로 같은 상자에서 신호가 달라질 수 있습니다. 같은 플러스 상태를 매번 보내더라도 읽는 축이 X축일 때만 이 사건에서 +가 확실합니다. 수첩에서 상자와 각도가 정말 같은지 먼저 보세요.', 'fresh,z'],
    ['entangled', 'A와 B 상자가 서로 얽혀 있나요?', '한 상자를 재면 다른 쪽이 바뀌나요?|두 상자가 양자 얽힘인가요?|Are the boxes entangled?|Does measuring A change B?', '이 사건은 ‘한 상자는 중첩, 다른 상자는 무작위’라는 두 준비 장치를 비교합니다. 검사할 때마다 상자 하나가 독립적인 새 큐비트 하나를 내놓습니다. A의 기록으로 B의 정체를 추론할 수 있는 이유는 두 상자의 종류가 하나씩이라는 사건 조건 때문입니다.', 'fresh,source'],
    ['notebook', '감식 수첩의 기록은 어떻게 읽어요?', '어떤 증거를 골라요?|수첩에 각도는 왜 적나요?|검출 결과를 해석하는 방법|What should I look at in the evidence log?|How do I cite a clue?|How do I interpret the notebook?', '수첩의 한 행을 ‘어느 상자 / 몇 도 / + 또는 −’ 순서로 읽으세요. 예를 들어 A / 0° / −는 두 준비 방식 모두에서 가능하지만, A / 90° / −는 플러스 상태를 준비한 A에서는 불가능합니다. 판정에는 결정적인 한 행이나 측정 기록 전체를 증거로 고를 수 있어요.', 'minus,hold'],
    ['record', '지금 내 감식 기록을 읽어 주세요.', '방금 내가 받은 신호가 뭔가요?|현재 고리 각도와 남은 횟수는?|내 수첩 요약해줘|내 마지막 스캔 결과를 설명해줘|Read my latest scan|What does my last reading mean?|How many scans do I have left?|Summarize my log', recordAnswer, 'strategy,notebook'],
    ['hold', '판단 보류는 언제 선택할까요?', '근거가 없으면 어떻게 해요?|동률이면 어떻게 판단해요?|확정과 유력은 어떻게 달라요?|왜 정답을 단정할 수 없죠?|What if the evidence is inconclusive?|Can I withhold judgment?|What if the evidence is tied?', 'Z축 자료만 있으면 두 상자 배치가 그 기록을 낼 가능성은 같습니다. X축에서 +만 나왔다면 한쪽이 더 그럴듯해질 수 있지만 무작위 상자에서도 +는 가능합니다. 증거로 확신하기 어려우면 ‘판단 보류’를 제출해도 됩니다. A 또는 B를 단정한 것으로 채점하지 않고, 수첩에 내 판정과 실제 배치가 함께 표시됩니다.', 'posterior,submit'],
    ['posterior', '어느 상자가 유력한지는 어떻게 계산해요?', '감식반 확률의 근거는?|증거를 모으면 확신도가 어떻게 바뀌어요?|베이즈를 쓰나요?|사후확률은 뭔가요?|How is the likelihood calculated?|How confident can we be?|Does forensics use Bayes?', '처음에는 ‘A가 중첩’과 ‘B가 중첩’ 두 가설을 반반으로 둡니다. 각 가설에서 수첩의 상자와 각도를 그대로 사용해, 나온 신호들의 확률을 차례로 곱합니다. 예를 들어 A를 X축에서 한 번 읽어 +가 나오면 두 가설에서 그 기록의 확률은 1과 1/2입니다. 반반에서 출발했으므로 A가 중첩일 사후확률은 2/3입니다.', 'streak,hold'],
    ['guess', '중첩 상자가 A인지 B인지 정답을 알려 주세요.', '정답이 A인가요 B인가요?|어느 쪽이 중첩 상자예요?|감식반 답이 뭐예요?|제가 맞혔나요?|Which box is the superposition box?|Is A the answer?|Which is the culprit box?|Did I guess correctly?', verdictAnswer, 'notebook,submit'],
    ['submit', '감식 판정은 어떻게 제출해요?', '6번을 꼭 다 써야 제출돼요?|증거 선택하고 어디 눌러요?|일찍 제출해도 돼요?|판정하면 무엇이 뜨나요?|How do I submit my verdict?|Do I have to use every shot?|When can I make my guess?', '한 번 이상 스캔한 뒤 ‘감식 판정 작성’을 누르세요. 근거로 삼을 행이나 ‘측정 기록 전체’를 고른 다음 A, B, 판단 보류 중 하나를 선택하고 ‘판정 제출 · 실제 배치 열기’를 누릅니다. 제출하면 그 사건의 실제 배치와 수첩이 어느 가설을 지지했는지 확인할 수 있어요.', 'hold,replay'],
    ['replay', '다시 감식하면 같은 상자가 정답인가요?', '다시 시작하는 법|재도전하면 정답이 바뀌나요?|다른 페이지 갔다 와도 기록이 남아요?|Can I replay the case?|Is it always box A?|Will the evidence survive navigation?', '판정을 제출한 뒤 ‘새 배치로 다시 감식하기’를 누르면 새 사건이 열리고 중첩 상자가 다시 무작위로 정해집니다. 우연히 같은 상자일 수도 있습니다. 같은 페이지를 연 상태로 다른 체험에 다녀오면 수첩을 이어 쓸 수 있고, 페이지 전체를 새로고침하면 새로 시작합니다.', 'start,strategy'],
    ['simulation', '실제 양자 장치에서 측정하나요?', '광학 감식실은 진짜 광자 실험인가요?|시뮬레이션이 어떻게 신호를 만들죠?|장치 잡음은 없나요?|What is simulated here?|Is it real quantum hardware?|Can noise cause a minus at X?', '브라우저에서 두 이상적인 준비 방식과 선택한 측정 축의 확률로 신호를 뽑습니다. 장치 잡음과 검출기 오차는 넣지 않았습니다. ‘정확히 X축에서 − 한 번이면 배제할 수 있다’는 결론은 이 두 준비 방식과 이상적인 측정이라는 사건 조건에서 성립합니다.', 'minus,advantage']
  ];

  const examples = Object.fromEntries(ids.map(([id, first]) => [id, first]));
  const entries = ids.map(([id, first, variants, answer, next]) => ({
    id, questions:[first, ...variants.split('|')], answer, followups:next.split(',').map(key => examples[key])
  }));
  const sourceWord = /양자\s*(?:감식|탐정|수사)|감식(?:반|실)|두\s*상자|quantum\s*(?:detective|forensic)|\bdetective\b|\bforensics?\b|(?:two|mystery)\s*(?:black\s*)?box/i;
  const angles = /([+-]?\d+(?:\.\d+)?)\s*(?:°|도(?:에서는|에서|만큼|로|에|일|를|쯤|가|까지|보다|면)?|[- ]?deg(?:rees?)?\b)/i;
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim();
  const key = value => normalize(value).replace(/[\s?!.,·'’]/g,'');
  const exactQuestions = new Map(entries.flatMap(entry => entry.questions.map(q => [key(q),entry.id])));
  const has = (q, pat) => pat.test(q);
  const subjectOf = (ctx, q) => ctx?.onPage || !!ctx?.previousId || sourceWord.test(q);

  // Ordered intents distinguish the sign of a signal, its axis, and live evidence from a generic lesson.
  function route(question, ctx = {}) {
    const q = normalize(question);
    const exact = exactQuestions.get(key(q));
    if (exact) return exact;
    if (has(q,/(?:오늘|지금|현재|방금|내가).{0,12}(?:모은|얻은|받은|수집|기록한).{0,10}(?:증거|결과|단서|신호)|(?:증거|기록|수첩).{0,8}(?:정리해|요약해)|(?:몇|얼마나)\s*(?:회|번).{0,8}더.{0,10}(?:스캔|검사)|how many (?:more|additional) (?:scans|shots)|(?:summari[sz]e|recap).{0,12}(?:evidence|clues|observations)/)) return 'record';
    if (has(q, /내\s*(?:수첩|감식\s*기록|측정\s*기록|마지막\s*(?:스캔|측정))|(?:방금|금방|마지막).{0,14}(?:신호|스캔|측정|기록|검출)|(?:현재|지금|내).{0,8}(?:고리\s*각도|남은\s*(?:검사|횟수|기회)|감식\s*결과)|(?:기회|검사|스캔|횟수).{0,10}(?:남았|남은)|몇\s*(?:회|번).{0,5}(?:남아|남았)|my (?:last|latest|current|evidence|log|records?|case|scan results?|notebook)|scans? (?:do i have )?(?:left|remaining)|results? so far/)) return 'record';
    if (has(q,/다시\s*(?:감식|시작|플레이|하면)|새\s*(?:사건|배치|감식)|새로고침|재도전|기록.{0,6}(?:남아|남아요|유지|보관)|(?:다른\s*페이지|나갔다).{0,10}(?:오|와)|replay|restart|new case|same box (?:next|again)|always box [ab]|survive navigation/)) return 'replay';
    if (has(q,/길게\s*누|꾹\s*누|한\s*번\s*누|키보드|터치|모바일|버튼.{0,7}(?:안|먹통)|스캔.{0,12}(?:안\s*[돼되나]|어떻게|멈|취소)|고리.{0,7}안\s*돌|how (?:do|can) i scan|scan(?:ner)? (?:button|not working|cancel)|keyboard|touch control|phone|press and hold/)) return 'controls';
    if (has(q,/판정.{0,10}(?:제출|작성)|언제.{0,8}(?:제출|판정)|제출.{0,6}(?:어떻게|방법)|(?:모두|다).{0,5}써야.{0,5}제출|일찍\s*제출|submit|when can i (?:guess|make my guess)|use (?:all|every).{0,10}(?:before|shot)/)) return 'submit';
    if (has(q,/(?:여섯|여섯번|6|몇)\s*(?:회|번|shots?|샷).{0,24}(?:확신|확실|확정|보장|충분|무조건|항상|반드시|구별.{0,3}(?:되|할))|(?:확실|확정|충분|항상).{0,16}(?:여섯|6)\s*(?:회|번|샷)|(?:six|6) (?:shots|scans|tests|checks).{0,22}(?:certain|sure|always|enough|guarantee)|(?:sure|certain|guarantee|enough|always).{0,38}(?:six|6) (?:shots|scans|tests|checks)/)) return 'certainty';
    if (has(q,/(?:(?:판단|판정)\s*)?보류|근거.{0,7}없|동률|확정과\s*유력|확신.{0,6}없|(?:단정|확정)할\s*수\s*없|inconclusive|hold (?:my )?(?:verdict|judg)|withhold|evidence is tied|insufficient evidence/)) return 'hold';
    if (has(q,/같은\s*상자.{0,19}(?:다르|달라|바뀌)|한\s*상자.{0,18}(?:다른\s*값|또\s*다른)|(?:결과|신호).{0,11}(?:매번|계속|마다).{0,7}(?:달라|바뀌)|(?:same|one) (?:box|source).{0,26}(?:different results|different signals|both signals)/)) return 'variation';
    if (has(q,/다시.{0,6}(?:측정|재)|같은\s*(?:큐비트|입자|시료)|매번.{0,6}(?:새|같은\s*입자)|붕괴|한\s*(?:샷|shot)|스캔.{0,6}(?:샷|shot)|same (?:particle|qubit|copy)|collapse|fresh (?:qubit|copy|sample)|(?:scan|shot).{0,9}(?:a|one) shot/)) return 'fresh';
    if (has(q,/얽혀|얽힘|얽힌|한\s*상자.{0,14}다른\s*(?:상자|쪽).{0,5}바뀌|entangl|measur\w* a change b/)) return 'entangled';
    if (has(q,/실제\s*(?:양자\s*장치|광자|장비|하드웨어)|실물|잡음|검출기\s*오류|시뮬레이션|시뮬레이터|real (?:device|hardware|quantum hardware|photon)|simulat|nois[ey]|detector error/)) return 'simulation';
    if (has(q,/경찰|실제\s*(?:수사|범죄)|범인|범죄|csi|crime|police|culprit/)) return 'story';
    if (has(q,/정답.{0,4}(?:없이|말고)|공략|힌트|전략|어떤\s*순서|(?:어떤|어느)\s*(?:방향|축).{0,8}(?:좋|유리)|어느\s*(?:상자|쪽)부터|[ab]\s*부터.{0,6}[ab]\s*부터|strategy|best (?:axis|strategy)|(?:which|what) (?:angle|axis) should|where (?:should|do) i start|which (?:box|source).{0,18}(?:first|next|should i choose|do i choose)|hint|scan next/)) return 'strategy';
    if (has(q,/정답|맞혔|맞췄|맞았|어느\s*(?:쪽|상자).{0,5}중첩|중첩\s*상자.{0,6}(?:[ab]|어느)|which (?:one|box|source) is (?:the )?(?:coherent|plus|superpo)|is [ab] (?:the |a )?(?:answer|plus|superpo)|guess correctly/)) return 'guess';
    if (has(q,/베이즈|우도|사후\s*확률|확신도|유력.{0,8}(?:계산|어떻게)|확률의\s*근거|bayes|likelihood|posterior|how confident/)) return 'posterior';
    if (has(q,/연속|연달아|모두\s*(?:[+]|플러스)|플러스만|[+]\s*만\s*(?:연속|계속|나왔|떠)|(?:모두|전부|계속)\s*(?:[+]|플러스|양수)|(?:마이너스|음수).{0,8}(?:한\s*번도|전혀)\s*안|in a row|all (?:positive|plus|six plus)|only (?:get(?:ting)? |got )?pluses|nothing but plus|never (?:saw|get|got) a minus/)) return 'streak';
    if (has(q,/기호.{0,8}뜻|플러스.{0,5}(?:와|랑|하고|또는)\s*마이너스|더하기.{0,4}빼기|[+]\s*(?:와|랑|\/|또는|or|and)\s*[-]|플러스.{0,8}(?:0인가|뜻하)|(?:부호|기호|검출\s*신호).{0,8}(?:의미|무슨|뜻)|plus and minus|signs? mean|minus a wrong answer/)) return 'sign';
    const ang = q.match(angles);
    if (ang && (Number(ang[1]) !== 0 && Number(ang[1]) !== 90 || /확률|몇\s*(?:%|퍼)|probabilit|odds|chance/.test(q))) return 'angle';
    if (has(q,/마이너스|음수|x\s*(?:축)?\s*[-]|(?:[-]\s*(?:가|면|신호)|[−-]\s*검출)|minus|negative (?:signal|reading|outcome)/)) return 'minus';
    if (has(q,/(?:한\s*번|하나|양수).{0,10}(?:플러스|[+]|중첩|확정)|플러스\s*(?:하나|한\s*번)|[+]\s*(?:한\s*번|면)|one plus|a plus on x|positive (?:signal|reading)|only got a plus/)) return 'plus';
    if (has(q,/이점|장점|양자.{0,6}(?:쓸|쓰는)\s*이유|고전.{0,12}(?:차이|방식|비교)|동전|빠른가|속도|(?:얻|보여주).{0,5}(?:게|건)\s*뭐|quantum advantage|benefit|faster|coin toss|classical (?:comparison|method|test)|why use quantum/)) return 'advantage';
    if (has(q,/두\s*(?:측정\s*)?축.{0,18}(?:다르|달라|차이)|both bases|(?:50\s*[:대]\s*50|반반).{0,13}(?:왜.{0,5}양자|왜.{0,5}의미|다를)|(?:어떤|무슨|뭘|무엇).{0,5}(?:이득|좋은|좋아지)|왜\s*양자.{0,5}(?:써|쓰|썼)/)) return 'advantage';
    if (has(q,/(?:기준|근거|단서).{0,15}(?:a인지|b인지|상자|판단)|(?:a인지|b인지).{0,12}(?:판단|가려|근거)|how (?:can|do|should) i (?:decide|judge).{0,16}(?:between|which|box)/)) return 'distinguish';
    if (has(q,/(?:상자|중첩|무작위|둘을?|정체).{0,22}(?:구[분별]|식별|가려|알아내|찾아내)|(?:구[분별]|식별).{0,7}(?:방법|법|단서|비결)|(?:어떻게|무슨\s*수로|뭘로).{0,12}(?:구[분별]|가려내)|tell.{0,24}(?:apart|which (?:is|box))|distinguish.{0,22}(?:box|source|one|the two)|(?:identify|recognize|spot).{0,16}(?:box|source|state|coherent one)|중첩.{0,10}(?:확인|판별|증명|판정)/) && !/(?:z|x)\s*(?:축|기준|direction|basis)|(?:0|90)\s*(?:도|°)/i.test(q)) return 'distinguish';
    if (has(q,/두\s*상자.{0,13}(?:다르|달라|다른|다른점|차이)|무작위.{0,14}(?:중첩|상태.{0,5}차이)|중첩.{0,12}(?:혼합|무작위).{0,7}(?:차이|다른)|혼합.*중첩|무작위\s*상자.{0,7}(?:안에|보내|들어)|플러스\s*상자.{0,8}(?:뭘|보내)|무엇.{0,4}준비|superposition.{0,35}mixture|what do .*prepare|random bits|what is in|how (?:are|do) the (?:two |mystery )?boxes differ/)) return 'source';
    if (has(q,/위상|간섭|성분.{0,6}더해|phase|interfer|amplitudes?/)) return 'phase';
    if (has(q,/z\s*(?:축|에서|기준|방향|basis|axis)|\bon z\b|\balong z\b|\bz readings?\b|기본\s*방향|0\s*(?:도|°)\s*(?:에서|는|에선)/)||ang&&Number(ang[1])===0) return 'z';
    if (has(q,/x\s*(?:축|에서|기준|방향|basis|axis)|\bon x\b|\balong x\b|90\s*(?:도|°)|왜\s*플러스만/)||ang&&Number(ang[1])===90) return 'x';
    if (has(q,/각도별|각도.{0,8}(?:확률|몇\s*퍼)|확률.{0,7}(?:각도별|얼마)|probability at|angle probabilities/)) return 'angle';
    if (has(q,/측정\s*(?:고리|기준|축)|고리.{0,8}(?:돌리|돌려|바꾸|움직)|각도.{0,6}(?:바꾸|뜻|변경)|고리.{0,6}(?:뭐|무엇)|ring angle|turn the ring|measurement (?:axis|basis)|change (?:the )?angle/)) return 'tilt';
    if (has(q,/총\s*몇\s*(?:회|번)|(?:몇|6|여섯)\s*(?:회|번).{0,9}(?:검사|스캔|기회|까지|모두|합|만|뿐|밖에|제한|기준)|(?:기회|검사|스캔).{0,12}(?:몇\s*(?:회|번)|6\s*(?:회|번)|여섯)|상자(?:마|하나)다|how many (?:shots|scans)|(?:six|6) (?:shots|scans)|(?:scans|shots) per box|budget/)) return 'budget';
    if (has(q,/수첩|신호.{0,12}(?:믿을|믿어|결정적|믿을만)|증거.{0,6}(?:해석|골|보|인용|선택)|어떤\s*증거|기록.{0,8}(?:읽|해석)|notebook|evidence log|cite a clue|interpret.{0,8}(?:record|result)/)) return 'notebook';
    if (has(q,/사용법|가이드|도와\s*줘|어떻게\s*진행|규칙.{0,6}(?:뭐|알려)|rules of|how to play|상자.{0,7}장착|장착.{0,8}(?:법|방법|해)|뭐.{0,5}하라는|하는\s*(?:법|방법)|시작|처음|어떻게\s*(?:해|하|플레이)|뭐.{0,6}(?:해야|하죠|누르|먼저)|(?:어떤|무엇|뭐)부터|how\s+(?:do|can|should|to) (?:i |we )?(?:play|start|begin)|how does .{0,20}(?:game|mission|case) work|walk me through|how (?:do|can) i (?:get started|investigate)|what (?:do i do|should i do)/)) return 'start';

    if (!subjectOf(ctx,q)) return null;
    if (has(q,/^(?:그럼|그건|그게|그래서|근데|그러면|그건요|그거|그런데|그리고)?\s*(?:왜|어째서|왜죠|왜요|왜그래|왜그래요|무슨\s*뜻|무슨\s*말|자세히|더\s*쉽게|예시|예를\s*들|예를\s*들어|예를\s*들면|다음은)(?:\s*(?:요|죠|인가요|설명해\s*줘|알려\s*줘|주세요|를\s*들어줘))?[?.! ]*$|^(?:why(?: is that)?|how so|give me an example|tell me more|what next)[?.! ]*$/)) {
      const related = {goal:'start', start:'strategy', source:'x', advantage:'x', z:'x', x:'phase', minus:'x', plus:'posterior', streak:'posterior', angle:'tilt', tilt:'x', phase:'source', notebook:'minus', record:'notebook', strategy:'minus', distinguish:'minus', certainty:'streak', hold:'streak', guess:'notebook', budget:'strategy', controls:'start'};
      return related[ctx.previousId] || 'goal';
    }
    if (has(q,/뭘.{0,8}(?:알아|보는|배우|확인|보려)|어떤.{0,5}(?:걸|것|점|차이).{0,5}(?:보|확인|비교)|이(?:건|게|거).{0,6}(?:뭐|무슨|어떤).{0,6}(?:실험|체험|게임|의미)|무슨\s*(?:실험|체험|게임)|목표가.{0,5}(?:뭐|무엇)|대체.{0,6}(?:뭐|무슨)|what(?:'s| is) (?:the point|the purpose|this about)|what (?:am i|are we) (?:testing|looking for)|무슨.{0,15}(?:이야기|내용).{0,10}모르|어렵.{0,4}(?:다|네요|게)|쉽게.{0,6}설명/)) return 'goal';
    if (sourceWord.test(q) && /뭐|무엇|목적|목표|무슨|어떤|무엇을|왜\s*해|무슨\s*실험|뭘|(?:소개|설명|알려)|의미|what|goal|about|investigat|explain|tell me|what is|어렵|모르/.test(q)) return 'goal';
    return null;
  }
  function state() {
    return window.QPlayForensics?.current?.() ?? null;
  }
  function angleAnswer({question, state:live}) {
    const match=normalize(question).match(angles);
    const requested=match ? Number(match[1]) : (live?.angle ?? 45);
    if (requested<0 || requested>90 || !Number.isInteger(requested)) return '이 체험의 고리는 Z축 0°에서 X축 90°까지 1°씩 돌릴 수 있어요. 예를 들어 30°, 45°, 89°를 골라 두 준비 방식의 신호 확률을 물어보세요.';
    const minus=window.QPlayForensicModel.minusProbability(true,requested);
    const pct=value=>Number((100*value).toFixed(value>0&&value<.001?4:2))+'%';
    return `${requested}°에서 플러스 중첩 상자는 + ${pct(1-minus)}, − ${pct(minus)}입니다. 무작위 상자는 같은 각도에서 + 50%, − 50%예요. `+(requested===90?'이 각도의 −는 무작위 상자에서만 나옵니다.':requested===0?'두 준비 방식에 같은 분포가 나오므로 이 각도만으로는 구별하기 어렵습니다.':'중간 각도에서는 두 상자 모두 −를 낼 수 있습니다. 한 번의 −만 보고 정체를 확정할 수는 없어요.');
  }
  function recordAnswer({state:live}) {
    if(!live) return '감식실을 열어 상자를 장착하면 이 자리에서 선택한 상자, 고리 각도, 수첩의 실제 신호를 함께 읽을 수 있어요. 수첩의 각 행은 한 번의 독립적인 검사입니다.';
    const {records, remaining}=live;
    const prefix=`검사 ${records.length}회, 남은 기회 ${remaining}회입니다. `+(live.box?`현재 ${live.box} 상자 · ${live.angle}°입니다. `:'장착한 상자는 없습니다. ');
    if(!records.length)return prefix+'아직 기록이 없습니다. A나 B를 장착하고 스캔을 완료하면 첫 신호가 수첩에 들어옵니다.';
    const r=records[records.length-1], signal=r.outcome==='-'?'−':'+';
    let text=r.angle===0?'이 눈금에서는 두 상자 모두 이 신호를 절반의 확률로 보냅니다.':r.angle===90&&r.outcome==='-'?'이 신호를 플러스 중첩 상자가 낼 수 있는지 X축의 예측과 대조해 보세요.':'이 신호는 두 준비 방식 모두 낼 수 있으므로 다른 행과 함께 판단해야 합니다.';
    if(live.verdict)text+=' 판정이 제출되어 수첩에 실제 배치가 공개되었습니다.';
    return prefix+`수첩의 최근 기록은 ${r.box} 상자 · ${r.angle}° · ${signal}입니다. `+text;
  }
  function strategyAnswer({state:live}) {
    if(live?.verdict) return '판정까지 마쳤습니다. 새 사건을 시작해 0°에서 얻은 기록과 90°에서 얻은 기록이 두 배치를 얼마나 잘 구별하는지 비교해 보세요.';
    if(live?.remaining===0) return '여섯 번을 모두 썼습니다. 수첩에서 먼저 90°의 −가 있는지 확인하세요. 그런 행이 없으면 확정할 수 있는지, 두 배치 모두 가능한지 따져 ‘감식 판정 작성’에서 근거와 판단을 남기세요.';
    return '먼저 A나 B를 정해 X축(90°)에서 한 번 읽어보세요. −가 나오면 플러스 상태를 준비한 상자라면 어떤 신호를 냈을지 생각해 보세요. +만 나왔다면 반대 상자도 X축에서 읽어 보세요. 두 상자 중 한쪽만 항상 +이고 무작위 상자도 한 번쯤 +를 낼 수 있습니다.';
  }
  function verdictAnswer({state:live}) {
    const v=live?.verdict;
    if(!v)return '사건마다 중첩 상자의 위치를 다시 정합니다. 먼저 기록을 얻고 A·B·판단 보류 중 내 판정을 고르세요. ‘판정 제출 · 실제 배치 열기’를 누른 뒤 실제 정체와 근거를 함께 확인할 수 있어요.';
    const other=v.actual==='A'?'B':'A';
    const explanation=v.certainty==='tie'?'두 가설이 이 기록을 낼 가능성이 같았습니다.':v.certainty==='decisive'?'90°의 − 신호가 한 가설을 배제했습니다.':`기록은 ${v.favored} 상자가 중첩인 경우에 더 잘 맞았지만, 반대 배치에서도 가능했습니다.`;
    return `제출 후 공개된 배치는 ${v.actual} 상자가 플러스 중첩, ${other} 상자가 무작위입니다. 내 판정은 ${v.guess===null?'판단 보류':v.guess+' 상자'}였습니다. `+explanation;
  }
  window.QPlayMissionForensics=Object.freeze({entries,route,state,
    prompts:[examples.goal,examples.strategy,examples.record]});
})();
