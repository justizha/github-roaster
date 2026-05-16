import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY, // ← fix 1
    dangerouslyAllowBrowser: true,
});

export interface RoastResult {
    summary: string;
    score: number;
    verdict: string;
}

const buildPrompt = (profileData: any): string => {
    return `
You are a brutally honest, savage but funny code reviewer doing a roast of a GitHub profile.
Be specific, be funny, be mean but not cruel. Reference their actual data.
Do NOT be generic. If they have few repos, call it out. If they have many forks and no original work, roast them for it.

Here is the GitHub profile data:
- Username: ${profileData.login}
- Account age: ${profileData.accountAge} years
- Public repos: ${profileData.public_repos}
- Followers: ${profileData.followers}
- Following: ${profileData.following}
- Bio: ${profileData.bio || "no bio — classic"}
- Most used languages: ${profileData.topLanguages.join(", ") || "none detected"}
- Total stars received: ${profileData.totalStars}
- Total forks received: ${profileData.totalForks}
- Empty repos (no description): ${profileData.emptyRepos}
- Repos updated in last 6 months: ${profileData.activeRepos}
- Total repos forked from others: ${profileData.forkedRepos}

Respond ONLY in this exact JSON format, no extra text, no markdown backticks:
{
  "summary": "your 6-7 sentence roast here",
  "score": <number 1-10>,
  "verdict": "one short brutal verdict label like 'Glorified Copy Paster' or 'README Collector'"
}
`;
};

export const getRoast = async (profileData: any): Promise<RoastResult> => {
    const chatCompletion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.9,
        max_tokens: 500, 
        messages: [
            {
                role: "system",
                content:
                    "You are a savage but funny code roaster. You always respond in valid JSON only. No markdown, no backticks, no extra text.",
            },
            {
                role: "user",
                content: buildPrompt(profileData),
            },
        ],
    });

    const raw = chatCompletion.choices[0]?.message?.content?.trim() ?? "";

    try {
        const parsed: RoastResult = JSON.parse(raw);
        return parsed;
    } catch {
        throw new Error(
            "Model went off script — failed to parse JSON response",
        );
    }
};
