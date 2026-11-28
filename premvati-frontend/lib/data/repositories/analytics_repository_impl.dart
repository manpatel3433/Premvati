import '../../core/network/api_client.dart';
import '../../domain/repositories/analytics_repository.dart';

class AnalyticsRepositoryImpl implements IAnalyticsRepository {
  final ApiClient _apiClient = ApiClient();

  @override
  Future<Map<String, dynamic>> getSuperAdminFinancials({String? branchId, String? startDate, String? endDate}) async {
    final query = <String, String>{};
    if (branchId != null && branchId.isNotEmpty) query['branchId'] = branchId;
    if (startDate != null) query['startDate'] = startDate;
    if (endDate != null) query['endDate'] = endDate;

    final response = await _apiClient.get('/analytics/financials', queryParams: query, requiresAuth: true);
    return response['data'] as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> getCashierDailySummary(String branchId, {String? date}) async {
    final query = <String, String>{};
    if (date != null) query['date'] = date;

    final response = await _apiClient.get('/analytics/cashier-daily/$branchId', queryParams: query, requiresAuth: true);
    return response['summary'] as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> validateCoupon(String code, double subtotal) async {
    final response = await _apiClient.get(
      '/analytics/validate-coupon',
      queryParams: {'code': code, 'subtotal': subtotal.toString()},
      requiresAuth: false,
    );
    return response as Map<String, dynamic>;
  }
}
