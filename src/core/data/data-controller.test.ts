import { describe, expect, it, vi } from 'vitest';

import type { CycleRecord } from '../../services/StorageService';
import { createDataController } from './controller';
import type { DataStorage } from './controller';

const makeCycle = (id: string): CycleRecord => ({
  id,
  startDate: '2026-09-01',
  endDate: '2026-09-05',
  flowIntensity: 'medium',
  anomalies: [],
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-01T00:00:00.000Z',
});

type PendingRead = { snapshot: CycleRecord[]; resolve: () => void };

const makeRaceStorage = () => {
  let cycles: CycleRecord[] = [];
  const reads: PendingRead[] = [];

  const storage: DataStorage = {
    getCycles() {
      const snapshot = cycles.slice();
      return new Promise<CycleRecord[]>((resolve) => {
        reads.push({ snapshot, resolve: () => resolve(snapshot) });
      });
    },
    getSymptoms: async () => [],
    getFertilityLogs: async () => [],
    getMedications: async () => [],
    getDoseLogs: async () => [],
    getPregnancyRecord: async () => null,
    getInsights: async () => [],
    getSettings: async () => null,
    getProfile: async () => null,
  };

  return {
    storage,
    pushCycle(cycle: CycleRecord) {
      cycles = [...cycles, cycle];
    },
    takeReads(): PendingRead[] {
      return reads.splice(0);
    },
    get cyclesSnapshot() {
      return cycles.map((cycle) => cycle.id);
    },
  };
};

const flushMicrotasks = (): Promise<void> => Promise.resolve();

const drainUntilSettled = async (
  fake: ReturnType<typeof makeRaceStorage>,
  promise: Promise<unknown>
): Promise<void> => {
  let settled = false;
  void promise.then(
    () => {
      settled = true;
    },
    () => {
      settled = true;
    }
  );
  for (;;) {
    const pending = fake.takeReads();
    for (const read of pending.slice().reverse()) {
      read.resolve();
    }
    await flushMicrotasks();
    if (settled) return;
  }
};

describe('createDataController', () => {
  it('drops a stale refresh that resolves after a newer one', async () => {
    const fake = makeRaceStorage();
    const controller = createDataController(fake.storage);

    fake.pushCycle(makeCycle('A'));
    const firstRefresh = controller.refresh();
    fake.pushCycle(makeCycle('B'));
    const secondRefresh = controller.refresh();

    const [read1, read2] = fake.takeReads();
    expect(read1.snapshot.map((cycle) => cycle.id)).toEqual(['A']);
    expect(read2.snapshot.map((cycle) => cycle.id)).toEqual(['A', 'B']);

    read2.resolve();
    read1.resolve();
    await Promise.all([firstRefresh, secondRefresh]);

    expect(controller.getData().cycles.map((cycle) => cycle.id)).toEqual([
      'A',
      'B',
    ]);
  });

  it('serializes concurrent writes so no write is lost to a stale refresh', async () => {
    const fake = makeRaceStorage();
    const controller = createDataController(fake.storage);

    const writeA = controller.write(async () => {
      fake.pushCycle(makeCycle('A'));
    });
    const writeB = controller.write(async () => {
      fake.pushCycle(makeCycle('B'));
    });

    await drainUntilSettled(fake, Promise.all([writeA, writeB]));

    expect(controller.getData().cycles.map((cycle) => cycle.id)).toEqual([
      'A',
      'B',
    ]);
    expect(fake.cyclesSnapshot).toEqual(['A', 'B']);
  });

  it('rethrows write errors to the caller after logging them', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fake = makeRaceStorage();
    const controller = createDataController(fake.storage);

    await expect(
      controller.write(async () => {
        throw new Error('disk full');
      })
    ).rejects.toThrow('disk full');
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });
});
