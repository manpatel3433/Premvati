import '../../core/network/api_client.dart';
import '../../domain/entities/order_entity.dart';
import '../../domain/entities/table_booking_entity.dart';
import '../../domain/repositories/order_repository.dart';
import '../dtos/order_dto.dart';
import '../dtos/table_booking_dto.dart';

class OrderRepositoryImpl implements IOrderRepository {
  final ApiClient _apiClient = ApiClient();

  @override
  Future<OrderEntity> placeCustomerOrder(Map<String, dynamic> orderData) async {
    final response = await _apiClient.post('/orders/customer', body: orderData, requiresAuth: true);
    return OrderDto.fromJson(response['order']);
  }

  @override
  Future<OrderEntity> placeWalkInOrder(Map<String, dynamic> orderData) async {
    final response = await _apiClient.post('/orders/walk-in', body: orderData, requiresAuth: true);
    return OrderDto.fromJson(response['order']);
  }

  @override
  Future<OrderEntity> appendItems(String orderId, List<Map<String, dynamic>> items) async {
    final response = await _apiClient.patch('/orders/$orderId/append', body: {'items': items});
    return OrderDto.fromJson(response['order']);
  }

  @override
  Future<OrderEntity> updateOrderStatus(String orderId, String status, {String? note}) async {
    final response = await _apiClient.patch(
      '/orders/$orderId/status',
      body: {'status': status, 'note': note ?? ''},
      requiresAuth: true,
    );
    return OrderDto.fromJson(response['order']);
  }

  @override
  Future<List<OrderEntity>> getKdsQueue(String branchId) async {
    final response = await _apiClient.get('/orders/kds/$branchId', requiresAuth: true);
    final orders = <OrderEntity>[];
    if (response['orders'] is List) {
      for (var o in response['orders']) {
        orders.add(OrderDto.fromJson(o));
      }
    }
    return orders;
  }

  @override
  Future<List<OrderEntity>> getBranchOrders(String branchId, {String? status}) async {
    final query = <String, String>{};
    if (status != null && status.isNotEmpty) query['status'] = status;

    final response = await _apiClient.get('/orders/branch/$branchId', queryParams: query, requiresAuth: true);
    final orders = <OrderEntity>[];
    if (response['orders'] is List) {
      for (var o in response['orders']) {
        orders.add(OrderDto.fromJson(o));
      }
    }
    return orders;
  }

  @override
  Future<List<OrderEntity>> getCustomerOrders() async {
    final response = await _apiClient.get('/orders/customer', requiresAuth: true);
    final orders = <OrderEntity>[];
    if (response['orders'] is List) {
      for (var o in response['orders']) {
        orders.add(OrderDto.fromJson(o));
      }
    }
    return orders;
  }

  @override
  Future<OrderEntity> getOrderById(String orderId) async {
    final response = await _apiClient.get('/orders/$orderId', requiresAuth: false);
    return OrderDto.fromJson(response['order']);
  }

  @override
  Future<TableBookingEntity> bookTable(Map<String, dynamic> bookingData) async {
    final response = await _apiClient.post('/orders/book-table', body: bookingData);
    return TableBookingDto.fromJson(response['booking']);
  }

  @override
  Future<List<TableBookingEntity>> getTableBookings(String branchId, {String? date}) async {
    final query = <String, String>{};
    if (date != null) query['date'] = date;

    final response = await _apiClient.get('/orders/book-table/branch/$branchId', queryParams: query, requiresAuth: true);
    final bookings = <TableBookingEntity>[];
    if (response['bookings'] is List) {
      for (var b in response['bookings']) {
        bookings.add(TableBookingDto.fromJson(b));
      }
    }
    return bookings;
  }

  @override
  Future<List<OrderEntity>> getAllOrders({String? branchId, String? status, String? search}) async {
    final query = <String, String>{};
    if (branchId != null && branchId.isNotEmpty) query['branchId'] = branchId;
    if (status != null && status.isNotEmpty) query['status'] = status;
    if (search != null && search.isNotEmpty) query['search'] = search;

    final response = await _apiClient.get('/orders/all', queryParams: query, requiresAuth: true);
    final orders = <OrderEntity>[];
    if (response['orders'] is List) {
      for (var o in response['orders']) {
        orders.add(OrderDto.fromJson(o));
      }
    }
    return orders;
  }

  @override
  Future<List<Map<String, dynamic>>> getTableStatus(String branchId) async {
    final response = await _apiClient.get('/orders/tables/status/$branchId', requiresAuth: true);
    final tables = <Map<String, dynamic>>[];
    if (response['tables'] is List) {
      for (var t in response['tables']) {
        tables.add(Map<String, dynamic>.from(t));
      }
    }
    return tables;
  }

  @override
  Future<bool> vacateTable(String branchId, String tableNumber) async {
    try {
      final response = await _apiClient.post(
        '/orders/tables/vacate',
        body: {'branchId': branchId, 'tableNumber': tableNumber},
        requiresAuth: true,
      );
      return response['success'] == true;
    } catch (_) {
      return false;
    }
  }

  @override
  Future<List<OrderEntity>> getChefCompletedOrders(String branchId, {int limit = 50}) async {
    final response = await _apiClient.get(
      '/orders/kds-completed/$branchId',
      queryParams: {'limit': limit.toString()},
      requiresAuth: true,
    );
    final orders = <OrderEntity>[];
    if (response['orders'] is List) {
      for (var o in response['orders']) {
        orders.add(OrderDto.fromJson(o));
      }
    }
    return orders;
  }

  @override
  Future<Map<String, dynamic>> createRazorpayOrder({
    String? orderId,
    double? amount,
    String? customerName,
    String? customerPhone,
  }) async {
    final body = <String, dynamic>{};
    if (orderId != null) body['orderId'] = orderId;
    if (amount != null) body['amount'] = amount;
    if (customerName != null) body['customerName'] = customerName;
    if (customerPhone != null) body['customerPhone'] = customerPhone;

    return await _apiClient.post('/payments/razorpay/create-order', body: body, requiresAuth: false);
  }

  @override
  Future<Map<String, dynamic>> verifyRazorpayPayment({
    String? orderId,
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    final body = {
      if (orderId != null) 'orderId': orderId,
      'razorpayOrderId': razorpayOrderId,
      'razorpayPaymentId': razorpayPaymentId,
      'razorpaySignature': razorpaySignature,
    };

    return await _apiClient.post('/payments/razorpay/verify', body: body, requiresAuth: false);
  }
}
