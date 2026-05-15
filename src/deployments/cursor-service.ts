import { promiseHooks } from "v8";
import logger from "../shared/logger";
import { CursorClient, createCursorClient, type AgentStatusResponseDto, type CreateAgentDto, type CreateAgentResponseDto } from "./cursor-client";


export class CursorService {
    private readonly client: CursorClient;

    constructor(client: CursorClient) {
        this.client = client;
    }

    async createAgent(request: CreateAgentDto): Promise<CreateAgentResponseDto> {
        logger.info(`Creating agent for repository ${request.repos[0].url}`);
        logger.debug(`Request: ${JSON.stringify(request)}`);
        return this.client.createAgent(request);
    }

    
    async getAgent(agentId: string): Promise<AgentStatusResponseDto> {
        logger.info(`Getting agent status for agent ${agentId}`);
        return this.client.getAgent(agentId);
    }
}

export function createCursorService(): CursorService {
    const client = createCursorClient(process.env.CURSOR_API_KEY ?? '');
    return new CursorService(client);
}