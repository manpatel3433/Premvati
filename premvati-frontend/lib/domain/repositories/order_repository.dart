import '../entities/order_entity.dart';
import '../entities/table_booking_entity.dart';

abstract class IOrderRepository {
  Future<OrderEntity> placeCustomerOrder(Map<String, dynamic> orderData);
  Future<OrderEntity> placeWalkInOrder(Map<String, dynamic> orderData);
  Future<OrderEntity> appendItems(String orderId, List<Map<String, dynamic>> items);
  Future<OrderEntity> updateOrderStatus(String orderId, String status, {String? note});
  Future<List<OrderEntity>> getKdsQueue(String branchId);
  Future<List<OrderEntity>> getChefCompletedOrders(String branchId, {int limit = 50});
  Future<List<OrderEntity>> getBranchOrders(String branchId, {String? status});
  Future<List<OrderEntity>> getCustomerOrders();
  Future<OrderEntity> getOrderById(String orderId);
  Future<TableBookingEntity> bookTable(Map<String, dynamic> bookingData);
  Future<List<TableBookingEntity>> getTableBookings(String branchId, {String? date});
  Future<List<OrderEntity>> getAllOrders({String? branchId, String? status, String? search});
  Future<List<Map<String, dynamic>>> getTableStatus(String branchId);
  Future<bool> vacateTable(String branchId, String tableNumber);
  Future<Map<String, dynamic>> createRazorpayOrder({String? orderId, double? amount, String? customerName, String? customerPhone});
  Future<Map<String, dynamic>> verifyRazorpayPayment({String? orderId, required String razorpayOrderId, required String razorpayPaymentId, required String razorpaySignature});
}
