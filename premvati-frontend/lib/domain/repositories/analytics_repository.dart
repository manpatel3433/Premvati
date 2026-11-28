abstract class IAnalyticsRepository {
  Future<Map<String, dynamic>> getSuperAdminFinancials({String? branchId, String? startDate, String? endDate});
  Future<Map<String, dynamic>> getCashierDailySummary(String branchId, {String? date});
  Future<Map<String, dynamic>> validateCoupon(String code, double subtotal);
}
