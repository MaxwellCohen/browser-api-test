export type FrameworkId =
  | "app-router"
  | "pages-router"
  | "tanstack-start"
  | "waku";

export type FailureRouteKind = "without-use-client" | "without-suspense";

export type FrameworkFailureRoute = {
  path: string;
  kind: FailureRouteKind;
  label: string;
};

export type FrameworkMeta = {
  id: FrameworkId;
  label: string;
  shortLabel: string;
  port: number;
  model: string;
  expectFallbackCount: number;
  failureRoutes: FrameworkFailureRoute[];
};

export const FRAMEWORKS: ReadonlyArray<FrameworkMeta>;

export function getFramework(id: FrameworkId): FrameworkMeta;
export function frameworkDevUrl(port: number, hostname?: string): string;
export function formatComparisonMarkdown(
  rows: Array<{
    id: string;
    label: string;
    reachable: boolean;
    homePassed?: boolean;
    fallbackCount?: number;
    detail?: string;
  }>,
): string;
