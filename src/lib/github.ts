import type { Locale, Project } from "@/types/portfolio";

type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  pushed_at: string;
};

const DEFAULT_GITHUB_USERNAME = "FelipeRicardo5";
const REQUIRED_TOPIC = "portfolio";
const FEATURED_TOPIC = "featured";
const CONTROL_TOPICS = new Set([REQUIRED_TOPIC, FEATURED_TOPIC]);

function normalizeUrl(url?: string): string {
  return (url ?? "").trim().replace(/\/+$/, "").toLowerCase();
}

function buildTechList(repo: GitHubRepo): string[] {
  const topics = (repo.topics ?? []).filter((topic) => !CONTROL_TOPICS.has(topic.toLowerCase()));
  if (repo.language) {
    const hasLanguage = topics.some((topic) => topic.toLowerCase() === repo.language?.toLowerCase());
    if (!hasLanguage) {
      return [repo.language, ...topics];
    }
  }
  return topics;
}

export async function fetchPortfolioRepos(locale: Locale, fallbackProjects: Project[]): Promise<Project[]> {
  const username = process.env.GITHUB_USERNAME?.trim() || DEFAULT_GITHUB_USERNAME;
  const token = process.env.GITHUB_TOKEN?.trim();

  try {
    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "felipericardo-portfolio",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      headers,
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return fallbackProjects;
    }

    const repos = (await response.json()) as GitHubRepo[];
    const filtered = repos
      .filter((repo) => !repo.fork && !repo.archived)
      .filter((repo) => (repo.topics ?? []).some((topic) => topic.toLowerCase() === REQUIRED_TOPIC));

    if (filtered.length === 0) {
      return fallbackProjects;
    }

    filtered.sort((a, b) => {
      const aFeatured = (a.topics ?? []).some((t) => t.toLowerCase() === FEATURED_TOPIC) ? 1 : 0;
      const bFeatured = (b.topics ?? []).some((t) => t.toLowerCase() === FEATURED_TOPIC) ? 1 : 0;
      if (aFeatured !== bFeatured) {
        return bFeatured - aFeatured;
      }
      return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
    });

    const fallbackByUrl = new Map(fallbackProjects.map((project) => [normalizeUrl(project.githubUrl), project]));

    return filtered.map((repo) => {
      const match = fallbackByUrl.get(normalizeUrl(repo.html_url));
      const tech = buildTechList(repo);
      const liveUrl = repo.homepage?.trim() || match?.liveUrl || undefined;
      const defaultSummary = locale === "pt-br" ? "Repositório público no GitHub." : "Public repository on GitHub.";

      return {
        id: match?.id ?? repo.name.toLowerCase(),
        title: match?.title ?? repo.name,
        summary: repo.description?.trim() || match?.summary || defaultSummary,
        tech: tech.length > 0 ? tech : (match?.tech ?? []),
        problem: match?.problem ?? "",
        solution: match?.solution ?? "",
        impact: match?.impact ?? "",
        githubUrl: repo.html_url,
        liveUrl,
        linkStatus: repo.html_url || liveUrl ? "ready" : "coming_soon",
      };
    });
  } catch {
    return fallbackProjects;
  }
}
