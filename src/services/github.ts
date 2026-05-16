const BASE_URL = "https://api.github.com";

export interface GithubProfile {
    login: string;
    accountAge: number;
    public_repos: number;
    followers: number;
    following: number;
    bio: string | null;
    topLanguages: string[];
    totalStars: number;
    totalForks: number;
    emptyRepos: number;
    activeRepos: number;
    forkedRepos: number;
    avatar_url: string;
    name: string | null;
    html_url: string;
}

const fetchJSON = async (url: string) => {
    const res = await fetch(url, {
        headers: {
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error(`Github API error :  ${res.status}`);
    return res.json();
};

export const getGitHubProfile = async (
    username: string,
): Promise<GithubProfile> => {
    const [user, repos] = await Promise.all([
        fetchJSON(`${BASE_URL}/users/${username}`),
        fetchJSON(
            `${BASE_URL}/users/${username}/repos?per_page=100&sort=updated`,
        ),
    ]);
    const accountAge = Math.floor(
        (Date.now() - new Date(user.created_at).getTime()) /
            (1000 * 60 * 60 * 24 * 365),
    );

    const langCount: Record<string, number> = {};
    for (const repo of repos) {
        if (repo.language) {
            langCount[repo.language] = (langCount[repo.language] ?? 0) + 1;
        }
    }
    const topLanguages = Object.entries(langCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([lang]) => lang);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    return {
        login: user.login,
        name: user.name,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
        bio: user.bio,
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following,
        accountAge,
        topLanguages,
        totalStars: repos.reduce(
            (sum: number, r: any) => sum + r.stargazers_count,
            0,
        ),
        totalForks: repos.reduce(
            (sum: number, r: any) => sum + r.forks_count,
            0,
        ),
        emptyRepos: repos.filter((r: any) => !r.description).length,
        activeRepos: repos.filter(
            (r: any) => new Date(r.updated_at) > sixMonthsAgo,
        ).length,
        forkedRepos: repos.filter((r: any) => r.fork).length,
    };
};
