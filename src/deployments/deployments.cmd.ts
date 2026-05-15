import type { Command } from 'commander';
import { createCursorService } from './cursor-service';
import { getDeploymentInfoAgent } from './agents/get-deployment-info';
import { REPOSITORIES, TEAM_MEMBERS } from './constants';
import logger from '../shared/logger';

export function registerDeploymentsCmd(program: Command): Command { 
    const deploymentsCmd = program.command('deployments')
    .description('Manage deployments')
    .action(async () => { 
        const cursorService = createCursorService(); // For Each of the repositories, get the deployment history for both this month and the previous month
        for await (const repo of REPOSITORIES) {
            const result = await cursorService.createAgent(getDeploymentInfoAgent(repo, Array.from(TEAM_MEMBERS)));
            logger.info(`Agent created for repository ${repo}`);
            logger.debug(`Result: ${JSON.stringify(result)}`);
            const agent = await cursorService.getAgent(result.agent.id);
            logger.debug(`Agent status: ${JSON.stringify(agent)}`);
        }
    });

    return deploymentsCmd;
}

