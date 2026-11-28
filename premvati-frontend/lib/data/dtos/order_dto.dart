import '../../domain/entities/order_entity.dart';

class OrderDto extends OrderEntity {
  const OrderDto({
    required super.id,
    required super.orderNumber,
    required super.branchId,
    super.branchName,
    super.customerId,
    required super.customerName,
    super.customerPhone = '',
    required super.orderType,
    super.tableNumber = '',
    required super.items,
    required super.subtotal,
    required super.taxAmount,
    super.discountAmount = 0.0,
    super.deliveryFee = 0.0,
    required super.totalAmount,
    super.couponCode = '',
    required super.status,
    super.statusTimeline = const [],
    required super.paymentStatus,
    required super.paymentMethod,
    super.isWalkIn = false,
    required super.createdAt,
  });

  factory OrderDto.fromJson(Map<String, dynamic> json) {
    String bId = '';
    String? bName;
    if (json['branchId'] != null) {
      if (json['branchId'] is Map) {
        bId = json['branchId']['_id']?.toString() ?? json['branchId']['id']?.toString() ?? '';
        bName = json['branchId']['name']?.toString();
      } else {
        bId = json['branchId'].toString();
      }
    }

    String? cId;
    String cName = json['customerName']?.toString() ?? 'Guest';
    String cPhone = json['customerPhone']?.toString() ?? '';
    if (json['customerId'] != null && json['customerId'] is Map) {
      cId = json['customerId']['_id']?.toString() ?? json['customerId']['id']?.toString();
      if (json['customerId']['name'] != null) {
        cName = json['customerId']['name'].toString();
      }
      if (json['customerId']['phone'] != null) {
        cPhone = json['customerId']['phone'].toString();
      }
    } else if (json['customerId'] != null) {
      cId = json['customerId'].toString();
    }

    final itemsList = <OrderItemEntity>[];
    if (json['items'] is List) {
      for (var item in json['items']) {
        if (item is Map) {
          final addOns = <OrderItemAddOn>[];
          if (item['selectedAddOns'] is List) {
            for (var a in item['selectedAddOns']) {
              if (a is Map) {
                addOns.add(
                  OrderItemAddOn(
                    name: a['name']?.toString() ?? '',
                    price: (a['price'] as num?)?.toDouble() ?? 0.0,
                    quantity: (a['quantity'] as num?)?.toInt() ?? 1,
                  ),
                );
              }
            }
          }

          String itemImageUrl = '';
          if (item['imageUrl'] != null && item['imageUrl'].toString().trim().isNotEmpty) {
            itemImageUrl = item['imageUrl'].toString().trim();
          } else if (item['menuItemId'] is Map && item['menuItemId']['imageUrl'] != null) {
            itemImageUrl = item['menuItemId']['imageUrl'].toString().trim();
          }

          itemsList.add(
            OrderItemEntity(
              id: item['_id']?.toString(),
              menuItemId: item['menuItemId'] is Map
                  ? item['menuItemId']['_id']?.toString() ?? ''
                  : item['menuItemId']?.toString() ?? '',
              name: item['name']?.toString() ?? '',
              price: (item['price'] as num?)?.toDouble() ?? 0.0,
              quantity: (item['quantity'] as num?)?.toInt() ?? 1,
              selectedAddOns: addOns,
              itemTotal: (item['itemTotal'] as num?)?.toDouble() ?? 0.0,
              specialInstructions: item['specialInstructions']?.toString() ?? '',
              isAppended: item['isAppended'] == true,
              addedAt: item['addedAt'] != null ? DateTime.tryParse(item['addedAt'].toString()) : null,
              imageUrl: itemImageUrl,
            ),
          );
        }
      }
    }

    final timelineList = <StatusTimelineEntity>[];
    if (json['statusTimeline'] is List) {
      for (var t in json['statusTimeline']) {
        if (t is Map) {
          timelineList.add(
            StatusTimelineEntity(
              status: t['status']?.toString() ?? '',
              timestamp: DateTime.tryParse(t['timestamp']?.toString() ?? '') ?? DateTime.now(),
              note: t['note']?.toString() ?? '',
            ),
          );
        }
      }
    }

    return OrderDto(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      orderNumber: json['orderNumber']?.toString() ?? '',
      branchId: bId,
      branchName: bName,
      customerId: cId,
      customerName: cName,
      customerPhone: cPhone,
      orderType: json['orderType']?.toString() ?? 'DINE_IN',
      tableNumber: json['tableNumber']?.toString() ?? '',
      items: itemsList,
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0.0,
      taxAmount: (json['taxAmount'] as num?)?.toDouble() ?? 0.0,
      discountAmount: (json['discountAmount'] as num?)?.toDouble() ?? 0.0,
      deliveryFee: (json['deliveryFee'] as num?)?.toDouble() ?? 0.0,
      totalAmount: (json['totalAmount'] as num?)?.toDouble() ?? 0.0,
      couponCode: json['couponCode']?.toString() ?? '',
      status: json['status']?.toString() ?? 'RECEIVED',
      statusTimeline: timelineList,
      paymentStatus: json['paymentStatus']?.toString() ?? 'PENDING',
      paymentMethod: json['paymentMethod']?.toString() ?? 'CASH',
      isWalkIn: json['isWalkIn'] == true,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
