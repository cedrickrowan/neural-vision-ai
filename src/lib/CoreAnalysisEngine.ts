import { toast } from "sonner";

export interface StatisticalData {
    digits: number[];
    markovMatrix: number[][]; // 10x10 1st order transition probabilities
    entropy: number;
    biasIndex: number;
    zScores: number[]; // 10 elements
    acf: number[]; // 5 lags
    hurst: number; // Hurst Exponent (0-1)
    chaosIndex: number; // Lyapunov-inspired chaos measurement
    hotDigits: number[]; // top 3 frequent
    coldDigits: number[]; // bottom 3 frequent
    splits: { even: number; odd: number; high: number; low: number };
    patterns: { bigrams: string[]; trigrams: string[] };
    chiSquare: { uniformity: number; independence: number };
    prediction: { digit: number; confidence: number };
    countdown: number;
    lastTick: number | null;
    latency: number;
    windowSize: number;
    systemStatus: {
        isReady: boolean;
        dataPoints: number;
        connectionStable: boolean;
        latencyHealth: "optimal" | "warning" | "critical";
    };
}

interface DerivTickResponse {
    tick?: {
        quote: number;
        symbol: string;
        id: string;
        epoch: number;
        pip_size?: number; 
        display_value?: string;
    };
    error?: {
        message: string;
        code: string;
    };
}

const SYMBOL_DECIMALS: Record<string, number> = {
    "R_10": 3,
    "R_25": 3,
    "R_50": 4,
    "R_75": 4,
    "R_100": 2,
    "R_200": 3,
    "R_300": 4,
    "1HZ10V": 2,
    "1HZ25V": 2,
    "1HZ50V": 2,
    "1HZ75V": 2,
    "1HZ100V": 2,
    "1HZ200V": 2,
    "1HZ300V": 2,
    "RDBULL": 2,
    "RDBEAR": 2,
    "JD10": 3,
    "JD25": 3,
    "JD50": 3,
    "JD75": 3,
    "JD100": 3,
};

export class CoreAnalysisEngine {
    private socket: WebSocket | null = null;
    private digits: number[] = [];
    private lastEpoch: number = 0;
    private executionGap: number = 0;
    private readonly FIXED_WINDOW_SIZE: number = 100;
    private readonly MIN_DATA_POINTS: number = 50;
    private onUpdate: (data: StatisticalData) => void;
    private countdown: number = 5;
    private countdownInterval: number | undefined;
    private currentSymbol: string = "R_100";
    
    // Prediction Stability Logic
    private lockedPrediction: { digit: number; confidence: number } | null = null;
    
    // Core Ensemble State
    private readonly ensembleWeights = { m1: 0.40, m2: 0.40, fr: 0.20 };
    private emaFrequencies: number[] = new Array(10).fill(0.1);
    private readonly EMA_ALPHA = 0.1;

    constructor(onUpdate: (data: StatisticalData) => void) {
        this.onUpdate = onUpdate;
    }

    public connect(symbol: string = "R_100") {
        this.currentSymbol = symbol;
        this.digits = []; 
        this.emaFrequencies = new Array(10).fill(0.1);
        this.lastEpoch = 0;
        this.lockedPrediction = null;
        
        if (this.socket) {
            this.socket.onclose = null;
            this.socket.close();
        }

        this.socket = new WebSocket("wss://ws.binaryws.com/websockets/v3?app_id=1089");

        this.socket.onopen = () => {
            console.log(`Connected to Deriv for ${symbol}`);
            this.socket?.send(JSON.stringify({ ticks: symbol, subscribe: 1 }));
            this.startCountdown();
            toast.success(`Connected to ${symbol}`);
            
            const pingInterval = setInterval(() => {
                if (this.socket?.readyState === WebSocket.OPEN) {
                    this.socket.send(JSON.stringify({ ping: 1 }));
                } else {
                    clearInterval(pingInterval);
                }
            }, 30000);
        };

        this.socket.onmessage = (msg) => {
            const data: DerivTickResponse = JSON.parse(msg.data);
            if (data.error) {
                toast.error(`Deriv Error (${data.error.code}): ${data.error.message}`);
                return;
            }
            if (data.tick) {
                const now = Date.now() / 1000;
                this.executionGap = (now - data.tick.epoch) * 1000;
                this.lastEpoch = data.tick.epoch;

                let lastDigit = 0;
                if (data.tick.display_value) {
                    const dv = data.tick.display_value;
                    lastDigit = parseInt(dv[dv.length - 1]);
                } else {
                    let decimals = SYMBOL_DECIMALS[this.currentSymbol] ?? 2;
                    if (data.tick.pip_size !== undefined && data.tick.pip_size >= 0) {
                        decimals = data.tick.pip_size;
                    }
                    const quoteStr = data.tick.quote.toFixed(decimals);
                    lastDigit = parseInt(quoteStr[quoteStr.length - 1]);
                }
                
                if (!isNaN(lastDigit)) {
                    this.addDigit(lastDigit);
                }
            }
        };

        this.socket.onclose = () => {
            this.stopCountdown();
            setTimeout(() => {
                if (this.socket?.readyState !== WebSocket.OPEN) {
                    this.connect(this.currentSymbol);
                }
            }, 30000);
        };
    }

    public disconnect() {
        if (this.socket) {
            this.socket.onclose = null;
            this.socket.close();
            this.socket = null;
        }
        this.stopCountdown();
    }

    private addDigit(digit: number) {
        for (let i = 0; i < 10; i++) {
            const target = (i === digit) ? 1.0 : 0.0;
            this.emaFrequencies[i] = (this.EMA_ALPHA * target) + ((1 - this.EMA_ALPHA) * this.emaFrequencies[i]);
        }

        this.digits.push(digit);
        if (this.digits.length > this.FIXED_WINDOW_SIZE) {
            this.digits.shift();
        }

        this.runAnalysis(digit);
    }

    private startCountdown() {
        this.stopCountdown();
        this.countdown = 5;
        
        // Lock initial prediction if possible
        if (this.digits.length >= 10) {
            this.lockedPrediction = this.getEnsemblePrediction();
        }

        this.countdownInterval = window.setInterval(() => {
            this.countdown -= 1;
            
            if (this.countdown < 0) {
                this.countdown = 5;
                // Generate and lock new prediction only at the start of the 5s cycle
                if (this.digits.length >= 10) {
                    this.lockedPrediction = this.getEnsemblePrediction();
                }
            }
            
            if (this.digits.length > 0) {
                this.runAnalysis(this.digits[this.digits.length - 1]);
            }
        }, 1000);
    }

    private stopCountdown() {
        if (this.countdownInterval) window.clearInterval(this.countdownInterval);
    }

    private runAnalysis(lastTick: number) {
        if (this.digits.length < 5) return;

        // Ensure we always have a locked prediction during the countdown
        if (!this.lockedPrediction && this.digits.length >= 10) {
            this.lockedPrediction = this.getEnsemblePrediction();
        }

        const stats: StatisticalData = {
            digits: this.digits,
            markovMatrix: this.calculateMarkov(),
            entropy: this.calculateEntropy(),
            biasIndex: this.calculateBiasIndex(),
            zScores: this.calculateZScores(),
            acf: this.calculateACF(),
            hurst: this.calculateHurst(),
            chaosIndex: this.calculateChaosIndex(),
            hotDigits: this.calculateHotCold(true),
            coldDigits: this.calculateHotCold(false),
            splits: this.calculateSplits(),
            patterns: this.calculatePatterns(),
            chiSquare: this.calculateChiSquare(),
            prediction: this.lockedPrediction || this.getEnsemblePrediction(),
            countdown: this.countdown,
            lastTick,
            latency: this.executionGap,
            windowSize: this.FIXED_WINDOW_SIZE,
            systemStatus: {
                isReady: this.digits.length >= this.MIN_DATA_POINTS,
                dataPoints: this.digits.length,
                connectionStable: this.socket?.readyState === WebSocket.OPEN,
                latencyHealth: this.executionGap < 150 ? "optimal" : this.executionGap < 300 ? "warning" : "critical"
            }
        };

        this.onUpdate(stats);
    }

    private calculateMarkov(): number[][] {
        const matrix = Array.from({ length: 10 }, () => Array(10).fill(0));
        const lookback = Math.min(this.digits.length, 200);
        const relevantDigits = this.digits.slice(-lookback);
        
        for (let i = 0; i < relevantDigits.length - 1; i++) {
            const current = relevantDigits[i];
            const next = relevantDigits[i + 1];
            if (current >= 0 && current < 10 && next >= 0 && next < 10) {
                matrix[current][next]++;
            }
        }
        return matrix.map(row => {
            const sum = row.reduce((a, b) => a + b, 0);
            return sum === 0 ? row.map(() => 0.1) : row.map(v => v / sum);
        });
    }

    private calculateEntropy(): number {
        const counts = new Array(10).fill(0);
        this.digits.forEach(d => counts[d]++);
        const n = this.digits.length;
        let entropy = 0;
        counts.forEach(c => {
            if (c > 0) {
                const p = c / n;
                entropy -= p * Math.log2(p);
            }
        });
        return entropy;
    }

    private calculateBiasIndex(): number {
        const counts = new Array(10).fill(0);
        this.digits.forEach(d => counts[d]++);
        const n = this.digits.length;
        const expected = n / 10;
        let sumSqDiff = 0;
        counts.forEach(c => sumSqDiff += Math.pow(c - expected, 2));
        const maxVar = Math.pow(n - expected, 2) + 9 * Math.pow(expected, 2);
        return Math.sqrt(sumSqDiff / (maxVar || 1));
    }

    private calculateZScores(): number[] {
        const counts = new Array(10).fill(0);
        this.digits.forEach(d => counts[d]++);
        const n = this.digits.length;
        const p = 0.1;
        const expected = n * p;
        const stdDev = Math.sqrt(n * p * (1 - p));
        return counts.map(c => (c - expected) / (stdDev || 1));
    }

    private calculateACF(): number[] {
        const lags = [1, 2, 3, 4, 5];
        const n = this.digits.length;
        if (n < 10) return new Array(5).fill(0);
        const mean = this.digits.reduce((a, b) => a + b, 0) / n;
        const variance = this.digits.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;

        return lags.map(lag => {
            let covar = 0;
            for (let i = 0; i < n - lag; i++) {
                covar += (this.digits[i] - mean) * (this.digits[i + lag] - mean);
            }
            covar /= (n - lag);
            return variance < 0.0001 ? 0 : covar / variance;
        });
    }

    /**
     * Hurst Exponent (H): Measures long-term memory of time series.
     * H < 0.5: Mean-reverting (Anti-persistent)
     * H = 0.5: Random Walk (Brownian Motion)
     * H > 0.5: Trending (Persistent)
     */
    private calculateHurst(): number {
        const n = this.digits.length;
        if (n < 20) return 0.5;
        
        const mean = this.digits.reduce((a, b) => a + b, 0) / n;
        const y = this.digits.map(d => d - mean);
        const z = new Array(n);
        let sum = 0;
        for (let i = 0; i < n; i++) {
            sum += y[i];
            z[i] = sum;
        }

        const range = Math.max(...z) - Math.min(...z);
        const stdDev = Math.sqrt(this.digits.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n);
        
        if (stdDev === 0) return 0.5;
        
        const rs = range / stdDev;
        return Math.log10(rs) / Math.log10(n);
    }

    /**
     * Chaos Index: Measures the divergence of orbits (Lyapunov-inspired).
     * High value = Unpredictable market regime.
     */
    private calculateChaosIndex(): number {
        const n = this.digits.length;
        if (n < 10) return 0;
        let divergence = 0;
        for (let i = 0; i < n - 2; i++) {
            divergence += Math.abs(this.digits[i+1] - this.digits[i]);
        }
        return (divergence / (n - 1)) / 10; // Normalized 0-1
    }

    private calculateHotCold(hot: boolean): number[] {
        const win = this.digits.slice(-40);
        const counts = new Array(10).fill(0);
        win.forEach(d => counts[d]++);
        const indexed = counts.map((count, digit) => ({ count, digit }));
        indexed.sort((a, b) => hot ? b.count - a.count : a.count - b.count);
        return indexed.slice(0, 3).map(i => i.digit);
    }

    private calculateSplits() {
        const n = this.digits.length || 1;
        const evenCount = this.digits.filter(d => d % 2 === 0).length;
        const highCount = this.digits.filter(d => d >= 5).length;
        return { 
            even: evenCount / n, 
            odd: (n - evenCount) / n, 
            high: highCount / n, 
            low: (n - highCount) / n 
        };
    }

    private calculatePatterns() {
        const bigrams: Record<string, number> = {};
        const trigrams: Record<string, number> = {};
        const win = this.digits.slice(-100);

        for (let i = 0; i < win.length - 1; i++) {
            const b = `${win[i]}${win[i + 1]}`;
            bigrams[b] = (bigrams[b] || 0) + 1;
            if (i < win.length - 2) {
                const t = `${win[i]}${win[i + 1]}${win[i + 2]}`;
                trigrams[t] = (trigrams[t] || 0) + 1;
            }
        }

        const sortedB = Object.entries(bigrams).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
        const sortedT = Object.entries(trigrams).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
        return { bigrams: sortedB, trigrams: sortedT };
    }

    private calculateChiSquare() {
        const counts = new Array(10).fill(0);
        this.digits.forEach(d => counts[d]++);
        const expected = this.digits.length / 10;
        const uniformity = counts.reduce((acc, c) => acc + (Math.pow(c - expected, 2) / (expected || 1)), 0);

        const n = this.digits.length;
        const transitionCount = n - 1;
        let independence = 0;
        const matrix = Array.from({ length: 10 }, () => Array(10).fill(0));
        for (let i = 0; i < n - 1; i++) matrix[this.digits[i]][this.digits[i + 1]]++;
        
        for (let i = 0; i < 10; i++) {
            for (let j = 0; j < 10; j++) {
                const obs = matrix[i][j];
                const exp = (counts[i] * counts[j]) / (transitionCount || 1);
                if (exp > 0) independence += Math.pow(obs - exp, 2) / exp;
            }
        }

        return { uniformity, independence };
    }

    private getEnsemblePrediction(): { digit: number; confidence: number } {
        if (this.digits.length < 5) return { digit: 0, confidence: 0 };
        
        const last = this.digits[this.digits.length - 1];
        const prevLast = this.digits[this.digits.length - 2];
        const scores = new Array(10).fill(0);
        
        const markov1 = this.calculateMarkov();
        markov1[last].forEach((p, d) => scores[d] += p * this.ensembleWeights.m1);

        let found2nd = false;
        const secondOrderScores = new Array(10).fill(0);
        const win = this.digits.slice(-150);
        for (let i = 0; i < win.length - 2; i++) {
            if (win[i] === prevLast && win[i+1] === last) {
                secondOrderScores[win[i+2]]++;
                found2nd = true;
            }
        }
        if (found2nd) {
            const sum = secondOrderScores.reduce((a, b) => a + b, 0);
            secondOrderScores.forEach((c, d) => scores[d] += (c / sum) * this.ensembleWeights.m2);
        } else {
            markov1[last].forEach((p, d) => scores[d] += p * this.ensembleWeights.m2);
        }

        const sumEma = this.emaFrequencies.reduce((a, b) => a + b, 0);
        const invEmaScores = this.emaFrequencies.map(f => (sumEma / (f || 0.01)));
        const totalInv = invEmaScores.reduce((a, b) => a + b, 0);
        invEmaScores.forEach((s, d) => scores[d] += (s / totalInv) * this.ensembleWeights.fr);

        // Adjust confidence by Hurst Exponent and Entropy
        const h = this.calculateHurst();
        const e = this.calculateEntropy();
        const bestDigit = scores.indexOf(Math.max(...scores));
        const rawConfidence = Math.max(...scores);
        
        // Hurst Penalty: If series is random (H=0.5) or highly chaotic, reduce confidence
        const hurstMultiplier = Math.abs(h - 0.5) * 2; // Scales to 0 when random, 1 when highly trending/anti-persistent
        const entropyMultiplier = (3.32 - e) / 3.32; // Normalizes entropy (max ~3.32 for 10 digits)
        
        let confidence = (rawConfidence * 150) * (0.7 + (0.3 * hurstMultiplier)) * (0.8 + (0.2 * entropyMultiplier));
        confidence = Math.min(99.9, Math.max(1, confidence));
        
        return { digit: bestDigit, confidence };
    }
}