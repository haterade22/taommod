import { STATUS_LABELS, type Status } from './systems';

export interface HomeEssayInput {
  slug: string;
  title: string;
  date: Date;
  order: number;
  status: Status;
  track: string;
  // The day the system landed on trunk; only an essay about a built system has one.
  built?: Date;
}

export interface HomePublicBuildInput {
  modVersion: string;
  released: string;
}

export interface HomeBandData {
  system: {
    title: string;
    href: string;
    statusLabel: string;
  } | null;
  newsletter: {
    title: string;
    href: string;
    dateLabel: string;
  } | null;
  publicBuild: {
    modVersion: string;
    releasedLabel: string;
    href: string;
  };
}

export const NEWSLETTER_TRACK = 'Monthly';

const newsDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const buildDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function newestBy<T extends { order: number }>(items: readonly T[], when: (item: T) => Date): T | null {
  const sorted = [...items].sort((a, b) => when(b).getTime() - when(a).getTime() || b.order - a.order);
  return sorted[0] ?? null;
}

export function formatBuildDate(isoDate: string): string {
  return buildDateFormatter.format(new Date(`${isoDate}T12:00:00Z`));
}

export function selectHomeBand(input: {
  essays: readonly HomeEssayInput[];
  publicBuild: HomePublicBuildInput;
}): HomeBandData {
  const built = input.essays.filter((essay): essay is HomeEssayInput & { built: Date } => essay.built !== undefined);
  const newestSystem = newestBy(built, (essay) => essay.built);
  const newestLetter = newestBy(
    input.essays.filter((essay) => essay.track === NEWSLETTER_TRACK),
    (essay) => essay.date,
  );

  return {
    system: newestSystem
      ? {
          title: newestSystem.title,
          href: `/systems/${newestSystem.slug}/`,
          statusLabel: STATUS_LABELS[newestSystem.status],
        }
      : null,
    newsletter: newestLetter
      ? {
          title: newestLetter.title,
          href: `/systems/${newestLetter.slug}/`,
          dateLabel: newsDateFormatter.format(newestLetter.date),
        }
      : null,
    publicBuild: {
      modVersion: input.publicBuild.modVersion,
      releasedLabel: formatBuildDate(input.publicBuild.released),
      href: '/mod-info/features/',
    },
  };
}
