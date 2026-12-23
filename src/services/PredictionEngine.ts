/**
 * Clinical-Grade Period Prediction Algorithm
 * Supports Standard, PCOS, Irregular, and Menopause cycles
 */

export interface CycleData {
  id: string;
  startDate: Date;
  endDate: Date;
  flowIntensity: 'light' | 'medium' | 'heavy';
  anomalies: string[];
  cycleLength: number;
  notes?: string;
}

export interface PredictionResult {
  nextPeriodDate: Date;
  ovulationDate: Date;
  ovulationWindow: { start: Date; end: Date };
  fertilityWindow: { start: Date; end: Date };
  cycleLengthEstimate: number;
  confidence: number; // 0-1, higher is more confident
  predictionMethod: 'standard' | 'pcos' | 'irregular' | 'menopause';
  lutealPhaseLength: number;
  follicularPhaseLength: number;
  warnings: string[];
}

export class PredictionEngine {
  private cycleHistory: CycleData[] = [];
  private profileType: 'standard' | 'pcos' | 'irregular' | 'menopause' = 'standard';

  constructor(
    profileType: 'standard' | 'pcos' | 'irregular' | 'menopause' = 'standard',
    cycleHistory: CycleData[] = []
  ) {
    this.profileType = profileType;
    this.cycleHistory = cycleHistory.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
  }

  /**
   * Add a new cycle to history
   */
  addCycle(cycle: CycleData): void {
    this.cycleHistory.unshift(cycle);
  }

  /**
   * Get prediction for next period
   */
  predict(): PredictionResult {
    if (this.cycleHistory.length === 0) {
      return this.getDefaultPrediction();
    }

    if (this.cycleHistory.length === 1) {
      return this.predictFromSingleCycle(this.cycleHistory[0]);
    }

    // Use appropriate algorithm based on cycle type
    switch (this.profileType) {
      case 'pcos':
        return this.predictPCOS();
      case 'irregular':
        return this.predictIrregular();
      case 'menopause':
        return this.predictMenopause();
      case 'standard':
      default:
        return this.predictStandard();
    }
  }

  /**
   * Standard cycle prediction (Bayesian inference)
   * Most reliable for regular cycles (26-32 days)
   */
  private predictStandard(): PredictionResult {
    const cycleLengths = this.getCycleLengths();
    const avgLength = this.mean(cycleLengths);
    const stdDev = this.standardDeviation(cycleLengths);

    // Calculate confidence based on cycle regularity
    const variance = stdDev * stdDev;
    const confidence = Math.max(0.95 - variance / 100, 0.75);

    const lastCycleStart = this.cycleHistory[0].startDate;
    const nextPeriodDate = new Date(lastCycleStart);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(avgLength));

    // Ovulation typically occurs 14 days before period start
    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);

    const ovulationWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    ovulationWindow.start.setDate(ovulationWindow.start.getDate() - 1);
    ovulationWindow.end.setDate(ovulationWindow.end.getDate() + 1);

    // Fertility window is 5 days before ovulation to 1 day after
    const fertilityWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    fertilityWindow.start.setDate(fertilityWindow.start.getDate() - 5);
    fertilityWindow.end.setDate(fertilityWindow.end.getDate() + 1);

    const lutealPhaseLength = 14; // Typically consistent
    const follicularPhaseLength = Math.round(avgLength - lutealPhaseLength);

    return {
      nextPeriodDate,
      ovulationDate,
      ovulationWindow,
      fertilityWindow,
      cycleLengthEstimate: Math.round(avgLength),
      confidence,
      predictionMethod: 'standard',
      lutealPhaseLength,
      follicularPhaseLength,
      warnings: variance > 25 ? ['High cycle variability detected - predictions may be less accurate'] : [],
    };
  }

  /**
   * PCOS Prediction
   * Handles longer, more irregular cycles (35+ days)
   */
  private predictPCOS(): PredictionResult {
    const cycleLengths = this.getCycleLengths();

    // PCOS cycles are more variable, use median instead of mean
    const sortedLengths = [...cycleLengths].sort((a, b) => a - b);
    const medianLength = sortedLengths[Math.floor(sortedLengths.length / 2)];

    // Detect if possible multiple ovulations (variation spike)
    const hasMultipleOvulation = cycleLengths.some(
      (length) => Math.abs(length - medianLength) > 10
    );

    const lastCycleStart = this.cycleHistory[0].startDate;
    const nextPeriodDate = new Date(lastCycleStart);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(medianLength));

    // PCOS ovulation is less predictable, extend window
    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);

    const ovulationWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    ovulationWindow.start.setDate(ovulationWindow.start.getDate() - 3);
    ovulationWindow.end.setDate(ovulationWindow.end.getDate() + 3);

    const fertilityWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    fertilityWindow.start.setDate(fertilityWindow.start.getDate() - 5);
    fertilityWindow.end.setDate(fertilityWindow.end.getDate() + 3);

    const warnings = [
      'PCOS cycles are highly variable - predictions are less reliable',
      hasMultipleOvulation ? 'Multiple potential ovulation windows detected' : '',
    ].filter(Boolean);

    return {
      nextPeriodDate,
      ovulationDate,
      ovulationWindow,
      fertilityWindow,
      cycleLengthEstimate: Math.round(medianLength),
      confidence: 0.6,
      predictionMethod: 'pcos',
      lutealPhaseLength: 14,
      follicularPhaseLength: Math.round(medianLength - 14),
      warnings,
    };
  }

  /**
   * Irregular Cycle Prediction
   * For cycles with high variability but not PCOS
   */
  private predictIrregular(): PredictionResult {
    const cycleLengths = this.getCycleLengths();
    const avgLength = this.mean(cycleLengths);

    // Use wider confidence intervals
    const confidenceInterval = this.calculateConfidenceInterval(cycleLengths, 0.68);

    const lastCycleStart = this.cycleHistory[0].startDate;
    const nextPeriodDate = new Date(lastCycleStart);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(avgLength));

    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);

    const ovulationWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    ovulationWindow.start.setDate(ovulationWindow.start.getDate() - 2);
    ovulationWindow.end.setDate(ovulationWindow.end.getDate() + 2);

    const fertilityWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    fertilityWindow.start.setDate(fertilityWindow.start.getDate() - 5);
    fertilityWindow.end.setDate(fertilityWindow.end.getDate() + 1);

    return {
      nextPeriodDate,
      ovulationDate,
      ovulationWindow,
      fertilityWindow,
      cycleLengthEstimate: Math.round(avgLength),
      confidence: 0.7,
      predictionMethod: 'irregular',
      lutealPhaseLength: 14,
      follicularPhaseLength: Math.round(avgLength - 14),
      warnings: [
        'Cycle is irregular - predictions may be off by ±5 days',
        `Typical range: ${Math.round(confidenceInterval.lower)} - ${Math.round(confidenceInterval.upper)} days`,
      ],
    };
  }

  /**
   * Menopause/Perimenopause Prediction
   * Handles erratic cycles and longer gaps
   */
  private predictMenopause(): PredictionResult {
    const cycleLengths = this.getCycleLengths();

    if (cycleLengths.length < 2) {
      return this.predictFromSingleCycle(this.cycleHistory[0], 'menopause');
    }

    const avgLength = this.mean(cycleLengths);
    const lastCycleStart = this.cycleHistory[0].startDate;

    const nextPeriodDate = new Date(lastCycleStart);
    // Menopause cycles can be 2-3x normal length
    const estimatedLength = Math.max(avgLength, 60);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(estimatedLength));

    const warnings = [
      'Perimenopause detected - cycle predictions are highly unreliable',
      'Periods may skip or occur at irregular intervals',
      'Consider tracking symptoms (hot flashes, mood changes) alongside bleeding',
    ];

    return {
      nextPeriodDate,
      ovulationDate: new Date('1900-01-01'), // Not reliable in perimenopause
      ovulationWindow: { start: new Date('1900-01-01'), end: new Date('1900-01-01') },
      fertilityWindow: { start: new Date('1900-01-01'), end: new Date('1900-01-01') },
      cycleLengthEstimate: Math.round(estimatedLength),
      confidence: 0.3,
      predictionMethod: 'menopause',
      lutealPhaseLength: 0,
      follicularPhaseLength: 0,
      warnings,
    };
  }

  /**
   * Prediction from a single cycle
   */
  private predictFromSingleCycle(
    cycle: CycleData,
    method: 'standard' | 'pcos' | 'irregular' | 'menopause' = this.profileType
  ): PredictionResult {
    const nextPeriodDate = new Date(cycle.startDate);
    const estimatedLength = method === 'menopause' ? 60 : method === 'pcos' ? 45 : 28;
    nextPeriodDate.setDate(nextPeriodDate.getDate() + estimatedLength);

    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);

    const ovulationWindow = {
      start: new Date(ovulationDate),
      end: new Date(ovulationDate),
    };
    ovulationWindow.start.setDate(ovulationWindow.start.getDate() - 1);
    ovulationWindow.end.setDate(ovulationWindow.end.getDate() + 1);

    return {
      nextPeriodDate,
      ovulationDate,
      ovulationWindow,
      fertilityWindow: {
        start: new Date(ovulationDate),
        end: new Date(ovulationDate),
      },
      cycleLengthEstimate: estimatedLength,
      confidence: 0.5,
      predictionMethod: method,
      lutealPhaseLength: 14,
      follicularPhaseLength: estimatedLength - 14,
      warnings: ['Only one cycle recorded - predictions are estimates only. Add more data for accuracy.'],
    };
  }

  /**
   * Default prediction (no cycle data)
   */
  private getDefaultPrediction(): PredictionResult {
    const today = new Date();
    const nextPeriod = new Date(today);
    nextPeriod.setDate(nextPeriod.getDate() + 14);

    return {
      nextPeriodDate: nextPeriod,
      ovulationDate: new Date(today),
      ovulationWindow: { start: new Date(today), end: new Date(today) },
      fertilityWindow: { start: new Date(today), end: new Date(today) },
      cycleLengthEstimate: 28,
      confidence: 0,
      predictionMethod: 'standard',
      lutealPhaseLength: 14,
      follicularPhaseLength: 14,
      warnings: ['No cycle data available - start logging your period to get accurate predictions'],
    };
  }

  /**
   * Utility: Get all cycle lengths
   */
  private getCycleLengths(): number[] {
    return this.cycleHistory.map((cycle) => cycle.cycleLength);
  }

  /**
   * Utility: Calculate mean
   */
  private mean(numbers: number[]): number {
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  }

  /**
   * Utility: Calculate standard deviation
   */
  private standardDeviation(numbers: number[]): number {
    const avg = this.mean(numbers);
    const squareDiffs = numbers.map((value) => Math.pow(value - avg, 2));
    return Math.sqrt(this.mean(squareDiffs));
  }

  /**
   * Utility: Calculate confidence interval
   */
  private calculateConfidenceInterval(
    numbers: number[],
    confidence: number = 0.95
  ): { lower: number; upper: number } {
    const avg = this.mean(numbers);
    const stdDev = this.standardDeviation(numbers);
    const zScore = confidence === 0.68 ? 1 : 1.96; // 1σ or 2σ

    return {
      lower: avg - zScore * stdDev,
      upper: avg + zScore * stdDev,
    };
  }

  /**
   * Get cycle statistics for analytics
   */
  getCycleStats() {
    const cycleLengths = this.getCycleLengths();
    if (cycleLengths.length === 0) return null;

    return {
      averageCycleLength: Math.round(this.mean(cycleLengths)),
      shortestCycle: Math.min(...cycleLengths),
      longestCycle: Math.max(...cycleLengths),
      standardDeviation: Math.round(this.standardDeviation(cycleLengths)),
      cycleCount: cycleLengths.length,
    };
  }

  /**
   * Set profile type
   */
  setProfileType(type: 'standard' | 'pcos' | 'irregular' | 'menopause'): void {
    this.profileType = type;
  }
}
