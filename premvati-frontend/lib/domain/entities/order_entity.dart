class OrderItemAddOn {
  final String name;
  final double price;
  final int quantity;

  const OrderItemAddOn({
    required this.name,
    required this.price,
    this.quantity = 1,
  });
}

class OrderItemEntity {
  final String? id;
  final String menuItemId;
  final String name;
  final double price;
  final int quantity;
  final List<OrderItemAddOn> selectedAddOns;
  final double itemTotal;
  final String specialInstructions;
  final bool isAppended;
  final DateTime? addedAt;
  final String imageUrl;

  const OrderItemEntity({
    this.id,
    required this.menuItemId,
    required this.name,
    required this.price,
    required this.quantity,
    this.selectedAddOns = const [],
    required this.itemTotal,
    this.specialInstructions = '',
    this.isAppended = false,
    this.addedAt,
    this.imageUrl = '',
  });
}

class StatusTimelineEntity {
  final String status;
  final DateTime timestamp;
  final String note;

  const StatusTimelineEntity({
    required this.status,
    required this.timestamp,
    this.note = '',
  });
}

class OrderEntity {
  final String id;
  final String orderNumber;
  final String branchId;
  final String? branchName;
  final String? customerId;
  final String customerName;
  final String customerPhone;
  final String orderType; // DINE_IN, TAKEAWAY, DELIVERY
  final String tableNumber;
  final List<OrderItemEntity> items;
  final double subtotal;
  final double taxAmount;
  final double discountAmount;
  final double deliveryFee;
  final double totalAmount;
  final String couponCode;
  final String status; // RECEIVED, PREPARING, READY_FOR_PICKUP, COMPLETED, CANCELLED
  final List<StatusTimelineEntity> statusTimeline;
  final String paymentStatus;
  final String paymentMethod;
  final bool isWalkIn;
  final DateTime createdAt;

  const OrderEntity({
    required this.id,
    required this.orderNumber,
    required this.branchId,
    this.branchName,
    this.customerId,
    required this.customerName,
    this.customerPhone = '',
    required this.orderType,
    this.tableNumber = '',
    required this.items,
    required this.subtotal,
    required this.taxAmount,
    this.discountAmount = 0.0,
    this.deliveryFee = 0.0,
    required this.totalAmount,
    this.couponCode = '',
    required this.status,
    this.statusTimeline = const [],
    required this.paymentStatus,
    required this.paymentMethod,
    this.isWalkIn = false,
    required this.createdAt,
  });
}
