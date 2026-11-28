const orderRepository = require('../repositories/order.repository');
const branchRepository = require('../repositories/branch.repository');

class AccountingService {
  async getSuperAdminAnalytics({ startDate, endDate, branchId }) {
    return orderRepository.getPlatformFinancials({ startDate, endDate, branchId });
  }

  async getCashierDailySummary(branchId, dateStr) {
    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const stats = await orderRepository.getDailyCashierStats(branchId, dateStr);
    return {
      branch: {
        id: branch._id,
        name: branch.name,
        code: branch.code,
        city: branch.city
      },
      ...stats
    };
  }
}

module.exports = new AccountingService();
