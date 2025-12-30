/**
 * Enhanced real-time audio analyzer using Web Audio API.
 * Provides smooth, responsive audio levels optimized for voice visualization.
 * 
 * Features:
 * - Voice frequency emphasis (300Hz - 3000Hz)
 * - Smooth interpolation for fluid animations
 * - Automatic gain normalization
 * - Multi-band analysis for richer visuals
 */

export interface AudioLevelData {
    /** Overall normalized level (0-1), optimized for voice */
    level: number;
    /** Low frequency band (bass) - subtle presence */
    lowBand: number;
    /** Mid frequency band (voice fundamentals) - primary indicator */
    midBand: number;
    /** High frequency band (sibilance, clarity) - sparkle effect */
    highBand: number;
    /** Peak level for burst detection */
    peak: number;
}

export class AudioAnalyzer {
    private audioContext: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private source: MediaStreamAudioSourceNode | null = null;
    private dataArray: Uint8Array | null = null;
    private animationFrameId: number | null = null;
    private onLevelChange: ((data: AudioLevelData) => void) | null = null;

    // Smoothing state
    private smoothedLevel: number = 0;
    private smoothedLow: number = 0;
    private smoothedMid: number = 0;
    private smoothedHigh: number = 0;
    private peakLevel: number = 0;
    private peakDecay: number = 0;

    // Configuration
    private readonly SMOOTHING_RISE = 0.3;    // How fast levels rise
    private readonly SMOOTHING_FALL = 0.08;   // How fast levels fall (slower = smoother)
    private readonly PEAK_DECAY_RATE = 0.02;  // How fast peaks decay
    private readonly NOISE_GATE = 0.02;       // Ignore levels below this threshold
    private readonly GAIN_BOOST = 2.5;        // Amplification for better visibility

    /**
     * Connects to a media stream and starts analyzing audio levels.
     */
    connect(stream: MediaStream, onLevelChange: (data: AudioLevelData) => void): void {
        this.onLevelChange = onLevelChange;
        this.resetState();

        try {
            this.audioContext = new AudioContext();
            this.analyser = this.audioContext.createAnalyser();
            
            // Configure for responsive, detailed analysis
            this.analyser.fftSize = 512;  // Good balance of frequency resolution and speed
            this.analyser.smoothingTimeConstant = 0.4;  // Let us handle smoothing
            this.analyser.minDecibels = -90;
            this.analyser.maxDecibels = -10;
            
            this.source = this.audioContext.createMediaStreamSource(stream);
            this.source.connect(this.analyser);
            
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            
            this.startAnalysis();
        } catch (error) {
            console.error("Failed to initialize audio analyzer:", error);
        }
    }

    /**
     * Stops analysis and cleans up resources.
     */
    disconnect(): void {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        if (this.source) {
            this.source.disconnect();
            this.source = null;
        }

        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }

        this.analyser = null;
        this.dataArray = null;
        this.onLevelChange = null;
        this.resetState();
    }

    private resetState(): void {
        this.smoothedLevel = 0;
        this.smoothedLow = 0;
        this.smoothedMid = 0;
        this.smoothedHigh = 0;
        this.peakLevel = 0;
        this.peakDecay = 0;
    }

    private startAnalysis(): void {
        const analyze = () => {
            if (!this.analyser || !this.dataArray || !this.audioContext) return;

            this.analyser.getByteFrequencyData(this.dataArray as Uint8Array<ArrayBuffer>);
            
            const sampleRate = this.audioContext.sampleRate;
            const binCount = this.dataArray.length;
            const nyquist = sampleRate / 2;
            const binHz = nyquist / binCount;

            // Calculate frequency band ranges (optimized for voice)
            // Low: 80-300 Hz (bass, rumble)
            // Mid: 300-3000 Hz (fundamental voice frequencies)
            // High: 3000-8000 Hz (sibilance, clarity)
            const lowStart = Math.floor(80 / binHz);
            const lowEnd = Math.floor(300 / binHz);
            const midStart = Math.floor(300 / binHz);
            const midEnd = Math.floor(3000 / binHz);
            const highStart = Math.floor(3000 / binHz);
            const highEnd = Math.min(Math.floor(8000 / binHz), binCount - 1);

            // Calculate band averages
            const lowBand = this.getBandAverage(lowStart, lowEnd);
            const midBand = this.getBandAverage(midStart, midEnd);
            const highBand = this.getBandAverage(highStart, highEnd);

            // Combined level with voice emphasis (mid frequencies weighted higher)
            const rawLevel = (lowBand * 0.15 + midBand * 0.65 + highBand * 0.2);
            
            // Apply gain boost and clamp
            const boostedLevel = Math.min(1, rawLevel * this.GAIN_BOOST);
            const boostedLow = Math.min(1, lowBand * this.GAIN_BOOST * 0.8);
            const boostedMid = Math.min(1, midBand * this.GAIN_BOOST);
            const boostedHigh = Math.min(1, highBand * this.GAIN_BOOST * 1.2);

            // Apply noise gate
            const gatedLevel = boostedLevel < this.NOISE_GATE ? 0 : boostedLevel;
            const gatedLow = boostedLow < this.NOISE_GATE ? 0 : boostedLow;
            const gatedMid = boostedMid < this.NOISE_GATE ? 0 : boostedMid;
            const gatedHigh = boostedHigh < this.NOISE_GATE ? 0 : boostedHigh;

            // Smooth the values (fast rise, slow fall for natural feel)
            this.smoothedLevel = this.smoothValue(this.smoothedLevel, gatedLevel);
            this.smoothedLow = this.smoothValue(this.smoothedLow, gatedLow);
            this.smoothedMid = this.smoothValue(this.smoothedMid, gatedMid);
            this.smoothedHigh = this.smoothValue(this.smoothedHigh, gatedHigh);

            // Track peak level with decay
            if (this.smoothedLevel > this.peakLevel) {
                this.peakLevel = this.smoothedLevel;
            } else {
                this.peakLevel = Math.max(0, this.peakLevel - this.PEAK_DECAY_RATE);
            }

            // Emit the data
            this.onLevelChange?.({
                level: this.smoothedLevel,
                lowBand: this.smoothedLow,
                midBand: this.smoothedMid,
                highBand: this.smoothedHigh,
                peak: this.peakLevel,
            });
            
            this.animationFrameId = requestAnimationFrame(analyze);
        };

        analyze();
    }

    private getBandAverage(startBin: number, endBin: number): number {
        if (!this.dataArray) return 0;
        
        let sum = 0;
        let count = 0;
        
        for (let i = startBin; i <= endBin && i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
            count++;
        }
        
        // Normalize to 0-1 (byte values are 0-255)
        return count > 0 ? (sum / count) / 255 : 0;
    }

    private smoothValue(current: number, target: number): number {
        // Use different smoothing for rising vs falling
        const smoothing = target > current ? this.SMOOTHING_RISE : this.SMOOTHING_FALL;
        return current + (target - current) * smoothing;
    }
}
