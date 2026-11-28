import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/formatters.dart';
import '../../state/order_provider.dart';
import '../../state/menu_provider.dart';
import '../../state/auth_provider.dart';
import '../../../domain/entities/order_entity.dart';
import '../../../domain/entities/menu_item_entity.dart';
import '../../widgets/razorpay_checkout_sheet.dart';

class OrderTrackingScreen extends StatefulWidget {
  const OrderTrackingScreen({super.key});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  static const Map<String, String> _bundledDishAssets = {
    'masala_chas.jpg': 'assets/images/dishes/masala_chas.jpg',
    'khaman_dhokla.jpg': 'assets/images/dishes/khaman_dhokla.jpg',
    'gujarati_thali.jpg': 'assets/images/dishes/gujarati_thali.jpg',
    'handvo.jpg': 'assets/images/dishes/handvo.jpg',
    'kaju_curry.jpg': 'assets/images/dishes/kaju_curry.jpg',
    'mohanthal.jpg': 'assets/images/dishes/mohanthal.jpg',
    'sabudana_khichdi.jpg': 'assets/images/dishes/sabudana_khichdi.jpg',
    'sabudana_vada.jpg': 'assets/images/dishes/sabudana_vada.jpg',
    'farali_pattice.jpg': 'assets/images/dishes/farali_pattice.jpg',
    'moraiya_kheer.jpg': 'assets/images/dishes/moraiya_kheer.jpg',
    'moraiyo_kadhi.jpg': 'assets/images/dishes/moraiyo_kadhi.jpg',
    'vagharli_khichdi_kadhi.jpg': 'assets/images/dishes/vagharli_khichdi_kadhi.jpg',
  };

  static String _fallbackAssetForName(String itemName) {
    final clean = itemName.toLowerCase();
    if (clean.contains('chas') || clean.contains('buttermilk')) {
      return 'assets/images/dishes/masala_chas.jpg';
    }
    if (clean.contains('khaman') || clean.contains('dhokla')) {
      return 'assets/images/dishes/khaman_dhokla.jpg';
    }
    if (clean.contains('thali')) {
      return 'assets/images/dishes/gujarati_thali.jpg';
    }
    if (clean.contains('handvo')) {
      return 'assets/images/dishes/handvo.jpg';
    }
    if (clean.contains('kaju')) {
      return 'assets/images/dishes/kaju_curry.jpg';
    }
    if (clean.contains('mohanthal')) {
      return 'assets/images/dishes/mohanthal.jpg';
    }
    if (clean.contains('sabudana khichdi')) {
      return 'assets/images/dishes/sabudana_khichdi.jpg';
    }
    if (clean.contains('vada')) {
      return 'assets/images/dishes/sabudana_vada.jpg';
    }
    if (clean.contains('pattice')) {
      return 'assets/images/dishes/farali_pattice.jpg';
    }
    if (clean.contains('kheer') || clean.contains('moraiya')) {
      return 'assets/images/dishes/moraiya_kheer.jpg';
    }
    if (clean.contains('khichdi') || clean.contains('kadhi')) {
      return 'assets/images/dishes/vagharli_khichdi_kadhi.jpg';
    }
    return 'assets/images/premvati_logo.png';
  }

  Widget _buildOrderItemImage(OrderItemEntity item) {
    String? resolvedUrl = item.imageUrl.trim().isNotEmpty ? item.imageUrl.trim() : null;

    // Fetch dish image directly from MenuProvider (active dishes added/managed through cashier dashboard)
    if (resolvedUrl == null || resolvedUrl.isEmpty) {
      try {
        final menuProv = Provider.of<MenuProvider>(context, listen: false);
        final pool = menuProv.rawAllItems.isNotEmpty ? menuProv.rawAllItems : menuProv.items;

        // First match by exact menuItemId
        if (item.menuItemId.isNotEmpty) {
          for (final m in pool) {
            if (m.id == item.menuItemId && m.imageUrl.trim().isNotEmpty) {
              resolvedUrl = m.imageUrl.trim();
              break;
            }
          }
        }

        // Next match by dish name (exact or substring)
        if (resolvedUrl == null || resolvedUrl.isEmpty) {
          final iNameLower = item.name.trim().toLowerCase();
          for (final m in pool) {
            final mNameLower = m.name.trim().toLowerCase();
            if ((mNameLower == iNameLower || mNameLower.contains(iNameLower) || iNameLower.contains(mNameLower)) &&
                m.imageUrl.trim().isNotEmpty) {
              resolvedUrl = m.imageUrl.trim();
              break;
            }
          }
        }
      } catch (_) {}
    }

    final fallbackAsset = _fallbackAssetForName(item.name);

    if (resolvedUrl != null && resolvedUrl.isNotEmpty) {
      if (resolvedUrl.startsWith('assets/')) {
        return Image.asset(
          resolvedUrl,
          width: 44,
          height: 44,
          fit: BoxFit.cover,
          errorBuilder: (_, __, ___) => Image.asset(
            fallbackAsset,
            width: 44,
            height: 44,
            fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
          ),
        );
      }

      if (resolvedUrl.startsWith('/uploads/dishes/')) {
        final fn = resolvedUrl.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(fn)) {
          return Image.asset(
            _bundledDishAssets[fn]!,
            width: 44,
            height: 44,
            fit: BoxFit.cover,
            errorBuilder: (_, __, ___) => Image.asset(
              fallbackAsset,
              width: 44,
              height: 44,
              fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
            ),
          );
        }
      }

      final fullUrl = (resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://'))
          ? resolvedUrl
          : '${AppConstants.defaultSocketUrl}${resolvedUrl.startsWith('/') ? '' : '/'}$resolvedUrl';

      return Image.network(
        fullUrl,
        width: 44,
        height: 44,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => Image.asset(
          fallbackAsset,
          width: 44,
          height: 44,
          fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
        ),
      );
    }

    return Image.asset(
      fallbackAsset,
      width: 44,
      height: 44,
      fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
    );
  }

  @override
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final orderProv = Provider.of<OrderProvider>(context, listen: false);
      orderProv.initSocketListeners();
      orderProv.loadCustomerOrders();
    });
  }

  void _showAppendItemsDialog(OrderEntity order) {
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);

    final selectedItems = <MenuItemEntity, int>{};

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            final availableItems = menuProv.items.where((i) => i.isAvailable && i.isMealSlotActive).toList();

            return Container(
              padding: const EdgeInsets.all(20),
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.8,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Append Extra Items to Order',
                              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                            ),
                            Text(
                              'Active Table: ${order.tableNumber.isNotEmpty ? order.tableNumber : "Dine-in"}',
                              style: const TextStyle(fontSize: 12, color: AppColors.primary, fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(ctx),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Select additional food or beverages to send straight to the kitchen:',
                    style: TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                  const SizedBox(height: 12),
                  Expanded(
                    child: ListView.separated(
                      itemCount: availableItems.length,
                      separatorBuilder: (_, __) => const Divider(height: 1),
                      itemBuilder: (context, index) {
                        final item = availableItems[index];
                        final qty = selectedItems[item] ?? 0;

                        return ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text(item.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                          subtitle: Text(Formatters.formatCurrency(item.price)),
                          trailing: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              if (qty > 0) ...[
                                IconButton(
                                  icon: const Icon(Icons.remove_circle_outline, color: AppColors.primary, size: 20),
                                  onPressed: () {
                                    setModalState(() {
                                      if (qty > 1) {
                                        selectedItems[item] = qty - 1;
                                      } else {
                                        selectedItems.remove(item);
                                      }
                                    });
                                  },
                                ),
                                Text('$qty', style: const TextStyle(fontWeight: FontWeight.bold)),
                              ],
                              IconButton(
                                icon: const Icon(Icons.add_circle, color: AppColors.primary, size: 22),
                                onPressed: () {
                                  setModalState(() {
                                    selectedItems[item] = qty + 1;
                                  });
                                },
                              ),
                            ],
                          ),
                        );
                      },
                    ),
                  ),
                  // Total to pay preview
                  if (selectedItems.isNotEmpty) ...[
                    Builder(builder: (_) {
                      double sub = 0;
                      for (var entry in selectedItems.entries) {
                        sub += entry.key.price * entry.value;
                      }
                      final tot = sub * 1.05;
                      return Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade50,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.grey.shade200),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('${selectedItems.values.fold(0, (a, b) => a + b)} Extra Dishes (+5% GST):', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                            Text(Formatters.formatCurrency(tot), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primary)),
                          ],
                        ),
                      );
                    }),
                    const SizedBox(height: 8),
                  ],
                  SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                      onPressed: selectedItems.isEmpty
                          ? null
                          : () async {
                              double addSub = 0;
                              for (var entry in selectedItems.entries) {
                                addSub += entry.key.price * entry.value;
                              }
                              final addTotal = addSub * 1.05;

                              // Close selection sheet first to open payment sheet cleanly
                              Navigator.pop(ctx);

                              // MANDATORY REQUIREMENT: Customer must pay (via GPay, PhonePe, Paytm, etc.)
                              // before additional items are appended and sent to chef.
                              final paid = await RazorpayCheckoutSheet.open(
                                context: context,
                                amount: addTotal,
                                orderId: order.id,
                                customerName: order.customerName,
                                customerPhone: order.customerPhone,
                              );

                              if (!paid) {
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                      content: Text('⚠️ Payment cancelled. Additional items were NOT added to the order.'),
                                      backgroundColor: Colors.red,
                                      behavior: SnackBarBehavior.floating,
                                    ),
                                  );
                                }
                                return;
                              }

                              final itemsPayload = selectedItems.entries.map((e) {
                                return {
                                  'menuItemId': e.key.id,
                                  'quantity': e.value,
                                  'selectedAddOns': <Map<String, dynamic>>[],
                                  'specialInstructions': 'Appended to active table (Paid via UPI)',
                                };
                              }).toList();

                              final success = await orderProv.appendItemsToOrder(order.id, itemsPayload);
                              if (success && context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('🎉 Payment successful! Items added & sent to Kitchen.'),
                                    backgroundColor: AppColors.pureVegGreen,
                                    behavior: SnackBarBehavior.floating,
                                  ),
                                );
                              }
                            },
                      child: Text('Pay via UPI & Send to Kitchen (${selectedItems.length} Dishes)'),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final orderProv = Provider.of<OrderProvider>(context);
    final activeOrder = orderProv.activeTrackingOrder;

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: AppColors.background,
        appBar: AppBar(
          title: const Text('My Orders & Live Tracking'),
          bottom: TabBar(
            indicatorColor: AppColors.primary,
            labelColor: AppColors.primary,
            unselectedLabelColor: Colors.grey,
            tabs: [
              const Tab(icon: Icon(Icons.room_service), text: 'Live Status'),
              Tab(
                icon: const Icon(Icons.history),
                text: 'Order History (${orderProv.customerOrders.length})',
              ),
            ],
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.refresh),
              onPressed: () => orderProv.loadCustomerOrders(),
            ),
          ],
        ),
        body: TabBarView(
          children: [
            // Tab 1: Live Tracking
            _buildLiveTrackingTab(orderProv, activeOrder),

            // Tab 2: All Past Orders
            _buildOrderHistoryTab(orderProv),
          ],
        ),
      ),
    );
  }

  Widget _buildOrderHistoryTab(OrderProvider orderProv) {
    if (orderProv.isLoading && orderProv.customerOrders.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }

    if (orderProv.customerOrders.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.history, size: 64, color: Colors.grey.shade400),
            const SizedBox(height: 12),
            const Text('No order history found', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            const Text('Your past dine-in and takeaway orders will appear here.', style: TextStyle(color: Colors.grey, fontSize: 13)),
          ],
        ),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: orderProv.customerOrders.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final order = orderProv.customerOrders[index];
        final isSelected = order.id == orderProv.activeTrackingOrder?.id;

        return Card(
          elevation: isSelected ? 3 : 1,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(
              color: isSelected ? AppColors.primary : AppColors.divider,
              width: isSelected ? 1.5 : 1.0,
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Order #${order.orderNumber}',
                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            Formatters.formatDate(order.createdAt),
                            style: const TextStyle(fontSize: 12, color: Colors.grey),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    _buildStatusBadge(order.status),
                  ],
                ),
                const SizedBox(height: 10),
                const Divider(height: 1),
                const SizedBox(height: 10),
                // Items summary
                Text(
                  order.items.map((i) => '${i.quantity}x ${i.name}').join(', '),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontSize: 13, color: Colors.black87),
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        '${order.orderType.replaceAll('_', ' ')} ${order.tableNumber.isNotEmpty ? "• Table " + order.tableNumber : ""}',
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primary),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      Formatters.formatCurrency(order.totalAmount),
                      style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    TextButton.icon(
                      style: TextButton.styleFrom(
                        foregroundColor: AppColors.primary,
                        backgroundColor: AppColors.primaryContainer.withValues(alpha: 0.4),
                      ),
                      icon: const Icon(Icons.visibility, size: 16),
                      label: const Text('View Live Status & Receipt', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                      onPressed: () {
                        orderProv.selectTrackingOrder(order);
                        DefaultTabController.of(context).animateTo(0);
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildLiveTrackingTab(OrderProvider orderProv, OrderEntity? activeOrder) {
    if (orderProv.isLoading && activeOrder == null) {
      return const Center(child: CircularProgressIndicator());
    }

    if (activeOrder == null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.receipt_long_outlined, size: 64, color: Colors.grey.shade400),
            const SizedBox(height: 12),
            const Text('No active orders found', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            const Text('Browse the menu and place your order to track here live!', style: TextStyle(color: Colors.grey, fontSize: 13)),
          ],
        ),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Status Tracker Card
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.divider),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.receipt_long_rounded, color: AppColors.primary, size: 20),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Order #${activeOrder.orderNumber}',
                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  '${activeOrder.orderType.replaceAll('_', ' ')} • ${Formatters.formatDate(activeOrder.createdAt)}',
                  style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                ),
                if (activeOrder.tableNumber.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    'Table: ${activeOrder.tableNumber}',
                    style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primary),
                  ),
                ],
                const SizedBox(height: 20),
                // Stepper representation
                _buildProgressSteps(activeOrder.status),
              ],
            ),
          ),

          // In-progress Dine-in modifications button
          if (activeOrder.orderType == 'DINE_IN' &&
              activeOrder.status != 'COMPLETED' &&
              activeOrder.status != 'CANCELLED') ...[
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 46,
              child: OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.primary,
                  side: const BorderSide(color: AppColors.primary, width: 1.5),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                icon: const Icon(Icons.add_circle_outline, size: 18),
                label: Text('Append More Dishes to ${activeOrder.tableNumber}'),
                onPressed: () => _showAppendItemsDialog(activeOrder),
              ),
            ),
          ],

          const SizedBox(height: 16),
          const Text('Order Items', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),

          // Items list
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.divider),
            ),
            child: ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: activeOrder.items.length,
              separatorBuilder: (_, __) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final item = activeOrder.items[index];
                return Padding(
                  padding: const EdgeInsets.all(12),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: _buildOrderItemImage(item),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        '${item.quantity}x',
                        style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary, fontSize: 13),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Flexible(
                                  child: Text(
                                    item.name,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                                  ),
                                ),
                                if (item.isAppended) ...[
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                                    decoration: BoxDecoration(
                                      color: Colors.blue.shade50,
                                      borderRadius: BorderRadius.circular(4),
                                    ),
                                    child: const Text('APPENDED', style: TextStyle(fontSize: 9, color: Colors.blue, fontWeight: FontWeight.bold)),
                                  ),
                                ],
                              ],
                            ),
                            if (item.selectedAddOns.isNotEmpty)
                              Text(
                                item.selectedAddOns.map((a) => a.name).join(', '),
                                style: const TextStyle(fontSize: 11, color: Colors.grey),
                              ),
                          ],
                        ),
                      ),
                      Text(
                        Formatters.formatCurrency(item.itemTotal),
                        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),

          const SizedBox(height: 16),

          // Receipt totals
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.divider),
            ),
            child: Column(
              children: [
                _buildRow('Subtotal', Formatters.formatCurrency(activeOrder.subtotal)),
                if (activeOrder.discountAmount > 0)
                  _buildRow('Discount', '-${Formatters.formatCurrency(activeOrder.discountAmount)}', color: AppColors.pureVegGreen),
                _buildRow('Tax (GST)', Formatters.formatCurrency(activeOrder.taxAmount)),
                if (activeOrder.deliveryFee > 0)
                  _buildRow('Delivery Fee', Formatters.formatCurrency(activeOrder.deliveryFee)),
                const Divider(height: 16),
                _buildRow('Total Paid', Formatters.formatCurrency(activeOrder.totalAmount), isBold: true, fontSize: 15),
                const SizedBox(height: 4),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Payment Status', style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text(
                      '${activeOrder.paymentMethod} • ${activeOrder.paymentStatus}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: activeOrder.paymentStatus == 'PAID' ? AppColors.pureVegGreen : Colors.orange,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    Color bg;
    Color fg;
    switch (status) {
      case 'RECEIVED':
        bg = Colors.blue.shade50;
        fg = AppColors.statusReceived;
        break;
      case 'PREPARING':
        bg = Colors.amber.shade50;
        fg = AppColors.statusPreparing;
        break;
      case 'READY_FOR_PICKUP':
        bg = Colors.green.shade50;
        fg = AppColors.statusReady;
        break;
      case 'COMPLETED':
        bg = Colors.green.shade100;
        fg = AppColors.statusCompleted;
        break;
      default:
        bg = Colors.grey.shade100;
        fg = Colors.black54;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(6)),
      child: Text(
        status.replaceAll('_', ' '),
        style: TextStyle(color: fg, fontWeight: FontWeight.bold, fontSize: 11),
      ),
    );
  }

  Widget _buildProgressSteps(String currentStatus) {
    final steps = ['RECEIVED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED'];
    final labels = ['Received', 'Preparing', 'Ready', 'Served / Completed'];

    int currentIdx = steps.indexOf(currentStatus);
    if (currentIdx == -1) currentIdx = 0;

    return Column(
      children: [
        // Perfectly aligned straight tracker bar
        SizedBox(
          height: 28,
          child: LayoutBuilder(
            builder: (context, constraints) {
              const double nodeSize = 26;
              final double totalWidth = constraints.maxWidth;
              final double trackStart = nodeSize / 2;
              final double trackEnd = totalWidth - (nodeSize / 2);
              final double trackWidth = trackEnd - trackStart;
              final double stepSpacing = trackWidth / (steps.length - 1);
              final double activeWidth = stepSpacing * currentIdx;

              return Stack(
                alignment: Alignment.centerLeft,
                children: [
                  // 1. Continuous uninterrupted straight background track (grey)
                  Positioned(
                    left: trackStart,
                    right: totalWidth - trackEnd,
                    top: (28 - 4) / 2,
                    child: Container(
                      height: 4,
                      decoration: BoxDecoration(
                        color: Colors.grey.shade300,
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),

                  // 2. Active straight progress line (green)
                  if (activeWidth > 0)
                    Positioned(
                      left: trackStart,
                      width: activeWidth,
                      top: (28 - 4) / 2,
                      child: Container(
                        height: 4,
                        decoration: BoxDecoration(
                          color: AppColors.pureVegGreen,
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),

                  // 3. The 4 perfectly centered node circles at identical baseline
                  ...List.generate(steps.length, (index) {
                    final double nodeCenter = trackStart + (index * stepSpacing);
                    final isCompleted = index <= currentIdx;
                    final isCurrent = index == currentIdx;

                    return Positioned(
                      left: nodeCenter - (nodeSize / 2),
                      top: (28 - nodeSize) / 2,
                      child: Container(
                        width: nodeSize,
                        height: nodeSize,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: isCompleted ? AppColors.pureVegGreen : Colors.white,
                          border: Border.all(
                            color: isCurrent
                                ? const Color(0xFF1B5E20)
                                : (isCompleted ? AppColors.pureVegGreen : Colors.grey.shade300),
                            width: isCurrent ? 2.5 : 1.5,
                          ),
                          boxShadow: isCurrent
                              ? [
                                  BoxShadow(
                                    color: AppColors.pureVegGreen.withOpacity(0.35),
                                    blurRadius: 8,
                                    offset: const Offset(0, 2),
                                  )
                                ]
                              : null,
                        ),
                        child: Center(
                          child: Icon(
                            isCompleted ? Icons.check : Icons.circle,
                            size: isCompleted ? 14 : 7,
                            color: isCompleted ? Colors.white : Colors.grey.shade400,
                          ),
                        ),
                      ),
                    );
                  }),
                ],
              );
            },
          ),
        ),

        const SizedBox(height: 8),

        // Step labels
        Row(
          children: List.generate(steps.length, (index) {
            final isCurrent = index == currentIdx;
            final isCompleted = index <= currentIdx;

            return Expanded(
              child: Text(
                labels[index],
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: isCurrent ? FontWeight.bold : (isCompleted ? FontWeight.w600 : FontWeight.normal),
                  color: isCurrent ? AppColors.pureVegGreen : (isCompleted ? const Color(0xFF2E7D32) : Colors.grey.shade500),
                ),
              ),
            );
          }),
        ),
      ],
    );
  }

  Widget _buildRow(String label, String value, {bool isBold = false, double fontSize = 13, Color? color}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Text(
              label,
              style: TextStyle(fontSize: fontSize, fontWeight: isBold ? FontWeight.bold : FontWeight.normal),
            ),
          ),
          const SizedBox(width: 8),
          Text(value, style: TextStyle(fontSize: fontSize, fontWeight: isBold ? FontWeight.bold : FontWeight.w600, color: color)),
        ],
      ),
    );
  }
}
