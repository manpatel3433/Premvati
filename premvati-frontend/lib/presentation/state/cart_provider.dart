import 'package:flutter/material.dart';
import '../../domain/entities/menu_item_entity.dart';
import '../../domain/repositories/analytics_repository.dart';
import '../../data/repositories/analytics_repository_impl.dart';

class CartItem {
  final MenuItemEntity menuItem;
  int quantity;
  final List<MenuItemAddOn> selectedAddOns;
  final String specialInstructions;

  CartItem({
    required this.menuItem,
    this.quantity = 1,
    this.selectedAddOns = const [],
    this.specialInstructions = '',
  });

  double get unitPrice {
    double total = menuItem.price;
    for (var a in selectedAddOns) {
      total += a.price * a.quantity;
    }
    return total;
  }

  double get itemTotal => unitPrice * quantity;
}

class CartProvider extends ChangeNotifier {
  final IAnalyticsRepository _analyticsRepo = AnalyticsRepositoryImpl();

  final List<CartItem> _items = [];
  String _orderType = 'DINE_IN'; // DINE_IN, TAKEAWAY (DELIVERY removed)
  String _tableNumber = 'Table 1';
  String _paymentMethod = 'UPI';

  String _couponCode = '';
  double _discountAmount = 0.0;
  String? _couponMessage;
  bool _isApplyingCoupon = false;

  List<CartItem> get items => _items;
  String get orderType => _orderType;
  String get tableNumber => _tableNumber;
  String get paymentMethod => _paymentMethod;
  String get couponCode => _couponCode;
  double get discountAmount => _discountAmount;
  String? get couponMessage => _couponMessage;
  bool get isApplyingCoupon => _isApplyingCoupon;

  int get totalItemCount => _items.fold(0, (sum, i) => sum + i.quantity);

  double get subtotal => _items.fold(0.0, (sum, i) => sum + i.itemTotal);

  double get deliveryFee => 0.0; // Delivery removed from application

  double get taxAmount => ((subtotal - _discountAmount).clamp(0.0, double.infinity) * 0.05);

  double get grandTotal => ((subtotal - _discountAmount + taxAmount).clamp(0.0, double.infinity));
  double get totalAmount => grandTotal;

  void addItem(MenuItemEntity item, {List<MenuItemAddOn> addOns = const [], String specialInstructions = ''}) {
    // Check if identical item with identical add-ons already in cart
    final existingIndex = _items.indexWhere(
      (ci) =>
          ci.menuItem.id == item.id &&
          ci.selectedAddOns.length == addOns.length &&
          ci.selectedAddOns.every((a) => addOns.any((other) => other.name == a.name)),
    );

    if (existingIndex != -1) {
      _items[existingIndex].quantity++;
    } else {
      _items.add(
        CartItem(
          menuItem: item,
          quantity: 1,
          selectedAddOns: addOns,
          specialInstructions: specialInstructions,
        ),
      );
    }

    _revalidateCoupon();
    notifyListeners();
  }

  void incrementQuantity(int index) {
    if (index >= 0 && index < _items.length) {
      _items[index].quantity++;
      _revalidateCoupon();
      notifyListeners();
    }
  }

  void decrementQuantity(int index) {
    if (index >= 0 && index < _items.length) {
      if (_items[index].quantity > 1) {
        _items[index].quantity--;
      } else {
        _items.removeAt(index);
      }
      _revalidateCoupon();
      notifyListeners();
    }
  }

  void removeItem(int index) {
    if (index >= 0 && index < _items.length) {
      _items.removeAt(index);
      _revalidateCoupon();
      notifyListeners();
    }
  }

  void setOrderType(String type) {
    if (type == 'DELIVERY') {
      _orderType = 'TAKEAWAY';
    } else {
      _orderType = type;
    }
    notifyListeners();
  }

  void setTableNumber(String table) {
    _tableNumber = table;
    notifyListeners();
  }

  void setPaymentMethod(String method) {
    _paymentMethod = method;
    notifyListeners();
  }

  Future<bool> applyCoupon(String code) async {
    if (code.trim().isEmpty) return false;
    _isApplyingCoupon = true;
    _couponMessage = null;
    notifyListeners();

    try {
      final res = await _analyticsRepo.validateCoupon(code.trim().toUpperCase(), subtotal);
      if (res['success'] == true) {
        _couponCode = code.trim().toUpperCase();
        _discountAmount = (res['discountAmount'] as num).toDouble();
        _couponMessage = res['message']?.toString() ?? 'Coupon applied!';
        _isApplyingCoupon = false;
        notifyListeners();
        return true;
      } else {
        _couponMessage = res['message']?.toString() ?? 'Invalid coupon code';
        _isApplyingCoupon = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _couponMessage = 'Failed to validate coupon: $e';
      _isApplyingCoupon = false;
      notifyListeners();
      return false;
    }
  }

  void removeCoupon() {
    _couponCode = '';
    _discountAmount = 0.0;
    _couponMessage = null;
    notifyListeners();
  }

  void _revalidateCoupon() {
    if (_couponCode.isNotEmpty) {
      applyCoupon(_couponCode);
    }
  }

  void clearCart() {
    _items.clear();
    _couponCode = '';
    _discountAmount = 0.0;
    _couponMessage = null;
    notifyListeners();
  }
}
