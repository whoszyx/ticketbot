import { StatsRepository } from '../../database/repositories/StatsRepository.js';
import { renderTicketStatistics } from '../../canvas/renderers/TicketStatistics.js';

export const StatisticsManager = {
  async guildOverview(guildId) {
    const s = StatsRepository.guild(guildId);
    return {
      data: s,
      buffer: renderTicketStatistics(s)
    };
  }
};