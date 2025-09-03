export default class AudioManager {
  constructor() {
    this.audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    this.sounds = {};
  }

  async loadSound(name) {
    try {
      if (typeof window.audioData != "undefined") {
        const audioDataArray = window.audioData[name];
        const arrayBuffer = new Uint8Array(audioDataArray).buffer;
        const audioBuffer = await this.audioContext.decodeAudioData(
          arrayBuffer
        );
        this.sounds[name] = audioBuffer;
      } else {
        //We are running a test if audio data is unavailable, so we fetch audio data.
        this.sounds[name] = await this.audioContext.decodeAudioData(
          await (await fetch(`/assets/audio/${name}.opus`)).arrayBuffer()
        );
      }
    } catch {
      console.log(
        `Failed to decode '${name}'. Its proably an invalid audio file.`
      );
    }
  }

  play(name) {
    if (this.sounds[name]) {
      try {
        const source = this.audioContext.createBufferSource();
        source.buffer = this.sounds[name];
        source.connect(this.audioContext.destination);
        source.start(0);
      } catch (err) {
        console.error("Playback error for " + name);
      }
    }
  }
}
