(function (root) {
  'use strict';
  // An individual element per selection isolates in-flight play/load callbacks.
  // Stale promises can only stop their own element, never the newly selected one.
  class ExactAudioPlayer {
    constructor(factory, changed) {
      this.factory = factory || (() => {
        const a = document.createElement('audio'); a.hidden = true;
        document.body.append(a); return a;
      });
      this.changed = changed || (() => {});
      this.audio = null; this.token = 0; this.intent = false; this.muted = false;
      this.track = null; this.status = 'idle'; this.error = '';
    }
    snapshot() {
      return {track: this.track, status: this.status, error: this.error, muted: this.muted,
        time: this.audio?.currentTime || 0, duration: Number.isFinite(this.audio?.duration) ? this.audio.duration : 0};
    }
    emit() { this.changed(this.snapshot()); }
    retire(a) {
      if (!a) return;
      a.pause(); a.removeAttribute('src'); a.load(); a.remove?.();
    }
    stop() {
      ++this.token; this.intent = false;
      const old = this.audio; this.audio = null; this.retire(old);
      this.status = 'stopped'; this.emit();
    }
    play(track) {
      this.stop(); const token = ++this.token;
      const a = this.factory(); this.audio = a; this.track = {...track};
      this.intent = true; this.status = 'loading'; this.error = '';
      a.preload = 'auto'; a.muted = this.muted;
      const current = () => token === this.token && this.audio === a;
      const update = () => { if (current()) this.emit(); };
      a.addEventListener('loadedmetadata', update); a.addEventListener('timeupdate', update);
      a.addEventListener('playing', () => {
        if (!current() || !this.intent) { a.pause(); return; }
        this.status = 'playing'; this.emit();
      });
      a.addEventListener('waiting', () => { if (current() && this.intent) { this.status = 'loading'; this.emit(); } });
      a.addEventListener('ended', () => { if (current()) { this.intent = false; this.status = 'ended'; this.emit(); } });
      a.addEventListener('error', () => {
        if (!current()) return;
        this.intent = false; this.status = 'error'; this.error = 'Не удалось загрузить этот трек. Проверьте сеть и нажмите «Повторить загрузку».'; this.emit();
      });
      a.src = track.src; this.emit(); this.requestPlay(a, token);
    }
    requestPlay(a, token) {
      let promise;
      try { promise = a.play(); } catch (e) { this.failed(a, token, e); return; }
      Promise.resolve(promise).then(() => {
        if (token !== this.token || this.audio !== a || !this.intent) a.pause();
      }).catch(e => this.failed(a, token, e));
    }
    failed(a, token, e) {
      if (token !== this.token || this.audio !== a || !this.intent) return;
      this.intent = false; this.status = 'error';
      this.error = e?.name === 'NotAllowedError' ? 'Нажмите «Продолжить», чтобы браузер разрешил звук.' : 'Трек не запустился. Нажмите «Повторить загрузку».'; this.emit();
    }
    toggle() {
      if (!this.audio) { if (this.track) this.play(this.track); return; }
      if (this.intent) { this.intent = false; this.audio.pause(); this.status = 'paused'; this.emit(); }
      else {
        if (this.status === 'ended') this.audio.currentTime = 0;
        this.intent = true; this.status = 'loading'; this.emit(); this.requestPlay(this.audio, this.token);
      }
    }
    setMuted(value) { this.muted = Boolean(value); if (this.audio) this.audio.muted = this.muted; this.emit(); }
    seek(seconds) { if (this.audio && Number.isFinite(this.audio.duration)) this.audio.currentTime = Math.max(0, Math.min(this.audio.duration, seconds)); }
    clear() { this.stop(); this.track = null; this.status = 'idle'; this.emit(); }
  }
  root.ExactAudioPlayer = ExactAudioPlayer;
  if (typeof module !== 'undefined') module.exports = {ExactAudioPlayer};
})(typeof window !== 'undefined' ? window : globalThis);
