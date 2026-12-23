type SymptomLike = {
  symptoms: Record<string, number | string>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function getCycleLength(startDate: string, endDate: string): number {
  return Math.round((toUtcDate(endDate).getTime() - toUtcDate(startDate).getTime()) / DAY_MS) + 1;
}

export function buildMonthDays(month: Date): string[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();

  return Array.from({ length: totalDays }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${day}`;
  });
}

export function getSymptomSummary(records: SymptomLike[]) {
  const totals = new Map<string, { count: number; severityTotal: number }>();

  records.forEach((record) => {
    Object.entries(record.symptoms).forEach(([name, severity]) => {
      if (typeof severity !== 'number') return;
      const current = totals.get(name) ?? { count: 0, severityTotal: 0 };
      totals.set(name, {
        count: current.count + 1,
        severityTotal: current.severityTotal + severity,
      });
    });
  });

  return [...totals.entries()]
    .map(([name, value]) => ({
      name,
      count: value.count,
      averageSeverity: value.severityTotal / value.count,
    }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name));
}
