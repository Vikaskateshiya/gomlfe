class RecorderWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    // Target ~250 ms at 16 kHz → 4000 samples
    this.targetDurationMs = 250;
    this.sampleRate = sampleRate; // provided by the audio context
    this.targetSamples = Math.round(this.sampleRate * (this.targetDurationMs / 1000));

    this.buffer = new Int16Array(this.targetSamples);
    this.offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (input.length === 0) return true;

    const channelData = input[0];
    for (let i = 0; i < channelData.length; i++) {
      let s = channelData[i] * 32768;
      if (s < -32768) s = -32768;
      else if (s > 32767) s = 32767;
      this.buffer[this.offset++] = s;

      // 🔹 Once buffer reaches ~250 ms worth, send it
      if (this.offset >= this.targetSamples) {
        // slice() makes a copy so the main thread gets a fresh buffer
        this.port.postMessage(this.buffer.slice(0, this.offset).buffer);
        this.offset = 0;
      }
    }

    return true;
  }
}

registerProcessor("recorder-worklet", RecorderWorklet);
