import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/formatters.dart';
import '../../state/cart_provider.dart';
import '../../state/order_provider.dart';
import '../../state/branch_provider.dart';
import '../../state/auth_provider.dart';
import '../../state/menu_provider.dart';
import '../../widgets/razorpay_checkout_sheet.dart';
import 'order_tracking_screen.dart';

class CartScreen extends StatefulWidget {
  const CartScreen({super.key});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final TextEditingController _couponController = TextEditingController();
  final TextEditingController _tableController = TextEditingController(text: 'Table 4');
  bool _isPlacingOrder = false;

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

  Widget _resolveCartDishImage(String url, String name) {
    final trimmed = url.trim();
    if (trimmed.isNotEmpty) {
      if (trimmed.startsWith('assets/')) {
        return Image.asset(trimmed, fit: BoxFit.cover, width: 48, height: 48);
      }
      if (trimmed.startsWith('/uploads/dishes/')) {
        final fn = trimmed.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(fn)) {
          return Image.asset(_bundledDishAssets[fn]!, fit: BoxFit.cover, width: 48, height: 48);
        }
      }
      final fullUrl = (trimmed.startsWith('http://') || trimmed.startsWith('https://'))
          ? trimmed
          : '${AppConstants.defaultSocketUrl}${trimmed.startsWith('/') ? '' : '/'}$trimmed';
      return Image.network(
        fullUrl,
        fit: BoxFit.cover,
        width: 48,
        height: 48,
        errorBuilder: (_, __, ___) => _fallbackCartIcon(),
      );
    }
    final clean = name.toLowerCase();
    if (clean.contains('chas') || clean.contains('buttermilk')) return Image.asset('assets/images/dishes/masala_chas.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('khaman') || clean.contains('dhokla')) return Image.asset('assets/images/dishes/khaman_dhokla.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('thali')) return Image.asset('assets/images/dishes/gujarati_thali.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('handvo')) return Image.asset('assets/images/dishes/handvo.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('kaju')) return Image.asset('assets/images/dishes/kaju_curry.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('mohanthal')) return Image.asset('assets/images/dishes/mohanthal.jpg', fit: BoxFit.cover, width: 48, height: 48);
    if (clean.contains('sabudana')) return Image.asset('assets/images/dishes/sabudana_khichdi.jpg', fit: BoxFit.cover, width: 48, height: 48);
    return _fallbackCartIcon();
  }

  Widget _fallbackCartIcon() {
    return Container(
      width: 48,
      height: 48,
      color: const Color(0xFFFBF4ED),
      child: const Center(child: Icon(Icons.restaurant, size: 22, color: AppColors.primary)),
    );
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final cartProv = Provider.of<CartProvider>(context, listen: false);
      if (cartProv.couponCode.isNotEmpty) {
        _couponController.text = cartProv.couponCode;
      }
      final branchProv = Provider.of<BranchProvider>(context, listen: false);
      final orderProv = Provider.of<OrderProvider>(context, listen: false);
      if (branchProv.selectedBranch != null) {
        orderProv.loadTableStatus(branchProv.selectedBranch!.id);
      }
    });
  }

  @override
  void dispose() {
    _couponController.dispose();
    _tableController.dispose();
    super.dispose();
  }

  Future<void> _handlePlaceOrder({bool directPaymentDone = false}) async {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final cartProv = Provider.of<CartProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);

    if (branchProv.selectedBranch == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a Premvati branch first')),
      );
      return;
    }

    if (!authProv.isAuthenticated || authProv.currentUser == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please sign in to your customer account to place an order')),
      );
      return;
    }

    if (cartProv.items.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Your cart is empty')),
      );
      return;
    }

    if (cartProv.orderType == 'DINE_IN') {
      final occupiedTableNumbers = orderProv.occupiedTables
          .map((t) => t['tableNumber']?.toString().trim() ?? '')
          .where((t) => t.isNotEmpty)
          .toSet();
      final tableNum = _tableController.text.trim();
      if (tableNum.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please select an available dining table')),
        );
        return;
      }
      if (occupiedTableNumbers.contains(tableNum)) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('🚫 Table "$tableNum" is currently occupied by in-store / cashier dining guests. Please select an available table or choose Takeaway.'),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }
    }

    setState(() => _isPlacingOrder = true);

    // If live payment gateway requested, open Razorpay checkout sheet
    if (!directPaymentDone) {
      final paymentSuccess = await RazorpayCheckoutSheet.open(
        context: context,
        amount: cartProv.totalAmount,
        customerName: authProv.currentUser?.name ?? 'Customer',
        customerPhone: authProv.currentUser?.phone ?? '',
        customerEmail: authProv.currentUser?.email ?? '',
      );

      if (!paymentSuccess) {
        if (mounted) {
          setState(() => _isPlacingOrder = false);
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('⚠️ Payment cancelled or failed. Order has NOT been generated.'),
              backgroundColor: Colors.red,
              behavior: SnackBarBehavior.floating,
            ),
          );
        }
        return;
      }
    }

    final formattedItems = cartProv.items.map((ci) {
      return {
        'menuItemId': ci.menuItem.id,
        'quantity': ci.quantity,
        'selectedAddOns': ci.selectedAddOns.map((a) => {'name': a.name, 'price': a.price, 'quantity': a.quantity}).toList(),
        'specialInstructions': ci.specialInstructions,
      };
    }).toList();

    final order = await orderProv.placeCustomerOrder(
      branchId: branchProv.selectedBranch!.id,
      orderType: cartProv.orderType,
      tableNumber: cartProv.orderType == 'DINE_IN' ? _tableController.text.trim() : '',
      items: formattedItems,
      couponCode: cartProv.couponCode.isNotEmpty ? cartProv.couponCode : null,
      paymentMethod: directPaymentDone ? 'UPI' : 'RAZORPAY',
      customerName: authProv.currentUser?.name ?? 'Guest Customer',
      customerPhone: authProv.currentUser?.phone ?? '',
    );

    setState(() => _isPlacingOrder = false);

    if (order == null) {
      if (mounted && orderProv.errorMessage != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(orderProv.errorMessage!), backgroundColor: Colors.red),
        );
      }
      return;
    }

    if (mounted) {
      cartProv.clearCart();
      // Show celebration bottom sheet / modal and navigate to tracking screen
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (ctx) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          contentPadding: const EdgeInsets.all(24),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const CircleAvatar(
                radius: 36,
                backgroundColor: AppColors.pureVegGreenLight,
                child: Icon(Icons.check_circle, color: AppColors.pureVegGreen, size: 48),
              ),
              const SizedBox(height: 16),
              const Text(
                'Order Placed Successfully!',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 6),
              Text(
                'Order #${order.orderNumber}\nDispatched to Premvati Kitchen',
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.pop(ctx); // Close dialog
                    Navigator.pushReplacement(
                      context,
                      MaterialPageRoute(builder: (_) => const OrderTrackingScreen()),
                    );
                  },
                  child: const Text('Track Live Kitchen Status'),
                ),
              ),
            ],
          ),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final cartProv = Provider.of<CartProvider>(context);
    final authProv = Provider.of<AuthProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final menuProv = Provider.of<MenuProvider>(context);
    final orderProv = Provider.of<OrderProvider>(context);
    final isClosed = !menuProv.isBranchOpen || (branchProv.selectedBranch != null && !branchProv.selectedBranch!.isOperatingNow);

    final occupiedTableNumbers = orderProv.occupiedTables
        .map((t) => t['tableNumber']?.toString().trim() ?? '')
        .where((t) => t.isNotEmpty)
        .toSet();
    final bookedTableNumbers = orderProv.tableBookings
        .where((b) => b.status == 'CONFIRMED' && b.tableNumber != null)
        .map((b) => b.tableNumber!.trim())
        .toSet();
    final unavailableTables = occupiedTableNumbers.union(bookedTableNumbers);
    final allTables = branchProv.selectedBranch?.allTablesWithCapacity ?? [];
    final allTableNames = allTables.isNotEmpty
        ? allTables.map((t) => t['tableNumber'] as String).toList()
        : List.generate(branchProv.selectedBranch?.totalTables ?? 20, (i) => 'Table ${i + 1}');
    final blankTables = allTableNames.where((t) => !unavailableTables.contains(t)).toList();

    if (cartProv.orderType == 'DINE_IN' && blankTables.isNotEmpty && !blankTables.contains(_tableController.text)) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && blankTables.isNotEmpty && !blankTables.contains(_tableController.text)) {
          setState(() {
            _tableController.text = blankTables.first;
          });
        }
      });
    }

    if (cartProv.couponCode.isNotEmpty && _couponController.text != cartProv.couponCode) {
      _couponController.text = cartProv.couponCode;
    }

    if (cartProv.items.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Your Cart')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.shopping_bag_outlined, size: 72, color: Colors.grey.shade400),
              const SizedBox(height: 16),
              const Text('Your cart is empty', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 6),
              const Text('Explore our delicious Sattvic & Farali specialties', style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Explore Menu'),
              ),
            ],
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Checkout & Order'),
        actions: [
          TextButton(
            onPressed: () => cartProv.clearCart(),
            child: const Text('Clear', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (isClosed) ...[
              Container(
                margin: const EdgeInsets.only(bottom: 16),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.red.shade200),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.access_time_filled, color: Colors.red, size: 22),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Premvati is Currently Closed',
                            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.red),
                          ),
                          Text(
                            menuProv.statusMessage ?? 'Operating hours for this meal slot have finished. Orders cannot be submitted at this time.',
                            style: TextStyle(fontSize: 11, color: Colors.red.shade900),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
            // Order Type Segmented Control
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.divider),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: _buildTypeOption('DINE_IN', 'Dine-In', Icons.restaurant, cartProv),
                  ),
                  Expanded(
                    child: _buildTypeOption('TAKEAWAY', 'Takeaway', Icons.takeout_dining, cartProv),
                  ),
                ],
              ),
            ),

            if (cartProv.orderType == 'DINE_IN') ...[
              const SizedBox(height: 12),
              if (blankTables.isEmpty) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.red.shade50,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.red.shade300),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.warning_amber_rounded, color: Colors.red, size: 24),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'All Dining Tables Currently Occupied',
                              style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold, fontSize: 13),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'All tables are currently occupied by in-store / cashier dining guests (${occupiedTableNumbers.length} occupied). Please select Takeaway or wait for a table to vacate.',
                              style: TextStyle(color: Colors.red.shade900, fontSize: 11),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ] else ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.divider),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.table_bar, color: AppColors.pureVegGreen, size: 20),
                          const SizedBox(width: 8),
                          const Text('Select Blank Table (Dine-In)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                          const Spacer(),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: AppColors.pureVegGreenLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '${blankTables.length} Free Tables',
                              style: const TextStyle(fontSize: 11, color: AppColors.pureVegGreen, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        isExpanded: true,
                        value: blankTables.contains(_tableController.text)
                            ? _tableController.text
                            : blankTables.first,
                        decoration: InputDecoration(
                          isDense: true,
                          contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                        items: blankTables.map((tbl) {
                          final cap = branchProv.selectedBranch?.getTableCapacity(tbl) ?? 4;
                          final flr = branchProv.selectedBranch?.getTableFloor(tbl) ?? '';
                          final label = flr.isNotEmpty ? '$tbl • $flr (👥 $cap seats)' : '$tbl (👥 $cap seats)';
                          return DropdownMenuItem<String>(
                            value: tbl,
                            child: Text(
                              label,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.pureVegGreen),
                            ),
                          );
                        }).toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _tableController.text = val);
                          }
                        },
                      ),
                    ],
                  ),
                ),
              ],
            ],

            const SizedBox(height: 16),
            const Text('Selected Dishes', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),

            // Cart Items List
            Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.divider),
              ),
              child: ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: cartProv.items.length,
                separatorBuilder: (_, __) => const Divider(height: 1),
                itemBuilder: (context, index) {
                  final ci = cartProv.items[index];
                  return Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: _resolveCartDishImage(ci.menuItem.imageUrl, ci.menuItem.name),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                ci.menuItem.name,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                              ),
                              Text(
                                Formatters.formatCurrency(ci.unitPrice),
                                style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                              ),
                              if (ci.selectedAddOns.isNotEmpty) ...[
                                const SizedBox(height: 2),
                                Text(
                                  'Add-ons: ${ci.selectedAddOns.map((a) => "${a.name} x${a.quantity} (+₹${(a.price * a.quantity).toStringAsFixed(0)})").join(", ")}',
                                  style: const TextStyle(fontSize: 11, color: Colors.deepOrange, fontWeight: FontWeight.bold),
                                ),
                              ],
                              if (ci.specialInstructions.isNotEmpty) ...[
                                const SizedBox(height: 2),
                                Text(
                                  'Note: ${ci.specialInstructions}',
                                  style: const TextStyle(fontSize: 11, fontStyle: FontStyle.italic, color: Colors.grey),
                                ),
                              ],
                            ],
                          ),
                        ),
                        // Quantity stepper
                        Container(
                          decoration: BoxDecoration(
                            border: Border.all(color: AppColors.primary),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              InkWell(
                                onTap: () => cartProv.decrementQuantity(index),
                                child: const Padding(
                                  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                  child: Icon(Icons.remove, size: 16, color: AppColors.primary),
                                ),
                              ),
                              Text(
                                '${ci.quantity}',
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                              ),
                              InkWell(
                                onTap: () => cartProv.incrementQuantity(index),
                                child: const Padding(
                                  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                  child: Icon(Icons.add, size: 16, color: AppColors.primary),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 12),
                        Text(
                          Formatters.formatCurrency(ci.itemTotal),
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 16),

            // Coupon Code Box
            Container(
              padding: const EdgeInsets.all(12),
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
                      const Icon(Icons.local_offer_outlined, color: AppColors.primary, size: 20),
                      const SizedBox(width: 8),
                      const Text('Promotional Coupon', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      const Spacer(),
                      if (cartProv.couponCode.isNotEmpty)
                        TextButton(
                          onPressed: () => cartProv.removeCoupon(),
                          child: const Text('Remove', style: TextStyle(color: Colors.red, fontSize: 12)),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _couponController,
                          textCapitalization: TextCapitalization.characters,
                          decoration: const InputDecoration(
                            hintText: 'Enter code: PREMVATI15, PREMVATI10, PREMVATI5',
                            isDense: true,
                            contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      ElevatedButton(
                        onPressed: cartProv.isApplyingCoupon
                            ? null
                            : () {
                                cartProv.applyCoupon(_couponController.text.trim());
                              },
                        child: cartProv.isApplyingCoupon
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                              )
                            : const Text('Apply'),
                      ),
                    ],
                  ),
                  if (cartProv.couponMessage != null) ...[
                    const SizedBox(height: 6),
                    Text(
                      cartProv.couponMessage!,
                      style: TextStyle(
                        fontSize: 12,
                        color: cartProv.discountAmount > 0 ? AppColors.pureVegGreen : Colors.red,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Bill Summary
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
                  const Text('Bill Details', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  _buildBillRow('Item Subtotal', Formatters.formatCurrency(cartProv.subtotal)),
                  if (cartProv.discountAmount > 0)
                    _buildBillRow(
                      'Coupon Discount (${cartProv.couponCode})',
                      '-${Formatters.formatCurrency(cartProv.discountAmount)}',
                      textColor: AppColors.pureVegGreen,
                    ),
                  _buildBillRow('GST & Restaurant Taxes (5%)', Formatters.formatCurrency(cartProv.taxAmount)),
                  const Divider(height: 20),
                  _buildBillRow(
                    'To Pay',
                    Formatters.formatCurrency(cartProv.grandTotal),
                    isBold: true,
                    fontSize: 16,
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Payment Option Selector & Testing Info Card
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.divider),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.verified_user, color: AppColors.pureVegGreen, size: 18),
                      SizedBox(width: 6),
                      Text('Payment Options (College Project / Demo)', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF4F8FA),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: const Color(0xFFDCEAF5)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.flash_on, color: Color(0xFF3395FF), size: 20),
                        const SizedBox(width: 8),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Instant Verified Payment (UPI / GPay / PhonePe)',
                                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF0C2340)),
                              ),
                              Text(
                                'Dispatches instantly to Chef KDS & Cashier POS',
                                style: TextStyle(fontSize: 11, color: Colors.black54),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 6),
                        const Icon(Icons.check_circle, color: Colors.green, size: 20),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Customer Order Attribution Card
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.divider),
              ),
              child: Row(
                children: [
                  const Icon(Icons.account_circle, color: AppColors.primary, size: 28),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Ordering for: ${authProv.currentUser?.name ?? "Customer"}',
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                        Text(
                          'Phone: ${authProv.currentUser?.phone.isNotEmpty == true ? authProv.currentUser!.phone : authProv.currentUser?.email ?? "Verified"}',
                          style: const TextStyle(fontSize: 11, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: AppColors.pureVegGreenLight,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: const Text('VERIFIED', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.pureVegGreen)),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Submit Buttons: Primary "Payment Done" + Secondary "Razorpay Gateway"
            if (isClosed)
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.grey.shade200,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Center(
                  child: Text(
                    'Premvati is Closed • Ordering Disabled',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.grey),
                  ),
                ),
              )
            else if (cartProv.orderType == 'DINE_IN' && blankTables.isEmpty) ...[
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.red.shade300),
                ),
                child: const Center(
                  child: Text(
                    '🚫 Cannot Place Dine-In Order: All Tables Occupied\nPlease select "Takeaway" above or wait for a table.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.red),
                  ),
                ),
              ),
            ] else if (_isPlacingOrder)
              const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(vertical: 12),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2)),
                      SizedBox(width: 12),
                      Flexible(
                        child: Text(
                          'Processing Order & Dispatching to Kitchen...',
                          style: TextStyle(fontWeight: FontWeight.bold),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
              )
            else ...[
              // Option 1: Direct Payment Done (Test & College Project Demo Mode)
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.pureVegGreen,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  onPressed: () => _handlePlaceOrder(directPaymentDone: true),
                  icon: const Icon(Icons.check_circle_outline, size: 20),
                  label: Text(
                    'Payment Done • Place Order (${Formatters.formatCurrency(cartProv.grandTotal)})',
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                  ),
                ),
              ),

              const SizedBox(height: 10),

              // Option 2: Live Razorpay Gateway Modal
              SizedBox(
                width: double.infinity,
                height: 44,
                child: OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: const Color(0xFF0C2340),
                    side: const BorderSide(color: Color(0xFF0C2340), width: 1.5),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  onPressed: () => _handlePlaceOrder(directPaymentDone: false),
                  icon: const Icon(Icons.flash_on, size: 18, color: Color(0xFF3395FF)),
                  label: const Text(
                    'Pay via Razorpay / UPI QR (Live Trial Gateway)',
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildTypeOption(String key, String label, IconData icon, CartProvider prov) {
    final isSelected = prov.orderType == key;
    return InkWell(
      onTap: () => prov.setOrderType(key),
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 16, color: isSelected ? Colors.white : Colors.black87),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                color: isSelected ? Colors.white : Colors.black87,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentChip(String method, IconData icon, CartProvider prov, {bool isRazorpay = false}) {
    final isSelected = prov.paymentMethod == method;
    return Expanded(
      child: InkWell(
        onTap: () => prov.setPaymentMethod(method),
        borderRadius: BorderRadius.circular(8),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: isSelected
                ? (isRazorpay ? const Color(0xFF0C2340) : AppColors.primaryContainer)
                : Colors.grey.shade50,
            border: Border.all(
              color: isSelected
                  ? (isRazorpay ? const Color(0xFF0C2340) : AppColors.primary)
                  : AppColors.divider,
              width: isSelected ? 1.5 : 1,
            ),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                size: 14,
                color: isSelected
                    ? (isRazorpay ? Colors.greenAccent : AppColors.primary)
                    : Colors.grey,
              ),
              const SizedBox(width: 3),
              Text(
                method,
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: isSelected
                      ? (isRazorpay ? Colors.white : AppColors.primaryDark)
                      : Colors.black87,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildBillRow(String label, String value, {bool isBold = false, double fontSize = 13, Color? textColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: fontSize,
              fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
              color: textColor ?? AppColors.textPrimary,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontSize: fontSize,
              fontWeight: isBold ? FontWeight.bold : FontWeight.w600,
              color: textColor ?? AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}
