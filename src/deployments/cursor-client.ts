import logger from "../shared/logger";

/** Base64-encoded image; API allows up to 5 images, 15 MB each. */
export type CreateAgentPromptImageDto = string;

export type CreateAgentPromptDto = {
    text: string;
    images?: readonly CreateAgentPromptImageDto[];
};

/** Per-model parameters (e.g. reasoning effort, max mode); only IDs supported by the model apply. */
export type CreateAgentModelParamDto = {
    id: string;
    value: string | number | boolean;
};

export type CreateAgentModelDto = {
    id: string;
    params?: readonly CreateAgentModelParamDto[];
};

/**
 * Single repo config. `url` is required unless `prUrl` is set; when `prUrl` is set,
 * the API ignores `url` and `startingRef`.
 */
export type CreateAgentRepoDto =
    | {
          url: string;
          startingRef?: string;
          prUrl?: undefined;
      }
    | {
          prUrl: string;
          url?: string;
          startingRef?: string;
      };

/** Request body for `POST /v1/agents` (Cloud Agents API v1). */
export type CreateAgentDto = {
    prompt: CreateAgentPromptDto;
    /** v1 supports one repository; use a one-tuple. */
    repos: readonly [CreateAgentRepoDto];
    model?: CreateAgentModelDto;
    branchName?: string;
    /** Default true when omitted; only applies when `repos[0].prUrl` is set. */
    autoGenerateBranch?: boolean;
    autoCreatePR?: boolean;
    /** Only applies when `autoCreatePR` is true. */
    skipReviewerRequest?: boolean;
    /** Session-scoped; names must not start with `CURSOR_`. */
    envVars?: Readonly<Record<string, string>>;
};

/** `agent` record returned by `POST /v1/agents` (Cloud Agents API v1). */
export type CreateAgentResponseAgentDto = {
    id: string;
    name: string;
    status: string;
    env: { type: string };
    repos: readonly CreateAgentRepoDto[];
    branchName?: string;
    autoGenerateBranch?: boolean;
    autoCreatePR?: boolean;
    url: string;
    createdAt: string;
    updatedAt: string;
    latestRunId: string;
};

/** Initial `run` returned with a newly created agent. */
export type CreateAgentResponseRunDto = {
    id: string;
    agentId: string;
    status: string;
    createdAt: string;
    updatedAt: string;
};

/** Response body from `POST /v1/agents` (Cloud Agents API v1). */
export type CreateAgentResponseDto = {
    agent: CreateAgentResponseAgentDto;
    run: CreateAgentResponseRunDto;
};

export type AgentStatusResponseDto = {
    id: string,
    status: string,
    env: { type: string },
    repos: readonly CreateAgentRepoDto[],
    branchName?: string,
    autoGenerateBranch?: boolean,
    url: string,
    createdAt: string,
    updatedAt: string,
    latestRunId: string,
};

export class CursorClient {
    private readonly apiKey: string;
    private readonly apiUrl: string;

    constructor(apiKey: string, apiUrl: string) {
        this.apiKey = apiKey;
        this.apiUrl = apiUrl;
    }

    async createAgent(request: CreateAgentDto): Promise<CreateAgentResponseDto> {
        try {
            const response = await fetch(`${this.apiUrl}/v1/agents`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(request),
            });
            const data = await response.json();
            return data as CreateAgentResponseDto;
        } catch (error) {
            logger.error(`Failed to create agent: ${error}`);
            throw new Error(`Failed to create agent: ${error}`);
        }
    }

    async getAgent(agentId: string): Promise<AgentStatusResponseDto> {
        try {
            const response = await fetch(`${this.apiUrl}/v1/agents/${agentId}`);
            const data = await response.json();
            logger.debug(`Agent status response: ${JSON.stringify(data)}`);
            return data as AgentStatusResponseDto;
        } catch (error) {
            logger.error(`Failed to get agent: ${error}`);
            throw new Error(`Failed to get agent: ${error}`)
        };
    }
}

export function createCursorClient(apiKey: string, apiUrl: string = 'https://api.cursor.com'): CursorClient {
    logger.info(`Creating cursor client with`);
    return new CursorClient(apiKey, apiUrl);
}
