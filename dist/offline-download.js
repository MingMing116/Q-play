(() => {
  const recipeUrl = 'offline-download.json';
  let panel = null;
  let preparing = false;
  let message = '';

  function update(messageText) {
    message = messageText;
    if (!panel?.isConnected) return;
    panel.querySelector('button').disabled = preparing;
    panel.querySelector('[role="status"]').textContent = message;
  }

  async function get(url, cache) {
    const response = await fetch(url, {cache});
    if (!response.ok) throw new Error('Download unavailable');
    return response;
  }

  function base64Movie(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
      reader.readAsDataURL(blob);
    });
  }

  async function prepareDownload() {
    if (preparing) return;
    preparing = true;
    update('최신 HTML을 준비하고 있습니다.');
    try {
      const response = await get(recipeUrl, 'no-store');
      const recipe = await response.json();
      if (!/^[0-9a-f]{64}$/.test(recipe.sha256) || !Number.isSafeInteger(recipe.bytes) ||
          !Array.isArray(recipe.media) || recipe.html?.length !== recipe.media.length + 1 ||
          !recipe.media.every(path => /^media\/[a-z0-9_-]+\.mp4$/.test(path))) {
        throw new Error('Invalid download data');
      }
      const parts = [];
      for (const [index, path] of recipe.media.entries()) {
        update(`영상 ${index + 1} / ${recipe.media.length}편을 담고 있습니다.`);
        const movie = await get(path + '?v=' + recipe.sha256.slice(0, 12), 'default');
        parts.push(recipe.html[index], await base64Movie(await movie.blob()));
      }
      parts.push(recipe.html[recipe.media.length]);
      const file = new Blob(parts, {type:'text/html;charset=utf-8'});
      update('HTML 파일을 확인하고 있습니다.');
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer()));
      const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
      if (hash !== recipe.sha256 || file.size !== recipe.bytes) throw new Error('Mismatched release');

      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = `Q-play_양자체험실_${hash.slice(0,8)}.html`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      update('다운로드를 시작했습니다. 내려받은 HTML 파일을 브라우저로 열어 주세요.');
    } catch {
      update('파일을 준비하지 못했습니다. 연결을 확인한 뒤 다시 눌러 주세요.');
    } finally {
      preparing = false;
      update(message);
    }
  }

  function bind(element) {
    panel = element;
    panel.querySelector('button').addEventListener('click', prepareDownload);
    update(message);
  }

  window.QPlayDownload = {bind};
})();
