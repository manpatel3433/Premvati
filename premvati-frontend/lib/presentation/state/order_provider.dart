import 'package:flutter/material.dart';
import '../../core/errors/failures.dart';
import '../../core/network/socket_service.dart';
import '../../domain/entities/order_entity.dart';
import '../../domain/entities/table_booking_entity.dart';
import '../../domain/repositories/order_repository.dart';
import '../../data/repositories/order_repository_impl.dart';
import '../../data/dtos/order_dto.dart';

class OrderProvider extends ChangeNotifier {
  final IOrderRepository _orderRepo = OrderRepositoryImpl();
  final SocketService _socketService = SocketService();

  List<OrderEntity> _customerOrders = [];
  List<OrderEntity> _branchOrders = [];
  List<OrderEntity> _allOrders = [];
  List<OrderEntity> _kdsQueue = []; // Order Queue for Chef
  List<OrderEntity> _chefCompletedOrders = [];
  List<TableBookingEntity> _tableBookings = [];
  List<Map<String, dynamic>> _occupiedTables = [];

  OrderEntity? _activeTrackingOrder;
  bool _isLoading = false;
  String? _errorMessage;
  int? _lastStatusCode;
  dynamic _lastErrorDetails;

  List<OrderEntity> get customerOrders => _customerOrders;
  List<OrderEntity> get branchOrders => _branchOrders;
  List<OrderEntity> get allOrders => _allOrders;
  List<OrderEntity> get kdsQueue => _kdsQueue;
  List<OrderEntity> get chefCompletedOrders => _chefCompletedOrders;
  List<TableBookingEntity> get tableBookings => _tableBookings;
  List<Map<String, dynamic>> get occupiedTables => _occupiedTables;
  OrderEntity? get activeTrackingOrder => _activeTrackingOrder;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  int? get lastStatusCode => _lastStatusCode;
  dynamic get lastErrorDetails => _lastErrorDetails;

  void initSocketListeners() {
    _socketService.onOrderCreated = (data) {
      if (data != null) {
        final rawBranch = data['branchId'];
        final incomingBranchId = (rawBranch is Map) ? rawBranch['_id']?.toString() : rawBranch?.toString();
        debugPrint('[OrderProvider] onOrderCreated received for branch $incomingBranchId (current: $_currentBranchId)');
        if (incomingBranchId != null && _currentBranchId == null) {
          _currentBranchId = incomingBranchId;
        }
        _refreshCurrentBranchOrders();
      }
    };

    _socketService.onOrderUpdated = (data) {
      if (data != null && data['_id'] != null) {
        final orderId = data['_id'].toString();
        if (_activeTrackingOrder?.id == orderId) {
          loadOrderDetails(orderId);
        }
        _refreshCurrentBranchOrders();
      }
    };

    _socketService.onOrderAppended = (payload) {
      if (payload != null && payload['order'] != null) {
        final orderId = payload['order']['_id']?.toString();
        if (_activeTrackingOrder?.id == orderId) {
          loadOrderDetails(orderId!);
        }
        _refreshCurrentBranchOrders();
      }
    };
  }

  String? _currentBranchId;
  void setCurrentBranch(String branchId) {
    _currentBranchId = branchId;
  }

  void _refreshCurrentBranchOrders() {
    if (_currentBranchId != null) {
      loadKdsQueue(_currentBranchId!);
      loadBranchOrders(_currentBranchId!);
      loadTableStatus(_currentBranchId!);
    }
  }

  // Customer places order
  Future<OrderEntity?> placeCustomerOrder({
    required String branchId,
    required String orderType,
    required String tableNumber,
    required List<Map<String, dynamic>> items,
    String? couponCode,
    String paymentMethod = 'UPI',
    String? customerName,
    String? customerPhone,
    bool forceOverride = false,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final order = await _orderRepo.placeCustomerOrder({
        'branchId': branchId,
        'orderType': orderType,
        'tableNumber': tableNumber,
        'items': items,
        'couponCode': couponCode ?? '',
        'paymentMethod': paymentMethod,
        'customerName': customerName ?? '',
        'customerPhone': customerPhone ?? '',
        'forceOverride': forceOverride,
      });

      _activeTrackingOrder = order;
      _customerOrders.insert(0, order);
      _refreshCurrentBranchOrders();
      _isLoading = false;
      notifyListeners();
      return order;
    } catch (e) {
      if (e is ServerException) {
        _lastStatusCode = e.statusCode;
        _lastErrorDetails = e.details;
        _errorMessage = e.message;
      } else {
        _lastStatusCode = null;
        _lastErrorDetails = null;
        _errorMessage = e.toString().replaceFirst('Exception: ', '');
      }
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  // Cashier places Walk-in counter POS order
  Future<OrderEntity?> placeWalkInOrder({
    required String branchId,
    required String customerName,
    required String customerPhone,
    required String orderType,
    required String tableNumber,
    required List<Map<String, dynamic>> items,
    String paymentMethod = 'CASH',
    bool forceOverride = false,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    _lastStatusCode = null;
    _lastErrorDetails = null;
    notifyListeners();

    try {
      final order = await _orderRepo.placeWalkInOrder({
        'branchId': branchId,
        'customerName': customerName,
        'customerPhone': customerPhone,
        'orderType': orderType,
        'tableNumber': tableNumber,
        'items': items,
        'paymentMethod': paymentMethod,
        'forceOverride': forceOverride,
      });

      _branchOrders.insert(0, order);
      _allOrders.insert(0, order);
      _isLoading = false;
      notifyListeners();
      return order;
    } catch (e) {
      if (e is ServerException) {
        _lastStatusCode = e.statusCode;
        _lastErrorDetails = e.details;
        _errorMessage = e.message;
      } else {
        _lastStatusCode = null;
        _lastErrorDetails = null;
        _errorMessage = e.toString().replaceFirst('Exception: ', '');
      }
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  Future<void> loadAllOrders({String? branchId, String? status, String? search}) async {
    _isLoading = true;
    notifyListeners();
    try {
      _allOrders = await _orderRepo.getAllOrders(branchId: branchId, status: status, search: search);
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadTableStatus(String branchId) async {
    try {
      _occupiedTables = await _orderRepo.getTableStatus(branchId);
      loadTableBookings(branchId);
      notifyListeners();
    } catch (_) {}
  }

  Future<bool> vacateTable(String branchId, String tableNumber) async {
    _isLoading = true;
    notifyListeners();
    final ok = await _orderRepo.vacateTable(branchId, tableNumber);
    if (ok) {
      await loadTableStatus(branchId);
      await loadBranchOrders(branchId);
    }
    _isLoading = false;
    notifyListeners();
    return ok;
  }

  // In-Progress Modifications: Append extra items to active dine-in table order
  Future<bool> appendItemsToOrder(String orderId, List<Map<String, dynamic>> items) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final updated = await _orderRepo.appendItems(orderId, items);
      _activeTrackingOrder = updated;

      final idx = _customerOrders.indexWhere((o) => o.id == orderId);
      if (idx != -1) _customerOrders[idx] = updated;

      final bIdx = _branchOrders.indexWhere((o) => o.id == orderId);
      if (bIdx != -1) _branchOrders[bIdx] = updated;

      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // Unidirectional State Machine Progression
  Future<bool> updateOrderStatus(String orderId, String newStatus, {String? note}) async {
    try {
      final updated = await _orderRepo.updateOrderStatus(orderId, newStatus, note: note);

      // Update in KDS queue
      if (newStatus == 'COMPLETED' || newStatus == 'CANCELLED') {
        _kdsQueue.removeWhere((o) => o.id == orderId);
      } else {
        final kdsIdx = _kdsQueue.indexWhere((o) => o.id == orderId);
        if (kdsIdx != -1) {
          _kdsQueue[kdsIdx] = updated;
        }
      }

      final bIdx = _branchOrders.indexWhere((o) => o.id == orderId);
      if (bIdx != -1) {
        _branchOrders[bIdx] = updated;
      }

      if (_activeTrackingOrder?.id == orderId) {
        _activeTrackingOrder = updated;
      }

      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<void> loadKdsQueue(String branchId) async {
    _currentBranchId = branchId;
    try {
      _kdsQueue = await _orderRepo.getKdsQueue(branchId);
      notifyListeners();
    } catch (_) {}
  }

  Future<void> loadChefCompletedOrders(String branchId, {int limit = 50}) async {
    _currentBranchId = branchId;
    try {
      _chefCompletedOrders = await _orderRepo.getChefCompletedOrders(branchId, limit: limit);
      notifyListeners();
    } catch (_) {}
  }

  Future<Map<String, dynamic>?> createRazorpayOrder({
    String? orderId,
    double? amount,
    String? customerName,
    String? customerPhone,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      final res = await _orderRepo.createRazorpayOrder(
        orderId: orderId,
        amount: amount,
        customerName: customerName,
        customerPhone: customerPhone,
      );
      _isLoading = false;
      notifyListeners();
      return res;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return null;
    }
  }

  Future<bool> verifyRazorpayPayment({
    String? orderId,
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      final res = await _orderRepo.verifyRazorpayPayment(
        orderId: orderId,
        razorpayOrderId: razorpayOrderId,
        razorpayPaymentId: razorpayPaymentId,
        razorpaySignature: razorpaySignature,
      );
      if (res['verified'] == true && res['order'] != null) {
        final updated = OrderDto.fromJson(res['order']);
        _activeTrackingOrder = updated;

        final cIdx = _customerOrders.indexWhere((o) => o.id == updated.id);
        if (cIdx != -1) _customerOrders[cIdx] = updated;

        final bIdx = _branchOrders.indexWhere((o) => o.id == updated.id);
        if (bIdx != -1) _branchOrders[bIdx] = updated;

        _isLoading = false;
        notifyListeners();
        return true;
      }
      _isLoading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> loadBranchOrders(String branchId, {String? status}) async {
    _currentBranchId = branchId;
    _isLoading = true;
    notifyListeners();
    try {
      _branchOrders = await _orderRepo.getBranchOrders(branchId, status: status);
    } catch (e) {
      _errorMessage = e.toString();
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadCustomerOrders() async {
    _isLoading = true;
    notifyListeners();
    try {
      _customerOrders = await _orderRepo.getCustomerOrders();
      if (_customerOrders.isNotEmpty && _activeTrackingOrder == null) {
        _activeTrackingOrder = _customerOrders.first;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }
    _isLoading = false;
    notifyListeners();
  }

  void selectTrackingOrder(OrderEntity order) {
    _activeTrackingOrder = order;
    notifyListeners();
  }

  Future<void> loadOrderDetails(String orderId) async {
    try {
      _activeTrackingOrder = await _orderRepo.getOrderById(orderId);
      notifyListeners();
    } catch (_) {}
  }

  // Table reservation
  Future<bool> bookTable(Map<String, dynamic> bookingData) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final booking = await _orderRepo.bookTable(bookingData);
      _tableBookings.insert(0, booking);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> loadTableBookings(String branchId, {String? date}) async {
    try {
      _tableBookings = await _orderRepo.getTableBookings(branchId, date: date);
      notifyListeners();
    } catch (_) {}
  }
}
