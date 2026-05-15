import type { CreateAgentDto } from "../cursor-client";

export const getDeploymentInfoAgent = (repo: string, authors: string[]): CreateAgentDto => ({
    prompt: {
        text: `
        ##Goal
        Query all merged PRs for this repo in the past two months.  Please only include PRs authored by ${authors}.
        ## Response Format
        { thisMonth: { count: number, urls: string[] }, lastMonth: { count: number, urls: string[] } }`
    },
    model: {
        id: "composer-2",
        // params: [
        //     { id: "thinking", value: "high" }
        // ]
    },
    // branchName: "main",
    autoCreatePR: false,
    repos: [
        {
            url: `https://github.com/${repo}`,
            startingRef: "main"
        }
    ]
}) 