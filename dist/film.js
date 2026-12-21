(() => {
  'use strict';

  const films = {
    "intro": {
      "title": "양자 실험은 무엇을 바꿀까요?",
      "duration": 45.8
    },
    "qubit": {
      "title": "표시를 어디에 저장했을까?",
      "duration": 40.333,
      "goal": "위상, 표시를 저장하지 않은 동전, 표시를 따로 적은 고전 비트를 비교해 저장 위치와 판독 방식의 역할을 확인합니다."
    },
    "dna": {
      "title": "같은 벼 자료를 다르게 읽는 세 방법",
      "duration": 51.2,
      "goal": "같은 유전형 표에서 선택하는 행과 점수 규칙을 확인하고, 이웃 다수결·전수 비교·회로 최빈 후보의 복원 성적을 대조합니다."
    },
    "seed": {
      "title": "한 봉지를 잃어도 몇 종을 지킬까?",
      "duration": 49.333,
      "goal": "유효 조합의 균등 추출과 회로의 기대 보존 수를 비교하고, 좋은 조합을 표시하려고 미리 계산한 비용도 확인합니다."
    },
    "weather": {
      "title": "관측소 점수와 기온 오차는 같을까?",
      "duration": 42.733,
      "goal": "같은 네 후보에서 과거 점수 1위, 회로 추출, 균등 추출을 고르고 별도 연도의 기온 오차로 비교합니다."
    },
    "bloom": {
      "title": "어떤 해를 더 닮았다고 볼까요?",
      "duration": 49.267,
      "goal": "같은 기후 자료에서 고전 RBF와 회전 커널의 가중치 곡선을 바꾸고 세 검증 해의 개화일 오차를 비교합니다."
    },
    "frost": {
      "title": "계산 횟수를 늘리면 오차가 꼭 줄까?",
      "duration": 48.8,
      "goal": "같은 준비·역준비 호출 예산에서 표본 평균과 양자 진폭 추정의 오차를 비교하고, 참값과 읽기 눈금의 관계를 살펴봅니다."
    },
    "path": {
      "title": "기억하는 탐색과 그로버를 비교하면?",
      "duration": 47.133,
      "goal": "이미 검사한 후보를 기억하는 고전 탐색과 그로버의 확인 비용을 비교하고, 후보가 적으면 순서가 달라지는지 봅니다."
    },
    "maize": {
      "title": "대표성이 좋으면 수확량도 맞을까?",
      "duration": 44.0,
      "goal": "고전 대표성 1위, 회로 추출, 균등 추출의 수량 오차를 세 모의 해에서 비교합니다."
    },
    "polar": {
      "title": "렌즈를 돌리면 눈부심이 늘기도 할까?",
      "duration": 52.267,
      "goal": "같은 표적 밝기에서 렌즈 각도에 따른 반사광을 비교하고, 별도 광자 통신에서 중간 측정의 흔적을 살펴봅니다."
    },
    "led": {
      "title": "같은 색의 빛을 만드는 데 필요한 출력",
      "duration": 48.333,
      "goal": "여러 색을 만든 뒤 거르는 광원과 목표색을 직접 내는 LED가 같은 유용한 광출력을 얻을 때 필요한 빛의 양을 비교합니다."
    },
    "camera": {
      "title": "어두운 장면에서 읽기 잡음 줄이기",
      "duration": 46.2,
      "goal": "같은 광자 예산으로 일반 센서 판독과 이상적 광자 계수의 신호 대 잡음비를 비교하고, 어두울 때 차이가 커지는 이유를 봅니다."
    },
    "solar": {
      "title": "같은 햇빛을 한 층과 두 층에 비추면?",
      "duration": 47.4,
      "goal": "같은 개수와 색의 광자를 단일층과 독립 접점 두 층에 나눠 비추고, 전하가 활용할 수 있는 에너지 상한을 비교합니다."
    }
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function asset(id, extension) {
    const path = 'media/' + id + '.' + extension;
    const online = path + (id === 'intro' ? '?v=5' : ['led','camera','solar'].includes(id) ? '?v=compare12-2' : '?v=compare-v27');
    return escapeHtml(window.QPlayMedia?.[path] || online);
  }

  function embeddedCues(id) {
    return typeof VTTCue === 'function' ? window.QPlayCaptionCues?.[id] : undefined;
  }

  function icon(name) {
    const paths = {
      play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
      pause: '<path d="M8.5 5.5v13m7-13v13" stroke-width="3.5"/>',
      sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>',
      muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
      fullscreen: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>'
    };
    return `<svg class="q-film-icon q-icon-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  }

  function render(id) {
    if (!Object.hasOwn(films, id)) return '';
    const film = films[id];
    const isIntro = id === 'intro';
    const title = escapeHtml(film.title);
    const media = asset(id, 'mp4');
    const trackMarkup = embeddedCues(id) ? '' :
      `<track kind="captions" src="${asset(id, 'vtt')}" srclang="ko" label="한국어" default>`;
    const player = `<div class="q-film-embed">
      <video class="q-film-player" data-film-id="${id}" aria-label="${title} · 한국어 해설 영상" src="${media}" poster="${asset(id, 'webp')}" preload="none" controls playsinline>
        ${trackMarkup}
        <a href="${media}">영상 파일 열기</a>
      </video>
      <div class="q-film-seek" role="group" aria-label="영상 재생 조작" hidden>
        <button type="button" class="q-film-play" aria-label="영상 재생" title="영상 재생">${icon('play')}${icon('pause')}</button>
        <div class="q-film-jumps">
          <button type="button" data-film-jump="-5" aria-label="5초 이전" title="5초 이전">−5초</button>
          <button type="button" data-film-jump="5" aria-label="5초 이후" title="5초 이후">+5초</button>
        </div>
        <div class="q-film-timeline">
          <input class="q-film-range" type="range" min="0" max="${Math.ceil(film.duration)}" step="1" value="0" aria-label="재생 위치" aria-valuetext="0초">
          <span class="q-film-position" aria-hidden="true">0:00</span>
        </div>
        <div class="q-film-options">
          <button type="button" class="q-film-sound" aria-label="음소거" title="음소거" aria-pressed="false">${icon('sound')}${icon('muted')}</button>
          <button type="button" class="q-film-cc" aria-label="한국어 자막" title="한국어 자막" aria-pressed="true"><span>자막</span></button>
          <button type="button" class="q-film-fs" aria-label="전체 화면" title="전체 화면">${icon('fullscreen')}</button>
        </div>
      </div>
      <p class="q-film-error" role="status" hidden>영상을 재생할 수 없습니다. <a href="${media}">영상 파일 열기</a></p>
    </div>`;
    if (!isIntro) {
      return `<figure class="q-film q-film-lab">
        <figcaption><span class="q-film-label">실험 안내 영상</span><p class="q-film-goal">${escapeHtml(film.goal)}</p></figcaption>
        ${player}
      </figure>`;
    }
    return `<section class="q-film q-film-intro" aria-labelledby="q-film-intro-title">
      <div class="q-film-intro-copy">
        <p class="q-film-label">양자 기초 영상</p>
        <h2 id="q-film-intro-title">${title}</h2>
        <p>동전과 큐비트는 한 번 읽으면 비슷해 보입니다. 측정하기 전에 회로를 바꾸면 어떤 차이가 생길까요?</p>
        <a class="text-link" href="#learn">글로 기초 개념 익히기</a>
      </div>
      <div class="q-film-screen">${player}</div>
    </section>`;
  }

  function bindSeek(video, controls) {
    const slider = controls.querySelector('input');
    const clock = controls.querySelector('.q-film-position');
    const estimatedDuration = Number(slider.max);
    const source = video.src;
    // A complete local copy is seekable even on hosts which ignore HTTP Range.
    let needsLocalCopy = /^https?:/.test(source) && typeof fetch === 'function' && typeof URL.createObjectURL === 'function';
    let loadingCopy = false;
    let pending = null;

    function duration() {
      return Number.isFinite(video.duration) && video.duration > 0 ? video.duration : estimatedDuration;
    }

    function update() {
      const position = pending ?? video.currentTime;
      const seconds = Math.floor(position);
      clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      slider.max = Math.ceil(duration());
      slider.value = position;
      slider.setAttribute('aria-valuetext', `${seconds}초`);
    }

    function applySeek() {
      if (pending === null || loadingCopy || video.readyState < 1) return;
      video.currentTime = Math.min(pending, duration());
      pending = null;
      update();
    }

    async function loadForSeeking() {
      loadingCopy = true;
      controls.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(source);
        if (!response.ok) throw new Error('Media download failed');
        const blob = await response.blob();
        if (!blob.size || blob.type.startsWith('text/')) throw new Error('Invalid media response');
        const rate = video.playbackRate;
        const resume = !video.paused && video.isConnected && !video.closest('[hidden]');
        video.src = URL.createObjectURL(blob.type === 'video/mp4' ? blob : blob.slice(0, blob.size, 'video/mp4'));
        video.preload = 'auto';
        video.load();
        video.playbackRate = rate;
        if (resume) video.play().catch(() => {});
      } catch {
        // Direct playback stays available if the browser disallows fetching the file.
        if (video.readyState < 1) {
          video.preload = 'auto';
          video.load();
        }
      } finally {
        needsLocalCopy = false;
        loadingCopy = false;
        controls.removeAttribute('aria-busy');
        applySeek();
      }
    }

    function seek(time) {
      const target = Math.min(Math.max(0, time), duration());
      if (pending === null && Math.abs(video.currentTime - target) < 0.01) return;
      pending = target;
      update();
      if (loadingCopy) return; // A drag or repeated presses can update the pending destination.
      if (needsLocalCopy) {
        loadForSeeking();
      } else if (video.readyState < 1) {
        if (video.preload !== 'auto') {
          video.preload = 'auto';
          video.load();
        }
      } else {
        applySeek();
      }
    }

    slider.addEventListener('input', () => seek(Number(slider.value)));
    controls.querySelectorAll('[data-film-jump]').forEach(button => {
      button.addEventListener('click', () => seek((pending ?? video.currentTime) + Number(button.dataset.filmJump)));
    });
    video.addEventListener('loadedmetadata', () => { applySeek(); update(); });
    for (const event of ['timeupdate', 'seeked', 'ended', 'durationchange']) video.addEventListener(event, update);
    update();
  }

  const players = new WeakMap();

  function bindPlayer(video) {
    if (players.has(video)) return;
    const frame = video.parentElement;
    const controls = frame.querySelector('.q-film-seek');
    const play = controls.querySelector('.q-film-play');
    const sound = controls.querySelector('.q-film-sound');
    const captions = controls.querySelector('.q-film-cc');
    const fullscreen = controls.querySelector('.q-film-fs');
    const error = frame.querySelector('.q-film-error');
    const tracks = video.textTracks;

    function updatePresentation() {
      // Fullscreen and picture-in-picture windows own their controls. Text stays on
      // the video's timed track in every mode, including Safari's native player.
      video.controls = document.fullscreenElement === video || document.webkitFullscreenElement === video ||
        document.pictureInPictureElement === video || video.webkitDisplayingFullscreen === true ||
        ['fullscreen', 'picture-in-picture'].includes(video.webkitPresentationMode);
    }

    function updatePlay() {
      const playing = !video.paused && !video.ended;
      const label = playing ? '영상 일시 정지' : video.ended ? '처음부터 다시 재생' : '영상 재생';
      play.classList.toggle('is-playing', playing);
      play.setAttribute('aria-label', label);
      play.title = label;
    }

    function togglePlay() {
      if (video.paused) {
        video.play().catch(() => { if (video.error) error.hidden = false; });
      } else {
        video.pause();
      }
    }

    function updateSound() {
      const silent = video.muted || video.volume === 0;
      sound.setAttribute('aria-pressed', String(silent));
      sound.title = silent ? '소리 켜기' : '음소거';
    }

    function koreanTrack() {
      const korean = Array.from(tracks).filter(track => track.kind === 'captions' && track.language === 'ko');
      return korean.find(track => track.mode === 'showing') || korean[0];
    }

    function updateCaptions() {
      const enabled = koreanTrack()?.mode === 'showing';
      captions.setAttribute('aria-pressed', String(enabled));
      captions.title = enabled ? '한국어 자막 끄기' : '한국어 자막 켜기';
    }

    bindSeek(video, controls);
    play.addEventListener('click', togglePlay);
    video.addEventListener('click', () => { if (!video.controls) togglePlay(); });
    for (const event of ['play', 'pause', 'ended', 'emptied']) video.addEventListener(event, updatePlay);
    sound.addEventListener('click', () => {
      if (video.volume === 0) { video.volume = 1; video.muted = false; }
      else video.muted = !video.muted;
    });
    video.addEventListener('volumechange', updateSound);
    // Local files carry their timed cues inline, so captions never depend on a
    // separate request succeeding before the first play or seek.
    const cues = embeddedCues(video.dataset.filmId);
    if (cues) {
      const track = video.addTextTrack('captions', '한국어', 'ko');
      for (const [start, end, text] of cues) track.addCue(new VTTCue(start, end, text));
    }
    const track = koreanTrack();
    if (track) track.mode = 'showing';
    captions.addEventListener('click', () => {
      const active = koreanTrack();
      if (!active) return;
      const enabled = active.mode !== 'showing';
      active.mode = enabled ? 'showing' : 'disabled';
      updateCaptions();
    });
    for (const event of ['addtrack', 'removetrack', 'change']) tracks.addEventListener(event, updateCaptions);

    const requestFullscreen = (document.fullscreenEnabled && video.requestFullscreen) ||
      (document.webkitFullscreenEnabled && video.webkitRequestFullscreen) || video.webkitEnterFullscreen;
    fullscreen.hidden = !requestFullscreen;
    fullscreen.addEventListener('click', async () => {
      video.controls = true;
      try {
        await requestFullscreen.call(video);
      } catch {
        updatePresentation();
      }
    });
    for (const event of ['enterpictureinpicture', 'leavepictureinpicture', 'webkitbeginfullscreen',
      'webkitendfullscreen', 'webkitpresentationmodechanged']) video.addEventListener(event, updatePresentation);
    video.addEventListener('error', () => { error.hidden = false; });
    video.addEventListener('loadeddata', () => { error.hidden = true; });

    players.set(video, updatePresentation);
    updatePlay();
    updateSound();
    updateCaptions();
    updatePresentation();
    controls.hidden = false;
  }

  function updateFullscreen() {
    document.querySelectorAll('video.q-film-player').forEach(video => players.get(video)?.());
  }
  document.addEventListener('fullscreenchange', updateFullscreen);
  document.addEventListener('webkitfullscreenchange', updateFullscreen);

  function pauseHidden() {
    document.querySelectorAll('video.q-film-player').forEach(video => {
      bindPlayer(video);
      if (!video.paused && video.closest('[hidden]')) video.pause();
    });
  }

  window.QPlayFilm = {render, pauseHidden};
})();
