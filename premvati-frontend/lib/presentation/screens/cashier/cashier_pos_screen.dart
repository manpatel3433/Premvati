import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/responsive_layout.dart';
import '../../state/auth_provider.dart';
import '../../state/branch_provider.dart';
import '../../state/menu_provider.dart';
import '../../state/order_provider.dart';
import '../../state/admin_provider.dart';
import '../../../domain/entities/menu_item_entity.dart';
import '../../../domain/entities/table_booking_entity.dart';
import '../../../domain/entities/order_entity.dart';
import '../../../core/network/socket_service.dart';
import '../../widgets/dietary_badge.dart';
import 'package:qr_flutter/qr_flutter.dart';

class CashierPosScreen extends StatefulWidget {
  final Function(String key)? onNavigate;

  const CashierPosScreen({super.key, this.onNavigate});

  @override
  State<CashierPosScreen> createState() => _CashierPosScreenState();
}

class _CashierPosScreenState extends State<CashierPosScreen> with TickerProviderStateMixin {
  late TabController _desktopTabController;
  late TabController _mobileTabController;

  // Active Walk-in Ticket items and customized add-ons
  final Map<MenuItemEntity, int> _ticketItems = {};
  final Map<String, List<Map<String, dynamic>>> _selectedAddOnsPerItem = {};

  final TextEditingController _customerNameController = TextEditingController();
  final TextEditingController _customerPhoneController = TextEditingController();
  final TextEditingController _tableNumberController = TextEditingController(text: 'Table 1');
  String _orderType = 'DINE_IN';
  String _paymentMethod = 'CASH';
  bool _isSubmitting = false;

  String _tableFilter = 'ALL';
  String _floorFilter = 'ALL';
  String _branchOrderFilter = 'ALL'; // 'ALL', 'APP', 'POS'
  final TextEditingController _branchOrderSearchCtrl = TextEditingController();
  final List<String> _branchTables = List.generate(20, (i) => 'Table ${i + 1}');

  @override
  void initState() {
    super.initState();
    _desktopTabController = TabController(length: 4, vsync: this);
    _mobileTabController = TabController(length: 5, vsync: this);

    _desktopTabController.addListener(() {
      if (_desktopTabController.index == 3 && !_desktopTabController.indexIsChanging) {
        final branchProv = Provider.of<BranchProvider>(context, listen: false);
        final adminProv = Provider.of<AdminProvider>(context, listen: false);
        if (branchProv.selectedBranch != null) {
          adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
        }
      }
    });

    _mobileTabController.addListener(() {
      if (_mobileTabController.index == 4 && !_mobileTabController.indexIsChanging) {
        final branchProv = Provider.of<BranchProvider>(context, listen: false);
        final adminProv = Provider.of<AdminProvider>(context, listen: false);
        if (branchProv.selectedBranch != null) {
          adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
        }
      }
    });

    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  void _loadData() {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);
    final adminProv = Provider.of<AdminProvider>(context, listen: false);
    final user = authProv.currentUser;
    final bId = user?.branchId ?? branchProv.selectedBranch?.id;

    if (user?.branchId != null) {
      branchProv.selectBranchForUser(user!.branchId, userBranchCity: user.branchCity);
    }

    menuProv.initSocketListener();
    orderProv.initSocketListeners();

    if (bId != null) {
      SocketService().joinBranch(bId);
      orderProv.setCurrentBranch(bId);
      menuProv.loadMenu(bId, includeAll: true);
      orderProv.loadBranchOrders(bId);
      orderProv.loadTableStatus(bId);
      orderProv.loadTableBookings(bId);
      adminProv.loadCashierDailySummary(bId);
    }
  }

  @override
  void dispose() {
    _desktopTabController.dispose();
    _mobileTabController.dispose();
    _customerNameController.dispose();
    _customerPhoneController.dispose();
    _tableNumberController.dispose();
    _branchOrderSearchCtrl.dispose();
    super.dispose();
  }

  double get ticketSubtotal {
    double sum = 0.0;
    _ticketItems.forEach((item, qty) {
      double itemPrice = item.price;
      final addOns = _selectedAddOnsPerItem[item.id] ?? [];
      for (var addOn in addOns) {
        final addOnQty = (addOn['quantity'] as num?)?.toInt() ?? 1;
        itemPrice += (addOn['price'] as num).toDouble() * addOnQty;
      }
      sum += itemPrice * qty;
    });
    return sum;
  }

  double get ticketTax => ticketSubtotal * 0.05;
  double get ticketTotal => ticketSubtotal + ticketTax;

  void _addToTicket(MenuItemEntity item, {List<Map<String, dynamic>>? addOns}) {
    if (!item.isAvailable) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('⚠️ Dish "${item.name}" is OUT OF STOCK.'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }
    if (!item.isMealSlotActive) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('⚠️ ${item.mealSlotReason ?? "Dish outside current meal slot schedule."}'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    setState(() {
      _ticketItems[item] = (_ticketItems[item] ?? 0) + 1;
      if (addOns != null && addOns.isNotEmpty) {
        _selectedAddOnsPerItem[item.id] = addOns;
      }
    });
  }

  void _removeFromTicket(MenuItemEntity item) {
    setState(() {
      final current = _ticketItems[item] ?? 0;
      if (current > 1) {
        _ticketItems[item] = current - 1;
      } else {
        _ticketItems.remove(item);
        _selectedAddOnsPerItem.remove(item.id);
      }
    });
  }

  Future<void> _chargeTicket() async {
    if (_ticketItems.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ POS Ticket is empty. Please select dishes from the menu first.'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    final customerName = _customerNameController.text.trim();
    final customerPhone = _customerPhoneController.text.trim();

    if (customerName.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ Please enter Customer Name.'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    if (customerPhone.isEmpty || customerPhone.length < 8) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ Please enter a valid Customer Mobile Number (min 8 digits).'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);

    if (branchProv.selectedBranch == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('⚠️ No branch selected.'), backgroundColor: Colors.red),
      );
      return;
    }

    final isClosed = !menuProv.isBranchOpen || !branchProv.selectedBranch!.isOperatingNow;
    if (isClosed) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('⚠️ Premvati is currently closed. ${menuProv.statusMessage ?? "Order creation is disabled."}'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    if (_paymentMethod == 'UPI') {
      _showUpiScannerModal();
      return;
    }

    setState(() => _isSubmitting = true);
    await _executeOrderSubmission(paymentMethod: 'CASH');
    if (mounted) setState(() => _isSubmitting = false);
  }

  Future<bool> _executeOrderSubmission({required String paymentMethod}) async {
    final customerName = _customerNameController.text.trim();
    final customerPhone = _customerPhoneController.text.trim();
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);
    final adminProv = Provider.of<AdminProvider>(context, listen: false);

    final itemsPayload = _ticketItems.entries.map((e) {
      return {
        'menuItemId': e.key.id,
        'quantity': e.value,
        'selectedAddOns': _selectedAddOnsPerItem[e.key.id] ?? <Map<String, dynamic>>[],
        'specialInstructions': '',
      };
    }).toList();

    final hasFloors = branchProv.hasFloors;
    final order = await orderProv.placeWalkInOrder(
      branchId: branchProv.selectedBranch!.id,
      customerName: customerName,
      customerPhone: customerPhone,
      orderType: hasFloors ? _orderType : 'TAKEAWAY',
      tableNumber: hasFloors && _orderType == 'DINE_IN' ? _tableNumberController.text.trim() : '',
      items: itemsPayload,
      paymentMethod: paymentMethod,
    );

    if (order != null && mounted) {
      setState(() {
        _ticketItems.clear();
        _selectedAddOnsPerItem.clear();
        _customerNameController.clear();
        _customerPhoneController.clear();
      });

      adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
      orderProv.loadTableStatus(branchProv.selectedBranch!.id);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('✅ Order #${order.orderNumber} placed & sent to kitchen! Paid via $paymentMethod • Total: ${Formatters.formatCurrency(order.totalAmount)}'),
          backgroundColor: AppColors.pureVegGreen,
        ),
      );
      return true;
    } else if (mounted) {
      // Check if table conflict occurred (HTTP 409)
      if (orderProv.lastStatusCode == 409 || (orderProv.errorMessage?.toLowerCase().contains('occupied') ?? false)) {
        _showTableConflictDialog(
          context: context,
          tableNumber: _tableNumberController.text.trim(),
          details: orderProv.lastErrorDetails,
          message: orderProv.errorMessage ?? 'Table is currently occupied by an active order.',
          itemsPayload: itemsPayload,
          customerName: customerName,
          customerPhone: customerPhone,
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('❌ Error: ${orderProv.errorMessage ?? "Failed to place order."}'),
            backgroundColor: Colors.red,
          ),
        );
      }
      return false;
    }
    return false;
  }

  void _showUpiScannerModal() {
    if (_ticketItems.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ Please add dishes to the ticket before displaying UPI scanner.'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    final customerName = _customerNameController.text.trim();
    final customerPhone = _customerPhoneController.text.trim();

    if (customerName.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ Please enter Customer Name before generating UPI payment scanner.'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    if (customerPhone.isEmpty || customerPhone.length < 8) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('⚠️ Please enter a valid Customer Mobile Number (min 8 digits).'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final isClosed = !menuProv.isBranchOpen || (branchProv.selectedBranch != null && !branchProv.selectedBranch!.isOperatingNow);
    if (isClosed) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('⚠️ Premvati is currently closed. ${menuProv.statusMessage ?? "Order creation is disabled."}'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    final ticketSubtotal = _ticketItems.entries.fold<double>(
      0.0,
      (sum, e) {
        final addOnsTotal = (_selectedAddOnsPerItem[e.key.id] ?? []).fold<double>(
          0.0,
          (aSum, a) => aSum + ((a['price'] as num?)?.toDouble() ?? 0.0) * ((a['quantity'] as num?)?.toInt() ?? 1),
        );
        return sum + (e.key.price + addOnsTotal) * e.value;
      },
    );
    final ticketTax = (ticketSubtotal * 0.05 * 100).round() / 100;
    final ticketTotal = ticketSubtotal + ticketTax;

    final branchCode = branchProv.selectedBranch?.code.toLowerCase() ?? 'sg';
    final upiId = 'premvati.$branchCode@icici';
    final payeeName = 'BAPS Shri Swaminarayan Premvati';
    final formattedAmount = ticketTotal.toStringAsFixed(2);
    final upiPayload = 'upi://pay?pa=$upiId&pn=${Uri.encodeComponent(payeeName)}&am=$formattedAmount&cu=INR&tn=${Uri.encodeComponent("POS Order Table ${_tableNumberController.text}")}';

    showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogCtx) {
        bool isDialogSubmitting = false;
        String? dialogError;

        return StatefulBuilder(
          builder: (ctx, setDialogState) {
            return AlertDialog(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              titlePadding: const EdgeInsets.fromLTRB(20, 18, 16, 8),
              contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              title: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.primaryContainer,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.qr_code_scanner, color: AppColors.primary, size: 22),
                  ),
                  const SizedBox(width: 10),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Scan UPI To Pay',
                          style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
                        ),
                        Text(
                          'Customer can scan with ANY UPI app',
                          style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.grey),
                    tooltip: 'Cancel Payment',
                    onPressed: isDialogSubmitting
                        ? null
                        : () {
                            Navigator.pop(ctx, false);
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('❌ UPI Payment cancelled. Order was not generated.'),
                                backgroundColor: Colors.orange,
                              ),
                            );
                          },
                  ),
                ],
              ),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Amount Payable Banner
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
                      decoration: BoxDecoration(
                        color: Colors.green.shade50,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.green.shade300),
                      ),
                      child: Column(
                        children: [
                          const Text(
                            'AMOUNT PAYABLE',
                            style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: Colors.green, letterSpacing: 0.8),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            Formatters.formatCurrency(ticketTotal),
                            style: const TextStyle(
                              fontSize: 26,
                              fontWeight: FontWeight.w900,
                              color: AppColors.pureVegGreen,
                            ),
                          ),
                          Text(
                            'Guest: $customerName • ${_orderType == "DINE_IN" ? _tableNumberController.text : "Takeaway"}',
                            style: TextStyle(fontSize: 11, color: Colors.grey.shade700, fontWeight: FontWeight.w500),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),

                    // QR Code Scanner Display
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: Colors.grey.shade300, width: 2),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.06),
                            blurRadius: 10,
                            offset: const Offset(0, 3),
                          ),
                        ],
                      ),
                      child: Column(
                        children: [
                          SizedBox(
                            width: 190,
                            height: 190,
                            child: QrImageView(
                              data: upiPayload,
                              version: QrVersions.auto,
                              size: 190.0,
                              backgroundColor: Colors.white,
                              errorCorrectionLevel: QrErrorCorrectLevel.M,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            upiId,
                            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.black87),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 10),

                    // Supported UPI Apps Badges
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                      decoration: BoxDecoration(
                        color: Colors.grey.shade100,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Column(
                        children: [
                          Text(
                            'Customer Can Scan With Any UPI App:',
                            style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.black87),
                          ),
                          SizedBox(height: 6),
                          Wrap(
                            alignment: WrapAlignment.center,
                            spacing: 6,
                            runSpacing: 4,
                            children: [
                              _UpiAppBadge(name: 'Google Pay', color: Color(0xFF4285F4)),
                              _UpiAppBadge(name: 'PhonePe', color: Color(0xFF5F259F)),
                              _UpiAppBadge(name: 'Paytm', color: Color(0xFF00B9F5)),
                              _UpiAppBadge(name: 'BHIM UPI', color: Color(0xFF00796B)),
                              _UpiAppBadge(name: 'Cred / Any Bank', color: Color(0xFFD32F2F)),
                            ],
                          ),
                        ],
                      ),
                    ),

                    if (dialogError != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        '❌ $dialogError',
                        style: const TextStyle(color: Colors.red, fontSize: 12, fontWeight: FontWeight.bold),
                        textAlign: TextAlign.center,
                      ),
                    ],

                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const SizedBox(
                          width: 12,
                          height: 12,
                          child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.primary),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Waiting for customer to complete payment...',
                          style: TextStyle(fontSize: 11, color: Colors.grey.shade600, fontStyle: FontStyle.italic),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              actionsPadding: const EdgeInsets.fromLTRB(16, 6, 16, 14),
              actions: [
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.red.shade700,
                    side: BorderSide(color: Colors.red.shade300),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  ),
                  icon: const Icon(Icons.cancel_outlined, size: 16),
                  label: const Text('Cancel / Failed', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                  onPressed: isDialogSubmitting
                      ? null
                      : () {
                          Navigator.pop(ctx, false);
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('❌ UPI Payment cancelled or failed. Order was not generated.'),
                              backgroundColor: Colors.orange,
                            ),
                          );
                        },
                ),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.pureVegGreen,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  ),
                  icon: isDialogSubmitting
                      ? const SizedBox(
                          width: 14,
                          height: 14,
                          child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                        )
                      : const Icon(Icons.check_circle, size: 16),
                  label: const Text(
                    'Payment Success • Generate Order',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                  ),
                  onPressed: isDialogSubmitting
                      ? null
                      : () async {
                          setDialogState(() {
                            isDialogSubmitting = true;
                            dialogError = null;
                          });

                          final success = await _executeOrderSubmission(paymentMethod: 'UPI');
                          if (success) {
                            if (ctx.mounted) Navigator.pop(ctx, true);
                          } else {
                            if (ctx.mounted) {
                              final orderProv = Provider.of<OrderProvider>(context, listen: false);
                              setDialogState(() {
                                isDialogSubmitting = false;
                                dialogError = orderProv.errorMessage ?? 'Failed to generate order.';
                              });
                            }
                          }
                        },
                ),
              ],
            );
          },
        );
      },
    );
  }

  Widget _buildPremvatiClosedPosNotice(BuildContext context, MenuProvider menuProv, BranchProvider branchProv) {
    final branch = branchProv.selectedBranch;
    final statusMsg = menuProv.statusMessage ?? branch?.closedReason ?? 'Operating meal slot hours have ended.';
    final nextSlot = branch?.nextMealSlotName ?? menuProv.operatingStatus?['nextSlotName'] ?? 'Next Service';
    final nextSlotTime = branch?.nextMealSlotTime ?? menuProv.operatingStatus?['nextSlotTime'] ?? 'soon';

    return Center(
      child: Container(
        margin: const EdgeInsets.all(24),
        padding: const EdgeInsets.all(28),
        constraints: const BoxConstraints(maxWidth: 550),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: Colors.red.shade200, width: 2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 18,
              offset: const Offset(0, 6),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.red.shade200),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.access_time_filled, color: Colors.red, size: 16),
                  SizedBox(width: 6),
                  Text(
                    'PREMVATI IS CLOSED',
                    style: TextStyle(color: Colors.red, fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 0.8),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Dishes Unavailable for Ordering',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              statusMsg,
              style: TextStyle(fontSize: 13, color: Colors.grey.shade700, height: 1.4),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 18),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.orange.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.orange.shade200),
              ),
              child: Row(
                children: [
                  const Icon(Icons.restaurant, color: Colors.deepOrange, size: 22),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Next Ordering Window',
                          style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.deepOrange),
                        ),
                        Text(
                          '$nextSlot opens at $nextSlotTime',
                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: Colors.black87),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Divider(),
            const SizedBox(height: 10),
            const Text(
              'Daily Meal Service Schedule',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 8),
            _buildPosScheduleRow('Breakfast', '07:00 AM - 11:00 AM'),
            const SizedBox(height: 4),
            _buildPosScheduleRow('Lunch', '11:30 AM - 03:30 PM'),
            const SizedBox(height: 4),
            _buildPosScheduleRow('Snacks', '04:00 PM - 06:30 PM'),
            const SizedBox(height: 4),
            _buildPosScheduleRow('Dinner', '07:00 PM - 10:30 PM'),
            const SizedBox(height: 16),
            const Text(
              'Order creation is disabled while Premvati is closed. No dishes are displayed.',
              style: TextStyle(fontSize: 11, color: Colors.grey, fontStyle: FontStyle.italic),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPosScheduleRow(String title, String timing) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11)),
          Text(timing, style: TextStyle(color: Colors.grey.shade700, fontSize: 11, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }

  void _showTableConflictDialog({
    required BuildContext context,
    required String tableNumber,
    required dynamic details,
    required String message,
    required List<Map<String, dynamic>> itemsPayload,
    required String customerName,
    required String customerPhone,
  }) {
    final activeOrderId = details is Map ? details['activeOrderId']?.toString() : null;
    final activeOrderNumber = details is Map ? details['activeOrderNumber']?.toString() : null;
    final activeCustomer = details is Map ? details['customerName']?.toString() : null;
    final isAppOrder = details is Map ? (details['isAppOrder'] == true || details['cannotGiveTable'] == true) : false;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: isAppOrder ? Colors.red.shade100 : Colors.amber.shade100,
                shape: BoxShape.circle,
              ),
              child: Icon(
                isAppOrder ? Icons.lock : Icons.table_restaurant,
                color: isAppOrder ? Colors.red : Colors.orange,
                size: 28,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    isAppOrder ? 'Table "$tableNumber" Locked by App' : 'Table "$tableNumber" Already Occupied',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  Text(
                    isAppOrder ? 'Customer Mobile App Order Conflict' : 'Occupancy Conflict Management',
                    style: const TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                ],
              ),
            ),
          ],
        ),
        content: Container(
          width: MediaQuery.of(context).size.width < 500 ? double.maxFinite : 480,
          constraints: const BoxConstraints(maxWidth: 480),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: isAppOrder ? Colors.red.shade50 : Colors.orange.shade50,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: isAppOrder ? Colors.red.shade300 : Colors.orange.shade300),
                ),
                child: Row(
                  children: [
                    Icon(
                      isAppOrder ? Icons.error_outline : Icons.info_outline,
                      color: isAppOrder ? Colors.red : Colors.orange,
                      size: 22,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        message,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: isAppOrder ? Colors.red.shade900 : const Color(0xFFE65100),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              if (isAppOrder) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.blue.shade50,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.blue.shade200),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.smartphone, color: Colors.blue, size: 22),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Active Mobile App Order #${activeOrderNumber ?? ""} (${activeCustomer ?? "Customer"}). In accordance with restaurant policy, this table is reserved for the app user and cannot be given to a walk-in guest.',
                          style: TextStyle(fontSize: 11, color: Colors.blue.shade900, height: 1.3),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Please select a different available table or cancel:',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                ),
              ] else ...[
                const Text(
                  'How would you like to handle this table conflict?',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                ),
                const SizedBox(height: 10),

                // Option 1: Append to existing order
                if (activeOrderId != null)
                  Card(
                    elevation: 0,
                    color: Colors.blue.shade50,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                      side: BorderSide(color: Colors.blue.shade200),
                    ),
                    child: ListTile(
                      dense: true,
                      leading: const CircleAvatar(
                        backgroundColor: Colors.blue,
                        child: Icon(Icons.add_shopping_cart, color: Colors.white, size: 18),
                      ),
                      title: Text('Append to Table Bill (#$activeOrderNumber)', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                      subtitle: Text('Merge these dishes into the active bill for ${activeCustomer ?? "seated customer"}.', style: const TextStyle(fontSize: 11)),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 14, color: Colors.blue),
                      onTap: () async {
                        Navigator.pop(ctx);
                        final orderProv = Provider.of<OrderProvider>(context, listen: false);
                        final adminProv = Provider.of<AdminProvider>(context, listen: false);
                        final branchProv = Provider.of<BranchProvider>(context, listen: false);

                        setState(() => _isSubmitting = true);
                        final success = await orderProv.appendItemsToOrder(activeOrderId, itemsPayload);
                        setState(() => _isSubmitting = false);

                        if (success && mounted) {
                          setState(() {
                            _ticketItems.clear();
                            _selectedAddOnsPerItem.clear();
                            _customerNameController.clear();
                            _customerPhoneController.clear();
                          });
                          if (branchProv.selectedBranch != null) {
                            adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
                            orderProv.loadTableStatus(branchProv.selectedBranch!.id);
                          }
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('✅ Successfully appended items to active Table "$tableNumber" (Order #$activeOrderNumber)!'),
                              backgroundColor: AppColors.pureVegGreen,
                            ),
                          );
                        } else if (mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text('❌ ${orderProv.errorMessage ?? "Failed to append items."}'), backgroundColor: Colors.red),
                          );
                        }
                      },
                    ),
                  ),
                const SizedBox(height: 8),

                // Option 2: Force Override & Create New Order (Only for in-store walk-in table conflict)
                Card(
                  elevation: 0,
                  color: Colors.amber.shade50,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                    side: BorderSide(color: Colors.amber.shade300),
                  ),
                  child: ListTile(
                    dense: true,
                    leading: const CircleAvatar(
                      backgroundColor: Colors.deepOrange,
                      child: Icon(Icons.sync_alt, color: Colors.white, size: 18),
                    ),
                    title: const Text('Force Override (Seat New Guests / Split Table)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    subtitle: const Text('Open a distinct new ticket for this table alongside existing bill.', style: TextStyle(fontSize: 11)),
                    trailing: const Icon(Icons.arrow_forward_ios, size: 14, color: Colors.deepOrange),
                    onTap: () async {
                      Navigator.pop(ctx);
                      final orderProv = Provider.of<OrderProvider>(context, listen: false);
                      final adminProv = Provider.of<AdminProvider>(context, listen: false);
                      final branchProv = Provider.of<BranchProvider>(context, listen: false);

                      setState(() => _isSubmitting = true);
                      final order = await orderProv.placeWalkInOrder(
                        branchId: branchProv.selectedBranch!.id,
                        customerName: customerName,
                        customerPhone: customerPhone,
                        orderType: _orderType,
                        tableNumber: tableNumber,
                        items: itemsPayload,
                        paymentMethod: _paymentMethod,
                        forceOverride: true,
                      );
                      setState(() => _isSubmitting = false);

                      if (order != null && mounted) {
                        setState(() {
                          _ticketItems.clear();
                          _selectedAddOnsPerItem.clear();
                          _customerNameController.clear();
                          _customerPhoneController.clear();
                        });
                        if (branchProv.selectedBranch != null) {
                          adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
                          orderProv.loadTableStatus(branchProv.selectedBranch!.id);
                        }
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('✅ Force override approved: Order #${order.orderNumber} placed for Table "$tableNumber"!'),
                            backgroundColor: AppColors.pureVegGreen,
                          ),
                        );
                      } else if (mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('❌ ${orderProv.errorMessage ?? "Failed to place order."}'), backgroundColor: Colors.red),
                        );
                      }
                    },
                  ),
                ),
              ],
            ],
          ),
        ),
        actions: [
          OutlinedButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Change Table / Cancel'),
          ),
        ],
      ),
    );
  }

  void _showAddDishDialog(BuildContext context) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);

    final nameCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final imageUrlCtrl = TextEditingController();
    final extraNameCtrl = TextEditingController();
    final extraPriceCtrl = TextEditingController();

    final presetDishImages = [
      {'name': '🍱 Swaminarayan Thali', 'url': 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80'},
      {'name': '🥔 Sabudana Khichdi (Farali)', 'url': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80'},
      {'name': '🍛 Gujarati Dal & Rice', 'url': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80'},
      {'name': '🍞 Pav Bhaji (No Onion/Garlic)', 'url': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&auto=format&fit=crop&q=80'},
      {'name': '🟡 Dhokla / Khaman', 'url': 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80'},
      {'name': '🥞 Masala Dosa', 'url': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80'},
      {'name': '🍯 Gulab Jamun', 'url': 'https://images.unsplash.com/photo-1667205166258-c923ce2ebdd5?w=600&auto=format&fit=crop&q=80'},
      {'name': '🥭 Mango Lassi', 'url': 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80'},
    ];

    String category = 'Fast Food';
    bool isFarali = false;
    final List<Map<String, dynamic>> extraItems = [];

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(color: AppColors.primaryContainer, borderRadius: BorderRadius.circular(8)),
                  child: const Icon(Icons.fastfood, color: AppColors.primary, size: 24),
                ),
                const SizedBox(width: 10),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Add New Dish / Fastfood', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      Text('Configure item price, category, and extra items', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    ],
                  ),
                ),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 540 ? double.maxFinite : 520,
              constraints: const BoxConstraints(maxWidth: 520),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Dish Name *',
                        hintText: 'e.g. Cheese Butter Masala Pav',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: category,
                            decoration: const InputDecoration(
                              labelText: 'Category *',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                            items: const [
                              DropdownMenuItem(value: 'Fast Food', child: Text('Fast Food')),
                              DropdownMenuItem(value: 'Snacks', child: Text('Snacks')),
                              DropdownMenuItem(value: 'Thali', child: Text('Thali')),
                              DropdownMenuItem(value: 'Farali', child: Text('Farali')),
                              DropdownMenuItem(value: 'Chaat', child: Text('Chaat')),
                              DropdownMenuItem(value: 'Desserts', child: Text('Desserts')),
                              DropdownMenuItem(value: 'Beverages', child: Text('Beverages')),
                            ],
                            onChanged: (val) {
                              if (val != null) setDialogState(() => category = val);
                            },
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextField(
                            controller: priceCtrl,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(
                              labelText: 'Price (₹) *',
                              prefixText: '₹ ',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: descCtrl,
                      maxLines: 2,
                      decoration: const InputDecoration(
                        labelText: 'Description',
                        hintText: 'Pure sattvic preparation, fresh ingredients...',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 12),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text('Fasting / Farali Compliant', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                      subtitle: const Text('Complies with Shravan/Ekadashi fasting rules', style: TextStyle(fontSize: 11)),
                      value: isFarali,
                      activeColor: AppColors.faraliSaffron,
                      onChanged: (val) => setDialogState(() => isFarali = val),
                    ),
                    const SizedBox(height: 12),

                    // Dish Photo Section (Direct URL or Quick-Pick Sattvic Presets)
                    const Text('Dish Photo / Image URL', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                    const Text('Paste any image URL or choose a preset photo below:', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: imageUrlCtrl,
                            decoration: InputDecoration(
                              labelText: 'Image Web URL or Path',
                              hintText: 'https://images.unsplash.com/...',
                              border: const OutlineInputBorder(),
                              isDense: true,
                              suffixIcon: imageUrlCtrl.text.isNotEmpty
                                  ? IconButton(
                                      icon: const Icon(Icons.clear, size: 16),
                                      onPressed: () => setDialogState(() => imageUrlCtrl.clear()),
                                    )
                                  : null,
                            ),
                            onChanged: (_) => setDialogState(() {}),
                          ),
                        ),
                        if (imageUrlCtrl.text.trim().isNotEmpty) ...[
                          const SizedBox(width: 8),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              imageUrlCtrl.text.trim(),
                              width: 48,
                              height: 48,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => Container(
                                width: 48,
                                height: 48,
                                color: Colors.grey.shade200,
                                child: const Icon(Icons.broken_image, size: 20, color: Colors.grey),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: 6),
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: presetDishImages.map((preset) {
                          final isSelected = imageUrlCtrl.text.trim() == preset['url'];
                          return Padding(
                            padding: const EdgeInsets.only(right: 6),
                            child: ActionChip(
                              label: Text(preset['name']!, style: const TextStyle(fontSize: 10)),
                              backgroundColor: isSelected ? AppColors.pureVegGreen.withValues(alpha: 0.2) : Colors.grey.shade100,
                              side: BorderSide(
                                color: isSelected ? AppColors.pureVegGreen : Colors.grey.shade300,
                              ),
                              onPressed: () {
                                setDialogState(() {
                                  imageUrlCtrl.text = preset['url']!;
                                });
                              },
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                    const Divider(height: 24),

                    // Add Extra Items (Add-ons) section
                    const Text('Extra Items / Add-ons', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                    const Text('Configure extras (e.g. Extra Cheese, Extra Pav, Extra Butter, Extra Dip)', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    const SizedBox(height: 8),

                    Row(
                      children: [
                        Expanded(
                          flex: 5,
                          child: TextField(
                            controller: extraNameCtrl,
                            decoration: const InputDecoration(
                              labelText: 'Extra Item Name',
                              hintText: 'e.g. Extra Cheese',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          flex: 3,
                          child: TextField(
                            controller: extraPriceCtrl,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(
                              labelText: 'Price (₹)',
                              prefixText: '₹ ',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primaryContainer,
                            foregroundColor: AppColors.primary,
                          ),
                          onPressed: () {
                            final eName = extraNameCtrl.text.trim();
                            final ePrice = double.tryParse(extraPriceCtrl.text.trim()) ?? 0;
                            if (eName.isNotEmpty) {
                              setDialogState(() {
                                extraItems.add({'name': eName, 'price': ePrice});
                                extraNameCtrl.clear();
                                extraPriceCtrl.clear();
                              });
                            }
                          },
                          child: const Text('Add'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),

                    // Extra items list chips
                    if (extraItems.isNotEmpty)
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: extraItems.map((e) {
                          return Chip(
                            backgroundColor: Colors.orange.shade50,
                            label: Text(
                              '${e['name']} (+₹${e['price']})',
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.deepOrange),
                            ),
                            deleteIcon: const Icon(Icons.close, size: 14),
                            onDeleted: () {
                              setDialogState(() {
                                extraItems.remove(e);
                              });
                            },
                          );
                        }).toList(),
                      ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.pureVegGreen, foregroundColor: Colors.white),
                onPressed: () async {
                  final name = nameCtrl.text.trim();
                  final price = double.tryParse(priceCtrl.text.trim());

                  if (name.isEmpty || price == null || price <= 0) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('⚠️ Please enter a valid Dish Name and Price.'), backgroundColor: Colors.orange),
                    );
                    return;
                  }

                  final payload = {
                    'name': name,
                    'category': category,
                    'price': price,
                    'description': descCtrl.text.trim(),
                    'imageUrl': imageUrlCtrl.text.trim(),
                    'isFarali': isFarali,
                    'branchId': branchProv.selectedBranch?.id,
                    'isAvailable': true,
                    'mealSlots': ['ALL_DAY'],
                    'addOns': extraItems,
                  };

                  final success = await menuProv.addMenuItem(payload);
                  if (context.mounted) {
                    Navigator.pop(ctx);
                    if (success) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('✅ Dish "$name" added successfully to menu!'),
                          backgroundColor: AppColors.pureVegGreen,
                        ),
                      );
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('❌ ${menuProv.errorMessage ?? "Failed to add dish."}'),
                          backgroundColor: Colors.red,
                        ),
                      );
                    }
                  }
                },
                child: const Text('Save Dish'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showFloorSettingsDialog(BuildContext context) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final branch = branchProv.selectedBranch;
    if (branch == null) return;

    bool hasFloors = branch.hasFloors;
    final List<Map<String, dynamic>> floorList = branch.floors.isNotEmpty
        ? branch.floors.map((f) => {
            'name': f['name']?.toString() ?? 'Floor',
            'floorNumber': (f['floorNumber'] as num?)?.toInt() ?? 1,
            'tableCount': (f['tableCount'] as num?)?.toInt() ?? 10,
            'defaultCapacity': (f['defaultCapacity'] as num?)?.toInt() ?? 4,
          }).toList()
        : [
            {
              'name': '1st Floor',
              'floorNumber': 1,
              'tableCount': 10,
              'defaultCapacity': 4,
            }
          ];
    bool isSaving = false;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          final totalCalcTables = floorList.fold<int>(0, (sum, f) => sum + ((f['tableCount'] as int?) ?? 10));

          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.primaryContainer,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Icon(Icons.layers, color: AppColors.primary, size: 24),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Floor & Table Infrastructure', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      Text('${branch.name} (${branch.city})', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                    ],
                  ),
                ),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 540 ? double.maxFinite : 500,
              constraints: const BoxConstraints(maxWidth: 500),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: hasFloors ? Colors.green.shade50 : Colors.amber.shade50,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: hasFloors ? Colors.green.shade300 : Colors.amber.shade300),
                      ),
                      child: Row(
                        children: [
                          Icon(hasFloors ? Icons.domain : Icons.storefront, color: hasFloors ? AppColors.pureVegGreen : Colors.amber.shade800),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  hasFloors ? 'Big Infrastructure (Floors Active)' : 'Small Infrastructure (No Floors/Tables)',
                                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: hasFloors ? AppColors.pureVegGreen : Colors.amber.shade900),
                                ),
                                Text(
                                  hasFloors
                                      ? 'Dine-in floor plan and table seating enabled.'
                                      : 'Counter service & takeaway only. Tables hidden.',
                                  style: const TextStyle(fontSize: 11, color: Colors.black54),
                                ),
                              ],
                            ),
                          ),
                          Switch(
                            value: hasFloors,
                            activeColor: AppColors.pureVegGreen,
                            onChanged: (val) {
                              setDialogState(() => hasFloors = val);
                            },
                          ),
                        ],
                      ),
                    ),
                    if (hasFloors) ...[
                      const SizedBox(height: 16),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Configured Floors (${floorList.length}) • Total: $totalCalcTables Tables',
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.indigo),
                          ),
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.indigo,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                              visualDensity: VisualDensity.compact,
                            ),
                            icon: const Icon(Icons.add, size: 14),
                            label: const Text('Add Floor', style: TextStyle(fontSize: 11)),
                            onPressed: () {
                              setDialogState(() {
                                final nextNum = floorList.length + 1;
                                final suffix = nextNum == 2 ? 'nd' : nextNum == 3 ? 'rd' : 'th';
                                floorList.add({
                                  'name': '$nextNum$suffix Floor',
                                  'floorNumber': nextNum,
                                  'tableCount': 10,
                                  'defaultCapacity': 4,
                                });
                              });
                            },
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      ...floorList.asMap().entries.map((entry) {
                        final idx = entry.key;
                        final f = entry.value;
                        return Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.grey.shade50,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: Colors.indigo.shade100),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  CircleAvatar(
                                    radius: 12,
                                    backgroundColor: Colors.indigo,
                                    child: Text('${idx + 1}', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: TextFormField(
                                      initialValue: f['name']?.toString(),
                                      decoration: const InputDecoration(
                                        labelText: 'Floor Name',
                                        isDense: true,
                                        contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 8),
                                        border: OutlineInputBorder(),
                                      ),
                                      onChanged: (val) => f['name'] = val,
                                    ),
                                  ),
                                  if (floorList.length > 1) ...[
                                    const SizedBox(width: 6),
                                    IconButton(
                                      icon: const Icon(Icons.delete_outline, color: Colors.red, size: 20),
                                      tooltip: 'Remove Floor',
                                      onPressed: () => setDialogState(() => floorList.removeAt(idx)),
                                    ),
                                  ],
                                ],
                              ),
                              const SizedBox(height: 10),
                              Row(
                                children: [
                                  Expanded(
                                    child: Row(
                                      children: [
                                        const Text('Tables: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                                        IconButton(
                                          icon: const Icon(Icons.remove_circle_outline, size: 18),
                                          onPressed: (f['tableCount'] as int) > 1
                                              ? () => setDialogState(() => f['tableCount'] = (f['tableCount'] as int) - 1)
                                              : null,
                                        ),
                                        Text('${f['tableCount']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                        IconButton(
                                          icon: const Icon(Icons.add_circle_outline, size: 18),
                                          onPressed: () => setDialogState(() => f['tableCount'] = (f['tableCount'] as int) + 1),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Expanded(
                                    child: Row(
                                      children: [
                                        const Text('Capacity: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                                        IconButton(
                                          icon: const Icon(Icons.remove_circle_outline, size: 18),
                                          onPressed: (f['defaultCapacity'] as int) > 1
                                              ? () => setDialogState(() => f['defaultCapacity'] = (f['defaultCapacity'] as int) - 1)
                                              : null,
                                        ),
                                        Text('${f['defaultCapacity']} 👥', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.deepPurple)),
                                        IconButton(
                                          icon: const Icon(Icons.add_circle_outline, size: 18),
                                          onPressed: () => setDialogState(() => f['defaultCapacity'] = (f['defaultCapacity'] as int) + 1),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        );
                      }),
                    ],
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Cancel'),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                onPressed: isSaving
                    ? null
                    : () async {
                        setDialogState(() => isSaving = true);
                        final ok = await branchProv.updateFloorSettings(
                          hasFloors: hasFloors,
                          totalTables: totalCalcTables,
                          floorCount: floorList.length,
                          floors: floorList,
                        );
                        setDialogState(() => isSaving = false);
                        if (context.mounted) {
                          Navigator.pop(ctx);
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(ok
                                  ? '✅ Floor settings updated successfully!'
                                  : '❌ ${branchProv.errorMessage ?? "Failed to update floor settings."}'),
                              backgroundColor: ok ? AppColors.pureVegGreen : Colors.red,
                            ),
                          );
                        }
                      },
                child: isSaving
                    ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Text('Save Floor Settings'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showBookTableModal({String? preselectedTable, int? preselectedCap, String? preselectedFloor}) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);
    final branch = branchProv.selectedBranch;
    if (branch == null) return;

    final nameCtrl = TextEditingController(text: _customerNameController.text.trim());
    final phoneCtrl = TextEditingController(text: _customerPhoneController.text.trim());
    int guestCount = preselectedCap ?? 4;
    DateTime selectedDate = DateTime.now();
    String selectedSlot = '19:30';
    String selectedTable = preselectedTable ?? (branch.allTablesWithCapacity.isNotEmpty ? branch.allTablesWithCapacity.first['tableNumber'] as String : 'Table 1');
    bool isSubmitting = false;

    final timeSlots = [
      '12:00', '12:30', '13:00', '13:30', '14:00',
      '19:00', '19:30', '20:00', '20:30', '21:00'
    ];

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          final tables = branch.allTablesWithCapacity;

          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.event_seat, color: Colors.deepPurple),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text('Book Dining Table', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 460 ? double.maxFinite : 440,
              constraints: const BoxConstraints(maxWidth: 440),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Customer Name *',
                        prefixIcon: Icon(Icons.person, size: 16),
                        isDense: true,
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: phoneCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Customer Phone *',
                        prefixIcon: Icon(Icons.phone, size: 16),
                        isDense: true,
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        const Text('Guests: ', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        IconButton(
                          icon: const Icon(Icons.remove_circle_outline),
                          onPressed: guestCount > 1 ? () => setDialogState(() => guestCount--) : null,
                        ),
                        Text('$guestCount 👥', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.deepPurple)),
                        IconButton(
                          icon: const Icon(Icons.add_circle_outline),
                          onPressed: guestCount < 30 ? () => setDialogState(() => guestCount++) : null,
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Text('Assign Floor & Table:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    const SizedBox(height: 6),
                    DropdownButtonFormField<String>(
                      value: tables.any((t) => t['tableNumber'] == selectedTable) ? selectedTable : (tables.isNotEmpty ? tables.first['tableNumber'] as String : null),
                      decoration: const InputDecoration(
                        isDense: true,
                        contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                        border: OutlineInputBorder(),
                      ),
                      items: tables.map((t) {
                        final tbl = t['tableNumber'] as String;
                        final flr = t['floorName']?.toString() ?? '';
                        final cap = (t['capacity'] as num?)?.toInt() ?? 4;
                        return DropdownMenuItem<String>(
                          value: tbl,
                          child: Text('$tbl • $flr (👥 $cap seats)', style: const TextStyle(fontSize: 13)),
                        );
                      }).toList(),
                      onChanged: (val) {
                        if (val != null) {
                          setDialogState(() {
                            selectedTable = val;
                            guestCount = branch.getTableCapacity(val);
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 12),
                    const Text('Time Slot:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: timeSlots.map((slot) {
                        final isSel = slot == selectedSlot;
                        return ChoiceChip(
                          label: Text(slot, style: TextStyle(fontSize: 11, color: isSel ? Colors.white : Colors.black87)),
                          selected: isSel,
                          selectedColor: Colors.deepPurple,
                          onSelected: (_) => setDialogState(() => selectedSlot = slot),
                        );
                      }).toList(),
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.deepPurple, foregroundColor: Colors.white),
                onPressed: isSubmitting
                    ? null
                    : () async {
                        final cName = nameCtrl.text.trim();
                        final cPhone = phoneCtrl.text.trim();
                        if (cName.isEmpty || cPhone.isEmpty) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Please enter customer name and phone.'), backgroundColor: Colors.red),
                          );
                          return;
                        }

                        setDialogState(() => isSubmitting = true);
                        final dateStr = selectedDate.toIso8601String().split('T')[0];
                        final ok = await orderProv.bookTable({
                          'branchId': branch.id,
                          'customerName': cName,
                          'customerPhone': cPhone,
                          'guestCount': guestCount,
                          'bookingDate': dateStr,
                          'timeSlot': selectedSlot,
                          'tableNumber': selectedTable,
                        });
                        setDialogState(() => isSubmitting = false);

                        if (ok && context.mounted) {
                          Navigator.pop(ctx);
                          orderProv.loadTableBookings(branch.id);
                          orderProv.loadTableStatus(branch.id);
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('✅ $selectedTable booked successfully for $cName ($guestCount guests)!'),
                              backgroundColor: AppColors.pureVegGreen,
                            ),
                          );
                        } else if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('❌ ${orderProv.errorMessage ?? "Failed to book table."}'),
                              backgroundColor: Colors.red,
                            ),
                          );
                        }
                      },
                child: isSubmitting
                    ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Text('Confirm Reservation'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showEditDishDialog(BuildContext context, MenuItemEntity item) {
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final nameCtrl = TextEditingController(text: item.name);
    final priceCtrl = TextEditingController(text: item.price.toStringAsFixed(0));
    final descCtrl = TextEditingController(text: item.description);
    final imageUrlCtrl = TextEditingController(text: item.imageUrl);
    String category = item.category;
    bool isFarali = item.isFarali;
    bool isSaving = false;

    final presetDishImages = [
      {'name': '🥛 Masala Chaas', 'url': '/uploads/dishes/masala_chas.jpg'},
      {'name': '🟡 Khaman / Dhokla', 'url': '/uploads/dishes/khaman_dhokla.jpg'},
      {'name': '🍱 Gujarati Thali', 'url': '/uploads/dishes/gujarati_thali.jpg'},
      {'name': '🥔 Sabudana Khichdi', 'url': '/uploads/dishes/sabudana_khichdi.jpg'},
      {'name': '🍘 Sabudana Vada', 'url': '/uploads/dishes/sabudana_vada.jpg'},
      {'name': '🫓 Handvo', 'url': '/uploads/dishes/handvo.jpg'},
      {'name': '🍛 Kaju Curry', 'url': '/uploads/dishes/kaju_curry.jpg'},
      {'name': '🟨 Mohanthal', 'url': '/uploads/dishes/mohanthal.jpg'},
      {'name': '🥣 Moraiya Kheer', 'url': '/uploads/dishes/moraiya_kheer.jpg'},
      {'name': '🍚 Vagharli Khichdi', 'url': '/uploads/dishes/vagharli_khichdi_kadhi.jpg'},
      {'name': '🥔 Farali Pattice', 'url': '/uploads/dishes/farali_pattice.jpg'},
    ];

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.edit, color: AppColors.primary, size: 22),
                const SizedBox(width: 8),
                Expanded(child: Text('Edit Dish: ${item.name}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold))),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 500 ? double.maxFinite : 480,
              constraints: const BoxConstraints(maxWidth: 480),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(labelText: 'Dish Name *', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: ['Fast Food', 'Snacks', 'Thali', 'Farali', 'Chaat', 'Beverages', 'Sweets & Desserts', 'Traditional Gujarati', 'North Indian'].contains(category) ? category : 'Fast Food',
                            decoration: const InputDecoration(labelText: 'Category *', border: OutlineInputBorder(), isDense: true),
                            items: const [
                              DropdownMenuItem(value: 'Fast Food', child: Text('Fast Food')),
                              DropdownMenuItem(value: 'Snacks', child: Text('Snacks')),
                              DropdownMenuItem(value: 'Thali', child: Text('Thali')),
                              DropdownMenuItem(value: 'Farali', child: Text('Farali')),
                              DropdownMenuItem(value: 'Chaat', child: Text('Chaat')),
                              DropdownMenuItem(value: 'Beverages', child: Text('Beverages')),
                              DropdownMenuItem(value: 'Sweets & Desserts', child: Text('Sweets & Desserts')),
                              DropdownMenuItem(value: 'Traditional Gujarati', child: Text('Traditional Gujarati')),
                              DropdownMenuItem(value: 'North Indian', child: Text('North Indian')),
                            ],
                            onChanged: (val) => setDialogState(() => category = val ?? category),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextField(
                            controller: priceCtrl,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(labelText: 'Price (₹) *', border: OutlineInputBorder(), isDense: true, prefixText: '₹ '),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: descCtrl,
                      maxLines: 2,
                      decoration: const InputDecoration(labelText: 'Description', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 8),
                    SwitchListTile(
                      dense: true,
                      title: const Text('Fasting (Farali) Item', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                      subtitle: const Text('Pure fasting food (Sabudana, Moraiyo, Potato, etc.)', style: TextStyle(fontSize: 11)),
                      value: isFarali,
                      activeColor: AppColors.faraliSaffron,
                      onChanged: (val) => setDialogState(() => isFarali = val),
                    ),
                    const SizedBox(height: 12),
                    // Image URL field with live preview & presets
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Expanded(
                          child: TextField(
                            controller: imageUrlCtrl,
                            decoration: InputDecoration(
                              labelText: 'Dish Image URL or Path',
                              hintText: 'e.g. /uploads/dishes/masala_chas.jpg or https://...',
                              border: const OutlineInputBorder(),
                              isDense: true,
                              prefixIcon: const Icon(Icons.image_outlined),
                              suffixIcon: imageUrlCtrl.text.isNotEmpty
                                  ? IconButton(
                                      icon: const Icon(Icons.clear, size: 16),
                                      onPressed: () => setDialogState(() => imageUrlCtrl.clear()),
                                    )
                                  : null,
                            ),
                            onChanged: (_) => setDialogState(() {}),
                          ),
                        ),
                        if (imageUrlCtrl.text.trim().isNotEmpty) ...[
                          const SizedBox(width: 10),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image(
                              image: imageUrlCtrl.text.trim().startsWith('assets/')
                                  ? AssetImage(imageUrlCtrl.text.trim()) as ImageProvider
                                  : NetworkImage(imageUrlCtrl.text.trim().startsWith('http')
                                      ? imageUrlCtrl.text.trim()
                                      : '${AppConstants.defaultSocketUrl}${imageUrlCtrl.text.trim().startsWith('/') ? '' : '/'}${imageUrlCtrl.text.trim()}'),
                              width: 48,
                              height: 48,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => Container(
                                width: 48,
                                height: 48,
                                color: Colors.grey.shade200,
                                child: const Icon(Icons.broken_image, size: 24, color: Colors.grey),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: 8),
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: Text('Tap to set preset image, or paste any image link:', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    ),
                    const SizedBox(height: 6),
                    SizedBox(
                      height: 34,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: presetDishImages.length,
                        separatorBuilder: (_, __) => const SizedBox(width: 6),
                        itemBuilder: (context, i) {
                          final preset = presetDishImages[i];
                          final isSelected = imageUrlCtrl.text.trim() == preset['url'];
                          return ActionChip(
                            label: Text(preset['name']!, style: TextStyle(fontSize: 11, color: isSelected ? Colors.white : Colors.black87)),
                            backgroundColor: isSelected ? AppColors.primary : Colors.grey.shade100,
                            onPressed: () {
                              setDialogState(() {
                                imageUrlCtrl.text = preset['url']!;
                              });
                            },
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                onPressed: isSaving
                    ? null
                    : () async {
                        final name = nameCtrl.text.trim();
                        final price = double.tryParse(priceCtrl.text.trim());
                        if (name.isEmpty || price == null || price <= 0) {
                          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('⚠️ Please enter valid name and price.'), backgroundColor: Colors.orange));
                          return;
                        }
                        setDialogState(() => isSaving = true);
                        final ok = await menuProv.updateMenuItem(item.id, {
                          'name': name,
                          'price': price,
                          'category': category,
                          'description': descCtrl.text.trim(),
                          'isFarali': isFarali,
                          'imageUrl': imageUrlCtrl.text.trim(),
                        });
                        setDialogState(() => isSaving = false);
                        if (context.mounted) {
                          Navigator.pop(ctx);
                          ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                            content: Text(ok ? '✅ Dish updated successfully!' : '❌ ${menuProv.errorMessage ?? "Failed to update dish."}'),
                            backgroundColor: ok ? AppColors.pureVegGreen : Colors.red,
                          ));
                        }
                      },
                child: isSaving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2)) : const Text('Save Changes'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showManageDishesDialog(BuildContext context) {
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    String search = '';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          final allItems = menuProv.rawAllItems.where((i) {
            if (search.isEmpty) return true;
            return i.name.toLowerCase().contains(search.toLowerCase()) ||
                i.category.toLowerCase().contains(search.toLowerCase());
          }).toList();

          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.restaurant_menu, color: AppColors.primary, size: 24),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Manage Dishes • ${branchProv.selectedBranch?.name ?? "Branch Menu"}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      const Text('Add, edit prices, mark Out-of-Stock (86), or remove dishes for your branch', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Add Dish', style: TextStyle(fontSize: 12)),
                  onPressed: () {
                    Navigator.pop(ctx);
                    _showAddDishDialog(context);
                  },
                ),
              ],
            ),
            content: SizedBox(
              width: MediaQuery.of(context).size.width < 760 ? double.maxFinite : 720,
              height: 500,
              child: Column(
                children: [
                  TextField(
                    decoration: InputDecoration(
                      hintText: 'Search dishes by name or category...',
                      prefixIcon: const Icon(Icons.search),
                      isDense: true,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onChanged: (val) => setDialogState(() => search = val.trim()),
                  ),
                  const SizedBox(height: 10),
                  Expanded(
                    child: allItems.isEmpty
                        ? const Center(child: Text('No dishes found.'))
                        : ListView.separated(
                            itemCount: allItems.length,
                            separatorBuilder: (_, __) => const Divider(height: 1),
                            itemBuilder: (context, index) {
                              final item = allItems[index];
                              return ListTile(
                                dense: true,
                                leading: CircleAvatar(
                                  backgroundColor: item.isFarali ? AppColors.faraliSaffronLight : AppColors.primaryContainer,
                                  child: Icon(item.isFarali ? Icons.wb_sunny : Icons.restaurant, size: 18, color: item.isFarali ? AppColors.faraliSaffron : AppColors.primary),
                                ),
                                title: Row(
                                  children: [
                                    Expanded(child: Text(item.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13))),
                                    DietaryBadge(isFarali: item.isFarali, compact: true),
                                    const SizedBox(width: 8),
                                    Text(Formatters.formatCurrency(item.price), style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary, fontSize: 13)),
                                  ],
                                ),
                                subtitle: Row(
                                  children: [
                                    Text(item.category, style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                    const SizedBox(width: 10),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: item.isAvailable ? Colors.green.shade50 : Colors.red.shade50,
                                        borderRadius: BorderRadius.circular(4),
                                        border: Border.all(color: item.isAvailable ? Colors.green : Colors.red),
                                      ),
                                      child: Text(
                                        item.isAvailable ? 'In Stock' : 'Out of Stock (86)',
                                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: item.isAvailable ? Colors.green : Colors.red),
                                      ),
                                    ),
                                  ],
                                ),
                                trailing: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    // Stock toggle
                                    IconButton(
                                      icon: Icon(item.isAvailable ? Icons.check_circle : Icons.do_not_disturb_on, color: item.isAvailable ? Colors.green : Colors.red, size: 20),
                                      tooltip: item.isAvailable ? 'Mark Out of Stock (86)' : 'Mark In Stock',
                                      onPressed: () async {
                                        await menuProv.toggleAvailability(item.id, !item.isAvailable);
                                        setDialogState(() {});
                                      },
                                    ),
                                    // Edit
                                    IconButton(
                                      icon: const Icon(Icons.edit, size: 18, color: Colors.blue),
                                      tooltip: 'Edit Dish',
                                      onPressed: () {
                                        Navigator.pop(ctx);
                                        _showEditDishDialog(context, item);
                                      },
                                    ),
                                    // Delete
                                    IconButton(
                                      icon: const Icon(Icons.delete_outline, size: 18, color: Colors.red),
                                      tooltip: 'Delete Dish',
                                      onPressed: () async {
                                        final confirmed = await showDialog<bool>(
                                          context: context,
                                          builder: (dCtx) => AlertDialog(
                                            title: const Text('Delete Dish'),
                                            content: Text('Are you sure you want to remove "${item.name}" from your branch menu?'),
                                            actions: [
                                              TextButton(onPressed: () => Navigator.pop(dCtx, false), child: const Text('Cancel')),
                                              ElevatedButton(
                                                style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
                                                onPressed: () => Navigator.pop(dCtx, true),
                                                child: const Text('Delete'),
                                              ),
                                            ],
                                          ),
                                        );
                                        if (confirmed == true) {
                                          await menuProv.deleteMenuItem(item.id);
                                          setDialogState(() {});
                                        }
                                      },
                                    ),
                                  ],
                                ),
                              );
                            },
                          ),
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Close')),
            ],
          );
        },
      ),
    );
  }

  void _showProfileDialog(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final user = authProv.currentUser;

    final nameCtrl = TextEditingController(text: user?.name ?? '');
    final phoneCtrl = TextEditingController(text: user?.phone ?? '');
    final oldPasswordCtrl = TextEditingController();
    final newPasswordCtrl = TextEditingController();
    final confirmPasswordCtrl = TextEditingController();

    bool isUpdatingProfile = false;
    bool isChangingPassword = false;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                CircleAvatar(
                  backgroundColor: AppColors.primary,
                  child: const Icon(Icons.person, color: Colors.white),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('My Profile & Password', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                    Text('${user?.email ?? ""} • Role: Cashier', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                  ],
                ),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 500 ? double.maxFinite : 480,
              constraints: const BoxConstraints(maxWidth: 480),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Personal Information', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    const SizedBox(height: 8),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Full Name',
                        prefixIcon: Icon(Icons.badge, size: 18),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: phoneCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Mobile Phone',
                        prefixIcon: Icon(Icons.phone, size: 18),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                        icon: const Icon(Icons.check, size: 16),
                        label: isUpdatingProfile
                            ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : const Text('Update Profile Info'),
                        onPressed: isUpdatingProfile
                            ? null
                            : () async {
                                final n = nameCtrl.text.trim();
                                final p = phoneCtrl.text.trim();
                                if (n.isEmpty) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('⚠️ Name cannot be empty.'), backgroundColor: Colors.orange),
                                  );
                                  return;
                                }

                                setDialogState(() => isUpdatingProfile = true);
                                final ok = await authProv.updateProfile(name: n, phone: p);
                                setDialogState(() => isUpdatingProfile = false);

                                if (context.mounted) {
                                  if (ok) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('✅ Profile updated successfully!'), backgroundColor: AppColors.pureVegGreen),
                                    );
                                  } else {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text('❌ ${authProv.errorMessage ?? "Failed to update profile."}'), backgroundColor: Colors.red),
                                    );
                                  }
                                }
                              },
                      ),
                    ),
                    const Divider(height: 28),

                    // Password change
                    const Text('Change Password', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    const Text('Enter your current old password, then enter your new password.', style: TextStyle(fontSize: 11, color: Colors.grey)),
                    const SizedBox(height: 10),
                    TextField(
                      controller: oldPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Old Password *',
                        prefixIcon: Icon(Icons.lock_clock, size: 18),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: newPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'New Password * (min 6 chars)',
                        prefixIcon: Icon(Icons.lock, size: 18),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: confirmPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Confirm New Password *',
                        prefixIcon: Icon(Icons.lock_outline, size: 18),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(backgroundColor: Colors.blueGrey.shade800, foregroundColor: Colors.white),
                        icon: const Icon(Icons.vpn_key, size: 16),
                        label: isChangingPassword
                            ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : const Text('Save New Password'),
                        onPressed: isChangingPassword
                            ? null
                            : () async {
                                final oldP = oldPasswordCtrl.text.trim();
                                final newP = newPasswordCtrl.text.trim();
                                final confP = confirmPasswordCtrl.text.trim();

                                if (oldP.isEmpty) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('⚠️ Please enter your old password.'), backgroundColor: Colors.orange),
                                  );
                                  return;
                                }
                                if (newP.length < 6) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('⚠️ New password must be at least 6 characters.'), backgroundColor: Colors.orange),
                                  );
                                  return;
                                }
                                if (newP != confP) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('⚠️ Passwords do not match.'), backgroundColor: Colors.red),
                                  );
                                  return;
                                }

                                setDialogState(() => isChangingPassword = true);
                                final ok = await authProv.changePassword(oldPassword: oldP, newPassword: newP);
                                setDialogState(() => isChangingPassword = false);

                                if (context.mounted) {
                                  if (ok) {
                                    oldPasswordCtrl.clear();
                                    newPasswordCtrl.clear();
                                    confirmPasswordCtrl.clear();
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('✅ Password changed successfully!'), backgroundColor: AppColors.pureVegGreen),
                                    );
                                  } else {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text('❌ ${authProv.errorMessage ?? "Failed to change password."}'), backgroundColor: Colors.red),
                                    );
                                  }
                                }
                              },
                      ),
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Close')),
            ],
          );
        },
      ),
    );
  }

  void _showAddOnsPicker(MenuItemEntity item) {
    if (item.addOns.isEmpty) {
      _addToTicket(item);
      return;
    }

    final quantities = <String, int>{};
    final existingAddOns = _selectedAddOnsPerItem[item.id] ?? [];
    for (var a in existingAddOns) {
      quantities[a['name']?.toString() ?? ''] = (a['quantity'] as num?)?.toInt() ?? 1;
    }

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setPickerState) {
          double extraSum = 0;
          for (var addOn in item.addOns) {
            final q = quantities[addOn.name] ?? 0;
            extraSum += addOn.price * q;
          }

          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.add_shopping_cart, color: AppColors.primary, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Select Extra Items for "${item.name}"',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 440 ? double.maxFinite : 420,
              constraints: const BoxConstraints(maxWidth: 420),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Select quantity with + and - buttons for each extra item:',
                      style: TextStyle(fontSize: 12, color: Colors.grey),
                    ),
                    const SizedBox(height: 12),
                    ...item.addOns.map((addOn) {
                      final qty = quantities[addOn.name] ?? 0;
                      final isSelected = qty > 0;

                      return Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(
                          color: isSelected ? Colors.orange.shade50 : Colors.grey.shade50,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: isSelected ? AppColors.primary : Colors.grey.shade300,
                            width: isSelected ? 1.5 : 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    addOn.name,
                                    style: TextStyle(
                                      fontWeight: isSelected ? FontWeight.bold : FontWeight.w600,
                                      fontSize: 13,
                                      color: isSelected ? AppColors.primary : Colors.black87,
                                    ),
                                  ),
                                  Text(
                                    '+₹${addOn.price.toStringAsFixed(0)} each',
                                    style: TextStyle(
                                      color: Colors.green.shade700,
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            if (isSelected)
                              Text(
                                '+₹${(addOn.price * qty).toStringAsFixed(0)}',
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 13,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                            const SizedBox(width: 10),
                            // Interactive Quantity Stepper with Minus and Plus (No checkbox!)
                            Container(
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: Colors.grey.shade300),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  IconButton(
                                    icon: const Icon(Icons.remove, size: 16),
                                    padding: const EdgeInsets.all(4),
                                    constraints: const BoxConstraints(),
                                    color: qty > 0 ? AppColors.primary : Colors.grey.shade400,
                                    onPressed: qty > 0
                                        ? () {
                                            setPickerState(() {
                                              if (qty > 1) {
                                                quantities[addOn.name] = qty - 1;
                                              } else {
                                                quantities.remove(addOn.name);
                                              }
                                            });
                                          }
                                        : null,
                                  ),
                                  Container(
                                    constraints: const BoxConstraints(minWidth: 26),
                                    alignment: Alignment.center,
                                    child: Text(
                                      '$qty',
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 13,
                                        color: isSelected ? AppColors.primary : Colors.grey,
                                      ),
                                    ),
                                  ),
                                  IconButton(
                                    icon: const Icon(Icons.add, size: 16),
                                    padding: const EdgeInsets.all(4),
                                    constraints: const BoxConstraints(),
                                    color: AppColors.primary,
                                    onPressed: () {
                                      setPickerState(() {
                                        quantities[addOn.name] = qty + 1;
                                      });
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                onPressed: () {
                  final selectedList = <Map<String, dynamic>>[];
                  for (var addOn in item.addOns) {
                    final q = quantities[addOn.name] ?? 0;
                    if (q > 0) {
                      selectedList.add({
                        'name': addOn.name,
                        'price': addOn.price,
                        'quantity': q,
                      });
                    }
                  }
                  Navigator.pop(ctx);
                  _addToTicket(item, addOns: selectedList);
                },
                child: Text('Add to Ticket (₹${(item.price + extraSum).toStringAsFixed(0)})'),
              ),
            ],
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final user = authProv.currentUser;
    final screenWidth = MediaQuery.of(context).size.width;
    final isDesktop = screenWidth >= 960;
    final isCompactActions = screenWidth < 1250;
    final isSmallScreen = screenWidth < 700;

    final displayCity = user?.branchCity ?? branchProv.selectedBranch?.city ?? "Ahmedabad";
    final displayBranchName = user?.branchName ?? branchProv.selectedBranch?.name ?? "Branch";

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.point_of_sale, color: AppColors.primary),
            const SizedBox(width: 8),
            Flexible(
              child: Text(
                isSmallScreen ? 'Cashier POS' : 'Cashier POS • 📍 $displayCity • $displayBranchName',
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: isSmallScreen ? 14 : 16, fontWeight: FontWeight.bold),
              ),
            ),
            if (!isSmallScreen) ...[
              const SizedBox(width: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: Colors.green.shade50,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.green.shade300),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.people, size: 14, color: AppColors.pureVegGreen),
                    const SizedBox(width: 4),
                    Text(
                      '${branchProv.activeVisitors} Live',
                      style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.pureVegGreen),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
        actions: isCompactActions
            ? [
                IconButton(
                  icon: const Icon(Icons.restaurant_menu),
                  tooltip: 'Manage Dishes',
                  onPressed: () => _showManageDishesDialog(context),
                ),
                IconButton(
                  icon: const Icon(Icons.add_circle, color: AppColors.pureVegGreen),
                  tooltip: 'Add Dish',
                  onPressed: () => _showAddDishDialog(context),
                ),
                IconButton(
                  icon: Icon(Icons.layers, color: branchProv.hasFloors ? Colors.indigo.shade700 : Colors.grey),
                  tooltip: branchProv.hasFloors ? 'Floor: Active' : 'Floor: Disabled',
                  onPressed: () => _showFloorSettingsDialog(context),
                ),
                IconButton(
                  icon: const Icon(Icons.person, color: Colors.blueGrey),
                  tooltip: 'My Profile',
                  onPressed: () => _showProfileDialog(context),
                ),
                Tooltip(
                  message: branchProv.isFaraliActive ? 'Farali Mode ACTIVE (Tap to turn off)' : 'Regular Menu (Tap for Farali Mode)',
                  child: IconButton(
                    icon: Icon(
                      Icons.wb_sunny,
                      color: branchProv.isFaraliActive ? AppColors.faraliSaffron : Colors.grey,
                    ),
                    onPressed: () async {
                      final newVal = !branchProv.isFaraliActive;
                      await branchProv.toggleFarali(newVal);
                      final menuProv = Provider.of<MenuProvider>(context, listen: false);
                      menuProv.setDietaryFilter(newVal ? 'FARALI' : 'ALL');
                      final bId = user?.branchId ?? branchProv.selectedBranch?.id;
                      if (bId != null) {
                        menuProv.loadMenu(bId, includeAll: true);
                      }
                    },
                  ),
                ),
                const SizedBox(width: 6),
              ]
            : [
                // Manage Dishes & Menu for Branch
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                  icon: const Icon(Icons.restaurant_menu, size: 16),
                  label: const Text('Manage Dishes', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  onPressed: () => _showManageDishesDialog(context),
                ),
                const SizedBox(width: 8),

                // Add Dish / Fastfood Button
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.pureVegGreen,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                  icon: const Icon(Icons.add_circle, size: 16),
                  label: const Text('Add Dish', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  onPressed: () => _showAddDishDialog(context),
                ),
                const SizedBox(width: 8),

                // Floor & Infrastructure Settings Button
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.indigo.shade700,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                  icon: const Icon(Icons.layers, size: 16),
                  label: Text(
                    branchProv.hasFloors ? 'Floor: Active' : 'Floor: Disabled',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                  ),
                  onPressed: () => _showFloorSettingsDialog(context),
                ),
                const SizedBox(width: 8),

                // Cashier Profile & Security Button
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.blueGrey.shade800,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                  icon: const Icon(Icons.person, size: 16),
                  label: const Text('My Profile', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  onPressed: () => _showProfileDialog(context),
                ),
                const SizedBox(width: 10),

                // Daily Fasting (Farali) Toggle Switch
                Container(
                  margin: const EdgeInsets.only(right: 12),
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: branchProv.isFaraliActive ? AppColors.faraliSaffronLight : Colors.grey.shade100,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: branchProv.isFaraliActive ? AppColors.faraliSaffron : Colors.grey.shade300,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.wb_sunny,
                        size: 16,
                        color: branchProv.isFaraliActive ? AppColors.faraliSaffron : Colors.grey,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        branchProv.isFaraliActive ? 'Farali ACTIVE' : 'Regular Menu',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: branchProv.isFaraliActive ? AppColors.faraliSaffron : Colors.black87,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Switch(
                        value: branchProv.isFaraliActive,
                        activeColor: AppColors.faraliSaffron,
                        onChanged: (val) async {
                          await branchProv.toggleFarali(val);
                          final menuProv = Provider.of<MenuProvider>(context, listen: false);
                          menuProv.setDietaryFilter(val ? 'FARALI' : 'ALL');
                          final bId = user?.branchId ?? branchProv.selectedBranch?.id;
                          if (bId != null) {
                            menuProv.loadMenu(bId, includeAll: true);
                          }
                        },
                      ),
                    ],
                  ),
                ),
              ],
        bottom: !isDesktop
            ? TabBar(
                controller: _mobileTabController,
                isScrollable: true,
                tabAlignment: TabAlignment.start,
                tabs: [
                  const Tab(icon: Icon(Icons.grid_view), text: 'POS Menu'),
                  const Tab(icon: Icon(Icons.receipt), text: 'Active Ticket'),
                  Tab(
                    icon: Badge(
                      isLabelVisible: Provider.of<OrderProvider>(context).branchOrders.where((o) => !o.isWalkIn).isNotEmpty,
                      label: Text('${Provider.of<OrderProvider>(context).branchOrders.where((o) => !o.isWalkIn).length}'),
                      child: const Icon(Icons.phone_android),
                    ),
                    text: 'Orders & Bills',
                  ),
                  const Tab(icon: Icon(Icons.table_restaurant), text: 'Floor Tables'),
                  const Tab(icon: Icon(Icons.analytics_outlined), text: 'Daily Stats'),
                ],
              )
            : null,
      ),
      body: isDesktop
          ? Row(
              children: [
                // Left 65%: POS Menu Grid & Category tabs
                Expanded(
                  flex: 6,
                  child: _buildPosMenuSection(),
                ),
                const VerticalDivider(width: 1),
                // Right 35%: Walk-in Ticket & Floor & Daily Balancing
                Expanded(
                  flex: 4,
                  child: Column(
                    children: [
                      TabBar(
                        controller: _desktopTabController,
                        tabs: [
                          const Tab(text: 'Current Ticket'),
                          const Tab(text: 'Floor & Tables'),
                          Tab(
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Text('Orders & Bills'),
                                if (Provider.of<OrderProvider>(context).branchOrders.where((o) => !o.isWalkIn).isNotEmpty) ...[
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: AppColors.pureVegGreen,
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    child: Text(
                                      '${Provider.of<OrderProvider>(context).branchOrders.where((o) => !o.isWalkIn).length}',
                                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ),
                          const Tab(text: 'Daily Stats'),
                        ],
                      ),
                      Expanded(
                        child: TabBarView(
                          controller: _desktopTabController,
                          children: [
                            _buildTicketSection(),
                            _buildTableManagementSection(),
                            _buildBranchOrdersSection(),
                            _buildDailyBalancingSection(),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            )
          : TabBarView(
              controller: _mobileTabController,
              children: [
                _buildPosMenuSection(),
                _buildTicketSection(),
                _buildBranchOrdersSection(),
                _buildTableManagementSection(),
                _buildDailyBalancingSection(),
              ],
            ),
    );
  }

  Widget _buildPosMenuSection() {
    final menuProv = Provider.of<MenuProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final isClosed = !menuProv.isBranchOpen || (branchProv.selectedBranch != null && !branchProv.selectedBranch!.isOperatingNow);

    return Column(
      children: [
        // Dietary Mode Selector: All Dishes | Regular Only | Farali (Fasting) Only
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          color: const Color(0xFFF9FAFB),
          child: Row(
            children: [
              const Icon(Icons.tune, size: 16, color: Colors.blueGrey),
              const SizedBox(width: 6),
              const Text('Menu View:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.blueGrey)),
              const SizedBox(width: 8),
              ChoiceChip(
                label: const Text('All Dishes'),
                selected: menuProv.dietaryFilter == 'ALL',
                selectedColor: AppColors.primary,
                labelStyle: TextStyle(
                  color: menuProv.dietaryFilter == 'ALL' ? Colors.white : Colors.black87,
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                ),
                onSelected: (_) => menuProv.setDietaryFilter('ALL'),
              ),
              const SizedBox(width: 6),
              ChoiceChip(
                avatar: const Icon(Icons.restaurant, size: 14, color: AppColors.pureVegGreen),
                label: const Text('Regular Only'),
                selected: menuProv.dietaryFilter == 'REGULAR',
                selectedColor: AppColors.pureVegGreen,
                labelStyle: TextStyle(
                  color: menuProv.dietaryFilter == 'REGULAR' ? Colors.white : Colors.black87,
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                ),
                onSelected: (_) => menuProv.setDietaryFilter('REGULAR'),
              ),
              const SizedBox(width: 6),
              ChoiceChip(
                avatar: const Icon(Icons.wb_sunny, size: 14, color: AppColors.faraliSaffron),
                label: const Text('Farali (Fasting) Only'),
                selected: menuProv.dietaryFilter == 'FARALI',
                selectedColor: AppColors.faraliSaffron,
                labelStyle: TextStyle(
                  color: menuProv.dietaryFilter == 'FARALI' ? Colors.white : Colors.black87,
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                ),
                onSelected: (_) => menuProv.setDietaryFilter('FARALI'),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        // Category Pills
        Container(
          height: 48,
          padding: const EdgeInsets.symmetric(vertical: 6),
          color: Colors.white,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: menuProv.categories.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (context, index) {
              final cat = menuProv.categories[index];
              final isSelected = cat == menuProv.selectedCategory;
              return ChoiceChip(
                label: Text(cat),
                selected: isSelected,
                selectedColor: AppColors.primary,
                labelStyle: TextStyle(
                  color: isSelected ? Colors.white : Colors.black87,
                  fontSize: 12,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                ),
                onSelected: (_) => menuProv.selectCategory(cat),
              );
            },
          ),
        ),
        const Divider(height: 1),
        // Dish Grid
        Expanded(
          child: isClosed
              ? _buildPremvatiClosedPosNotice(context, menuProv, branchProv)
              : menuProv.isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : menuProv.items.isEmpty
                      ? Center(
                          child: Text('No dishes available in this category.', style: TextStyle(color: Colors.grey.shade600)),
                        )
                  : GridView.builder(
                      padding: const EdgeInsets.all(14),
                      gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                        maxCrossAxisExtent: 240,
                        mainAxisExtent: 165,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 12,
                      ),
                      itemCount: menuProv.items.length,
                      itemBuilder: (context, index) {
                        final item = menuProv.items[index];
                        final qtyInTicket = _ticketItems[item] ?? 0;
                        final isAvailable = item.isAvailable && item.isMealSlotActive;

                        return InkWell(
                          onTap: isAvailable
                              ? () {
                                  if (item.addOns.isNotEmpty) {
                                    _showAddOnsPicker(item);
                                  } else {
                                    _addToTicket(item);
                                  }
                                }
                              : null,
                          borderRadius: BorderRadius.circular(12),
                          child: Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: isAvailable ? Colors.white : Colors.grey.shade100,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: qtyInTicket > 0 ? AppColors.primary : AppColors.divider,
                                width: qtyInTicket > 0 ? 2 : 1,
                              ),
                              boxShadow: const [
                                BoxShadow(color: Color(0x06000000), blurRadius: 4, offset: Offset(0, 2)),
                              ],
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    DietaryBadge(isFarali: item.isFarali, compact: true),
                                    const SizedBox(width: 4),
                                    if (item.addOns.isNotEmpty)
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                                        decoration: BoxDecoration(
                                          color: Colors.orange.shade50,
                                          borderRadius: BorderRadius.circular(4),
                                          border: Border.all(color: Colors.orange.shade200),
                                        ),
                                        child: Text(
                                          '+${item.addOns.length} Extras',
                                          style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.deepOrange),
                                        ),
                                      ),
                                    const Spacer(),
                                    // Quick Stock Toggle icon
                                    IconButton(
                                      padding: EdgeInsets.zero,
                                      constraints: const BoxConstraints(),
                                      icon: Icon(
                                        item.isAvailable ? Icons.check_circle : Icons.do_not_disturb_on,
                                        size: 16,
                                        color: item.isAvailable ? Colors.green : Colors.red,
                                      ),
                                      tooltip: item.isAvailable ? 'Mark 86 (Out of Stock)' : 'Mark In Stock',
                                      onPressed: () async {
                                        await menuProv.toggleAvailability(item.id, !item.isAvailable);
                                      },
                                    ),
                                    const SizedBox(width: 4),
                                    if (qtyInTicket > 0)
                                      CircleAvatar(
                                        radius: 10,
                                        backgroundColor: AppColors.primary,
                                        child: Text(
                                          '$qtyInTicket',
                                          style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  item.name,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontWeight: FontWeight.bold,
                                    fontSize: 13,
                                    color: isAvailable ? AppColors.textPrimary : Colors.grey,
                                  ),
                                ),
                                const Spacer(),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      Formatters.formatCurrency(item.price),
                                      style: TextStyle(
                                        fontWeight: FontWeight.w800,
                                        fontSize: 14,
                                        color: isAvailable ? AppColors.primaryDark : Colors.grey,
                                      ),
                                    ),
                                    if (!item.isAvailable)
                                      const Text('86 OUT', style: TextStyle(color: Colors.red, fontSize: 10, fontWeight: FontWeight.bold))
                                    else if (!item.isMealSlotActive)
                                      const Text('CUTOFF', style: TextStyle(color: Colors.orange, fontSize: 10, fontWeight: FontWeight.bold))
                                    else
                                      const Icon(Icons.add_circle, color: AppColors.primary, size: 22),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }

  Widget _buildTicketSection() {
    final orderProv = Provider.of<OrderProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final menuProv = Provider.of<MenuProvider>(context);
    final isClosed = !menuProv.isBranchOpen || (branchProv.selectedBranch != null && !branchProv.selectedBranch!.isOperatingNow);
    final occupiedTableNames = orderProv.occupiedTables
        .map((t) => t['tableNumber']?.toString().trim())
        .where((t) => t != null && t.isNotEmpty)
        .toSet();
    final bookedTableNames = orderProv.tableBookings
        .where((b) => b.status == 'CONFIRMED')
        .map((b) => b.tableNumber.trim())
        .where((t) => t.isNotEmpty)
        .toSet();
    final branch = branchProv.selectedBranch;
    final allTablesWithCap = branch?.allTablesWithCapacity ?? [];
    final allTableNames = allTablesWithCap.isNotEmpty
        ? allTablesWithCap.map((t) => t['tableNumber'] as String).toList()
        : List.generate(branch?.totalTables ?? 20, (i) => 'Table ${i + 1}');

    final unavailableTables = occupiedTableNames.union(bookedTableNames);
    final blankTables = allTableNames.where((t) => !unavailableTables.contains(t)).toList();

    // Auto-select first available blank table if current table is unavailable and order is DINE_IN
    if (_orderType == 'DINE_IN') {
      if (!blankTables.contains(_tableNumberController.text) && blankTables.isNotEmpty) {
        _tableNumberController.text = blankTables.first;
      }
    }

    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Customer details: Name & Mobile Number (Mandatory)
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _customerNameController,
                  decoration: const InputDecoration(
                    labelText: 'Customer Name *',
                    hintText: 'e.g. Ramesh Patel',
                    isDense: true,
                    prefixIcon: Icon(Icons.person, size: 16),
                    contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _customerPhoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Customer Mobile *',
                    hintText: 'e.g. 9876543210',
                    isDense: true,
                    prefixIcon: Icon(Icons.phone, size: 16),
                    contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          // Table / Order Type Row: Displays ONLY blank tables when generating Dine-In order
          Row(
            children: [
              Expanded(
                child: !branchProv.hasFloors
                    ? Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                        decoration: BoxDecoration(
                          color: Colors.blueGrey.shade50,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: Colors.blueGrey.shade200),
                        ),
                        child: const Row(
                          children: [
                            Icon(Icons.storefront, color: Colors.blueGrey, size: 18),
                            SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                'Quick Counter (Small Infrastructure - No Tables)',
                                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.blueGrey),
                              ),
                            ),
                          ],
                        ),
                      )
                    : (_orderType == 'DINE_IN'
                        ? (blankTables.isEmpty
                            ? Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                                decoration: BoxDecoration(
                                  color: Colors.red.shade50,
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: Colors.red.shade300),
                                ),
                                child: const Row(
                                  children: [
                                    Icon(Icons.warning_amber_rounded, color: Colors.red, size: 18),
                                    SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        'No blank tables available!',
                                        style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold, fontSize: 12),
                                      ),
                                    ),
                                  ],
                                ),
                              )
                            : DropdownButtonFormField<String>(
                                value: blankTables.contains(_tableNumberController.text)
                                    ? _tableNumberController.text
                                    : (blankTables.isNotEmpty ? blankTables.first : null),
                                decoration: const InputDecoration(
                                  labelText: 'Select Blank Table * (Dine-In)',
                                  isDense: true,
                                  prefixIcon: Icon(Icons.table_restaurant, size: 16, color: AppColors.pureVegGreen),
                                  contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                                  border: OutlineInputBorder(),
                                ),
                                items: blankTables.map((tbl) {
                                  final cap = branch?.getTableCapacity(tbl) ?? 4;
                                  final flr = branch?.getTableFloor(tbl) ?? '';
                                  final label = flr.isNotEmpty ? '$tbl • $flr (👥 $cap seats)' : '$tbl (👥 $cap seats)';
                                  return DropdownMenuItem<String>(
                                    value: tbl,
                                    child: Text(
                                      label,
                                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.pureVegGreen),
                                    ),
                                  );
                                }).toList(),
                                onChanged: (val) {
                                  if (val != null) {
                                    setState(() => _tableNumberController.text = val);
                                  }
                                },
                              ))
                        : Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                            decoration: BoxDecoration(
                              color: Colors.orange.shade50,
                              borderRadius: BorderRadius.circular(6),
                              border: Border.all(color: Colors.orange.shade300),
                            ),
                            child: const Row(
                              children: [
                                Icon(Icons.takeout_dining, color: Colors.deepOrange, size: 18),
                                SizedBox(width: 6),
                                Text('Takeaway Counter Order', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.deepOrange)),
                              ],
                            ),
                          )),
              ),
              const SizedBox(width: 8),
              if (branchProv.hasFloors) ...[
                ChoiceChip(
                  label: const Text('Dine-In', style: TextStyle(fontSize: 12)),
                  selected: _orderType == 'DINE_IN',
                  onSelected: (_) {
                    setState(() {
                      _orderType = 'DINE_IN';
                      if (blankTables.isNotEmpty && !blankTables.contains(_tableNumberController.text)) {
                        _tableNumberController.text = blankTables.first;
                      }
                    });
                  },
                ),
                const SizedBox(width: 6),
              ],
              ChoiceChip(
                label: const Text('Takeaway', style: TextStyle(fontSize: 12)),
                selected: _orderType == 'TAKEAWAY' || !branchProv.hasFloors,
                onSelected: (_) {
                  setState(() {
                    _orderType = 'TAKEAWAY';
                    _tableNumberController.text = 'Takeaway Counter';
                  });
                },
              ),
            ],
          ),
          const Divider(height: 20),
          const Text('Order Line Items', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
          const SizedBox(height: 6),
          Expanded(
            child: _ticketItems.isEmpty
                ? const Center(
                    child: Text('Tap items from the POS menu to add to ticket', style: TextStyle(color: Colors.grey)),
                  )
                : ListView.separated(
                    itemCount: _ticketItems.length,
                    separatorBuilder: (_, __) => const Divider(height: 1),
                    itemBuilder: (context, index) {
                      final item = _ticketItems.keys.elementAt(index);
                      final qty = _ticketItems[item]!;
                      final extras = _selectedAddOnsPerItem[item.id] ?? [];
                      double unitTotal = item.price;
                      for (var ex in extras) {
                        final exQty = (ex['quantity'] as num?)?.toInt() ?? 1;
                        unitTotal += (ex['price'] as num).toDouble() * exQty;
                      }

                      return Padding(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(item.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                                  if (extras.isNotEmpty)
                                    Text(
                                      'Extras: ${extras.map((x) => "${x['name']} x${x['quantity'] ?? 1} (+₹${((x['price'] as num) * ((x['quantity'] as num?) ?? 1)).toStringAsFixed(0)})").join(", ")}',
                                      style: const TextStyle(fontSize: 10, color: Colors.deepOrange, fontWeight: FontWeight.bold),
                                    ),
                                  Text(Formatters.formatCurrency(unitTotal), style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                ],
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.remove, size: 16),
                              onPressed: () => _removeFromTicket(item),
                            ),
                            Text('$qty', style: const TextStyle(fontWeight: FontWeight.bold)),
                            IconButton(
                              icon: const Icon(Icons.add, size: 16),
                              onPressed: () => _addToTicket(item),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              Formatters.formatCurrency(unitTotal * qty),
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
          const Divider(),
          // Totals
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Subtotal:'),
              Text(Formatters.formatCurrency(ticketSubtotal)),
            ],
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('GST (5%):'),
              Text(Formatters.formatCurrency(ticketTax)),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Grand Total:', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              Text(
                Formatters.formatCurrency(ticketTotal),
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: AppColors.primary),
              ),
            ],
          ),
          const SizedBox(height: 10),
          // Payment Mode Selector for Cashier Counter (Cash vs Razorpay / UPI)
          Row(
            children: [
              Expanded(
                child: ChoiceChip(
                  avatar: const Icon(Icons.money, size: 16, color: Colors.green),
                  label: const Text('💵 Cash', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  selected: _paymentMethod == 'CASH',
                  selectedColor: Colors.green.shade100,
                  onSelected: (sel) {
                    if (sel) setState(() => _paymentMethod = 'CASH');
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: ChoiceChip(
                  avatar: const Icon(Icons.qr_code, size: 16, color: Color(0xFF0C2340)),
                  label: const Text('⚡ Razorpay / UPI', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  selected: _paymentMethod == 'RAZORPAY' || _paymentMethod == 'UPI',
                  selectedColor: const Color(0xFFDCEAF5),
                  onSelected: (sel) {
                    if (sel) setState(() => _paymentMethod = 'RAZORPAY');
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          // Action Button depending on Cash vs Razorpay
          if (_paymentMethod == 'CASH')
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: isClosed ? Colors.grey.shade400 : AppColors.pureVegGreen,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                onPressed: _isSubmitting || _ticketItems.isEmpty || isClosed
                    ? null
                    : () async {
                        if (_customerNameController.text.trim().isEmpty) {
                          _customerNameController.text = 'Walk-in Guest';
                        }
                        if (_customerPhoneController.text.trim().isEmpty) {
                          _customerPhoneController.text = '9999999999';
                        }
                        setState(() => _isSubmitting = true);
                        await _executeOrderSubmission(paymentMethod: 'CASH');
                        setState(() => _isSubmitting = false);
                      },
                icon: const Icon(Icons.point_of_sale, size: 20),
                label: isClosed
                    ? const Text('Premvati Closed • Orders Disabled', style: TextStyle(fontWeight: FontWeight.bold))
                    : _isSubmitting
                        ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                        : Text(
                            'Receive Cash & Place Order • ${Formatters.formatCurrency(ticketTotal)}',
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                          ),
              ),
            )
          else
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: isClosed ? Colors.grey.shade400 : const Color(0xFF0C2340),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                onPressed: _isSubmitting || _ticketItems.isEmpty || isClosed
                    ? null
                    : () {
                        _showUpiScannerModal();
                      },
                icon: const Icon(Icons.flash_on, color: Color(0xFF3395FF), size: 20),
                label: isClosed
                    ? const Text('Premvati Closed • Orders Disabled', style: TextStyle(fontWeight: FontWeight.bold))
                    : _isSubmitting
                        ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                        : Text(
                            'Pay with Razorpay / UPI • ${Formatters.formatCurrency(ticketTotal)}',
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                          ),
              ),
            ),
        ],
      ),
    );
  }

  // Floor & Tables Management Section
  Widget _buildTableManagementSection() {
    final orderProv = Provider.of<OrderProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);

    if (!branchProv.hasFloors) {
      return Container(
        color: Colors.white,
        padding: const EdgeInsets.all(24),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: Colors.amber.shade50, shape: BoxShape.circle),
                child: Icon(Icons.storefront, size: 48, color: Colors.amber.shade800),
              ),
              const SizedBox(height: 16),
              const Text(
                'Floor Tables Disabled (Small Infrastructure)',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text(
                'This branch is currently configured for Quick Counter / Takeaway service only without dine-in tables.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12, color: Colors.grey),
              ),
              const SizedBox(height: 16),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                icon: const Icon(Icons.layers, size: 18),
                label: const Text('Configure Branch Floor Settings'),
                onPressed: () => _showFloorSettingsDialog(context),
              ),
            ],
          ),
        ),
      );
    }

    final branch = branchProv.selectedBranch;
    final allTablesWithCap = branch?.allTablesWithCapacity ?? [];
    final allTableNames = allTablesWithCap.isNotEmpty
        ? allTablesWithCap.map((t) => t['tableNumber'] as String).toList()
        : List.generate(branch?.totalTables ?? 20, (i) => 'Table ${i + 1}');

    final occupiedTableMap = <String, Map<String, dynamic>>{};
    for (var t in orderProv.occupiedTables) {
      final tNum = t['tableNumber']?.toString().trim();
      if (tNum != null && tNum.isNotEmpty) {
        occupiedTableMap[tNum] = t;
      }
    }

    final bookedTableMap = <String, TableBookingEntity>{};
    for (var b in orderProv.tableBookings) {
      if (b.status == 'CONFIRMED' && b.tableNumber.trim().isNotEmpty) {
        bookedTableMap[b.tableNumber.trim()] = b;
      }
    }

    // Extract available floor names
    final availableFloors = allTablesWithCap
        .map((t) => t['floorName']?.toString() ?? 'Floor 1')
        .toSet()
        .toList();

    final filteredTables = allTableNames.where((tbl) {
      if (_floorFilter != 'ALL') {
        final tFloor = branch?.getTableFloor(tbl) ?? '';
        if (tFloor != _floorFilter) return false;
      }
      final isOccupied = occupiedTableMap.containsKey(tbl);
      final isBooked = bookedTableMap.containsKey(tbl);
      final isBlank = !isOccupied && !isBooked;

      if (_tableFilter == 'BLANK') return isBlank;
      if (_tableFilter == 'OCCUPIED') return isOccupied;
      if (_tableFilter == 'BOOKED') return isBooked;
      return true;
    }).toList();

    final blankCount = allTableNames.where((t) => !occupiedTableMap.containsKey(t) && !bookedTableMap.containsKey(t)).length;
    final occupiedCount = occupiedTableMap.length;
    final bookedCount = bookedTableMap.length;

    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Floor Table Management', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  Text('Live floor plans, seating capacities & dining status', style: TextStyle(fontSize: 11, color: Colors.grey)),
                ],
              ),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.deepPurple,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      visualDensity: VisualDensity.compact,
                    ),
                    icon: const Icon(Icons.event_seat, size: 14),
                    label: const Text('Book Table', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                    onPressed: () => _showBookTableModal(),
                  ),
                  const SizedBox(width: 6),
                  IconButton(
                    icon: const Icon(Icons.refresh, size: 20),
                    tooltip: 'Refresh Tables',
                    onPressed: () {
                      if (branchProv.selectedBranch != null) {
                        orderProv.loadTableStatus(branchProv.selectedBranch!.id);
                        orderProv.loadTableBookings(branchProv.selectedBranch!.id);
                      }
                    },
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 8),

          // Floor Filter Chips (if more than 1 floor configured)
          if (availableFloors.length > 1) ...[
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  const Text('Floor: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.indigo)),
                  const SizedBox(width: 4),
                  ChoiceChip(
                    label: const Text('All Floors'),
                    selected: _floorFilter == 'ALL',
                    onSelected: (_) => setState(() => _floorFilter = 'ALL'),
                  ),
                  ...availableFloors.map((flr) {
                    final isSel = _floorFilter == flr;
                    final floorTableCount = allTablesWithCap.where((t) => t['floorName'] == flr).length;
                    return Padding(
                      padding: const EdgeInsets.only(left: 6),
                      child: ChoiceChip(
                        label: Text('$flr ($floorTableCount)'),
                        selected: isSel,
                        selectedColor: Colors.indigo.shade100,
                        onSelected: (_) => setState(() => _floorFilter = flr),
                      ),
                    );
                  }),
                ],
              ),
            ),
            const SizedBox(height: 6),
          ],

          // Status Filter Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                ChoiceChip(
                  label: Text('All (${allTableNames.length})'),
                  selected: _tableFilter == 'ALL',
                  onSelected: (_) => setState(() => _tableFilter = 'ALL'),
                ),
                const SizedBox(width: 6),
                ChoiceChip(
                  label: Text('Blank ($blankCount)', style: TextStyle(color: _tableFilter == 'BLANK' ? Colors.white : Colors.green.shade800)),
                  selected: _tableFilter == 'BLANK',
                  selectedColor: AppColors.pureVegGreen,
                  onSelected: (_) => setState(() => _tableFilter = 'BLANK'),
                ),
                const SizedBox(width: 6),
                ChoiceChip(
                  label: Text('Occupied ($occupiedCount)', style: TextStyle(color: _tableFilter == 'OCCUPIED' ? Colors.white : Colors.red.shade800)),
                  selected: _tableFilter == 'OCCUPIED',
                  selectedColor: Colors.red.shade700,
                  onSelected: (_) => setState(() => _tableFilter = 'OCCUPIED'),
                ),
                const SizedBox(width: 6),
                ChoiceChip(
                  label: Text('Booked ($bookedCount)', style: TextStyle(color: _tableFilter == 'BOOKED' ? Colors.white : Colors.purple.shade800)),
                  selected: _tableFilter == 'BOOKED',
                  selectedColor: Colors.deepPurple,
                  onSelected: (_) => setState(() => _tableFilter = 'BOOKED'),
                ),
              ],
            ),
          ),
          const Divider(height: 14),

          // Table Grid
          Expanded(
            child: filteredTables.isEmpty
                ? Center(child: Text('No tables found for "$_tableFilter" filter.', style: const TextStyle(color: Colors.grey)))
                : GridView.builder(
                    gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                      maxCrossAxisExtent: 220,
                      mainAxisExtent: 185,
                      crossAxisSpacing: 10,
                      mainAxisSpacing: 10,
                    ),
                    itemCount: filteredTables.length,
                    itemBuilder: (context, index) {
                      final tbl = filteredTables[index];
                      final isOccupied = occupiedTableMap.containsKey(tbl);
                      final isBooked = bookedTableMap.containsKey(tbl);
                      final occupiedData = occupiedTableMap[tbl];
                      final bookedData = bookedTableMap[tbl];

                      final cap = branch?.getTableCapacity(tbl) ?? 4;
                      final floorName = branch?.getTableFloor(tbl) ?? '1st Floor';

                      Color headerColor = AppColors.pureVegGreen;
                      Color bgColor = Colors.green.shade50;
                      Color borderColor = Colors.green.shade300;
                      String statusText = 'BLANK';
                      IconData statusIcon = Icons.check_circle;

                      if (isOccupied) {
                        final orderStatus = occupiedData?['status']?.toString() ?? '';
                        final isChefCompleted = orderStatus == 'COMPLETED';
                        if (isChefCompleted) {
                          headerColor = Colors.orange.shade800;
                          bgColor = Colors.orange.shade50;
                          borderColor = Colors.orange.shade300;
                          statusText = 'DINING';
                          statusIcon = Icons.restaurant;
                        } else {
                          headerColor = Colors.red.shade700;
                          bgColor = Colors.red.shade50;
                          borderColor = Colors.red.shade300;
                          statusText = 'OCCUPIED';
                          statusIcon = Icons.kitchen;
                        }
                      } else if (isBooked) {
                        headerColor = Colors.deepPurple;
                        bgColor = Colors.purple.shade50;
                        borderColor = Colors.purple.shade300;
                        statusText = 'BOOKED';
                        statusIcon = Icons.event_seat;
                      }

                      return Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: bgColor,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: borderColor, width: 1.5),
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
                                      Text(
                                        tbl,
                                        style: TextStyle(fontWeight: FontWeight.w900, fontSize: 14, color: headerColor),
                                      ),
                                      Text(
                                        '$floorName • 👥 $cap seats',
                                        style: TextStyle(fontSize: 10, color: Colors.grey.shade700, fontWeight: FontWeight.w600),
                                      ),
                                    ],
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: headerColor,
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(statusIcon, color: Colors.white, size: 10),
                                      const SizedBox(width: 3),
                                      Text(
                                        statusText,
                                        style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),

                            if (isOccupied && occupiedData != null) ...[
                              if (occupiedData['isWalkIn'] == false)
                                Container(
                                  margin: const EdgeInsets.only(bottom: 4),
                                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: Colors.blue.shade100,
                                    borderRadius: BorderRadius.circular(4),
                                    border: Border.all(color: Colors.blue.shade400),
                                  ),
                                  child: const Text(
                                    '📱 Mobile App Order (Locked)',
                                    style: TextStyle(color: Colors.blue, fontSize: 9, fontWeight: FontWeight.bold),
                                  ),
                                )
                              else if (occupiedData['status'] == 'COMPLETED')
                                Container(
                                  margin: const EdgeInsets.only(bottom: 4),
                                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: Colors.amber.shade100,
                                    borderRadius: BorderRadius.circular(4),
                                    border: Border.all(color: Colors.amber.shade400),
                                  ),
                                  child: const Text(
                                    '🍽️ Food ready • Guest dining',
                                    style: TextStyle(color: Colors.black87, fontSize: 9, fontWeight: FontWeight.bold),
                                  ),
                                ),
                              Text(
                                '#${occupiedData['orderNumber'] ?? ""} • ${occupiedData['customerName'] ?? "Guest"}',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11),
                              ),
                              Text(
                                'Total: ₹${occupiedData['totalAmount'] ?? 0} • ${(occupiedData['items'] as List?)?.length ?? 0} items',
                                style: TextStyle(fontSize: 10, color: Colors.grey.shade700),
                              ),
                              const Spacer(),
                              Row(
                                children: [
                                  Expanded(
                                    child: ElevatedButton(
                                      style: ElevatedButton.styleFrom(
                                        padding: EdgeInsets.zero,
                                        visualDensity: VisualDensity.compact,
                                        backgroundColor: Colors.red.shade600,
                                        foregroundColor: Colors.white,
                                      ),
                                      onPressed: () async {
                                        final confirm = await showDialog<bool>(
                                          context: context,
                                          builder: (ctx) => AlertDialog(
                                            title: Text('Vacate $tbl?'),
                                            content: Text('Free $tbl ($floorName • 👥 $cap Seats)? Active order will be marked completed and table becomes vacant immediately.'),
                                            actions: [
                                              TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
                                              ElevatedButton(
                                                style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
                                                onPressed: () => Navigator.pop(ctx, true),
                                                child: const Text('Vacate Table'),
                                              ),
                                            ],
                                          ),
                                        );
                                        if (confirm == true && branchProv.selectedBranch != null) {
                                          final ok = await orderProv.vacateTable(branchProv.selectedBranch!.id, tbl);
                                          if (context.mounted) {
                                            ScaffoldMessenger.of(context).showSnackBar(
                                              SnackBar(
                                                content: Text(ok ? '✅ $tbl vacated successfully!' : '❌ Failed to vacate table.'),
                                                backgroundColor: ok ? AppColors.pureVegGreen : Colors.red,
                                              ),
                                            );
                                          }
                                        }
                                      },
                                      child: const Text('Vacate', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  Expanded(
                                    child: OutlinedButton(
                                      style: OutlinedButton.styleFrom(
                                        padding: EdgeInsets.zero,
                                        visualDensity: VisualDensity.compact,
                                        side: const BorderSide(color: Colors.deepOrange),
                                      ),
                                      onPressed: () {
                                        _showAppendItemsModal(tbl, occupiedData['_id']?.toString() ?? '');
                                      },
                                      child: const Text('+ Items', style: TextStyle(fontSize: 10, color: Colors.deepOrange, fontWeight: FontWeight.bold)),
                                    ),
                                  ),
                                ],
                              ),
                            ] else if (isBooked && bookedData != null) ...[
                              Text(
                                'Reserved: ${bookedData.customerName}',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11, color: Colors.deepPurple),
                              ),
                              Text(
                                '${bookedData.guestCount} Guests • ${bookedData.timeSlot}',
                                style: const TextStyle(fontSize: 10, color: Colors.grey),
                              ),
                              const Spacer(),
                              SizedBox(
                                width: double.infinity,
                                child: ElevatedButton(
                                  style: ElevatedButton.styleFrom(
                                    padding: EdgeInsets.zero,
                                    visualDensity: VisualDensity.compact,
                                    backgroundColor: Colors.deepPurple,
                                    foregroundColor: Colors.white,
                                  ),
                                  onPressed: () {
                                    setState(() {
                                      _customerNameController.text = bookedData.customerName;
                                      _customerPhoneController.text = bookedData.customerPhone;
                                      _tableNumberController.text = tbl;
                                      _orderType = 'DINE_IN';
                                      if (MediaQuery.of(context).size.width >= 960) {
                                        _desktopTabController.animateTo(0);
                                      } else {
                                        _mobileTabController.animateTo(1);
                                      }
                                    });
                                  },
                                  child: const Text('Seat & Order', style: TextStyle(fontSize: 10)),
                                ),
                              ),
                            ] else ...[
                              Text('👥 Seats: $cap Guests', style: TextStyle(fontSize: 11, color: Colors.green.shade800, fontWeight: FontWeight.w600)),
                              Text('$floorName • Available', style: const TextStyle(fontSize: 10, color: Colors.grey)),
                              const Spacer(),
                              Row(
                                children: [
                                  Expanded(
                                    child: ElevatedButton(
                                      style: ElevatedButton.styleFrom(
                                        padding: EdgeInsets.zero,
                                        visualDensity: VisualDensity.compact,
                                        backgroundColor: AppColors.pureVegGreen,
                                        foregroundColor: Colors.white,
                                      ),
                                      onPressed: () {
                                        setState(() {
                                          _tableNumberController.text = tbl;
                                          _orderType = 'DINE_IN';
                                          if (MediaQuery.of(context).size.width >= 960) {
                                            _desktopTabController.animateTo(0);
                                          } else {
                                            _mobileTabController.animateTo(1);
                                          }
                                        });
                                      },
                                      child: const Text('+ Order', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  Expanded(
                                    child: OutlinedButton(
                                      style: OutlinedButton.styleFrom(
                                        padding: EdgeInsets.zero,
                                        visualDensity: VisualDensity.compact,
                                        side: const BorderSide(color: Colors.deepPurple),
                                      ),
                                      onPressed: () => _showBookTableModal(
                                        preselectedTable: tbl,
                                        preselectedCap: cap,
                                        preselectedFloor: floorName,
                                      ),
                                      child: const Text('Book', style: TextStyle(fontSize: 10, color: Colors.deepPurple, fontWeight: FontWeight.bold)),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ],
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  void _showAppendItemsModal(String tableNumber, String orderId) {
    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);

    MenuItemEntity? selectedItem;
    int qty = 1;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setAppendState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.add_shopping_cart, color: Colors.deepOrange),
                const SizedBox(width: 8),
                Expanded(child: Text('Append Extra Items to $tableNumber', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold))),
              ],
            ),
            content: Container(
              width: MediaQuery.of(context).size.width < 440 ? double.maxFinite : 400,
              constraints: const BoxConstraints(maxWidth: 400),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Select Dish to Add:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<MenuItemEntity>(
                    value: selectedItem,
                    hint: const Text('Choose a dish from menu'),
                    isExpanded: true,
                    items: menuProv.items.where((i) => i.isAvailable).map((item) {
                      return DropdownMenuItem(
                        value: item,
                        child: Text('${item.name} (₹${item.price.toStringAsFixed(0)})'),
                      );
                    }).toList(),
                    onChanged: (val) {
                      setAppendState(() => selectedItem = val);
                    },
                  ),
                  const SizedBox(height: 16),
                  const Text('Quantity:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove_circle_outline),
                        onPressed: qty > 1 ? () => setAppendState(() => qty--) : null,
                      ),
                      Text('$qty', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      IconButton(
                        icon: const Icon(Icons.add_circle_outline),
                        onPressed: () => setAppendState(() => qty++),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.deepOrange, foregroundColor: Colors.white),
                onPressed: selectedItem == null
                    ? null
                    : () async {
                        Navigator.pop(ctx);
                        final appendPayload = [
                          {
                            'menuItemId': selectedItem!.id,
                            'name': selectedItem!.name,
                            'price': selectedItem!.price,
                            'quantity': qty,
                            'selectedAddOns': [],
                          }
                        ];
                        final success = await orderProv.appendItemsToOrder(orderId, appendPayload);
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(success ? '✅ Appended $qty x ${selectedItem!.name} to $tableNumber!' : '❌ Failed to append items.'),
                              backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                            ),
                          );
                        }
                      },
                child: const Text('Append to Table'),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildBranchOrdersSection() {
    final orderProv = Provider.of<OrderProvider>(context);

    final all = orderProv.branchOrders;
    final appOrders = all.where((o) => !o.isWalkIn).toList();
    final walkInOrders = all.where((o) => o.isWalkIn).toList();

    final query = _branchOrderSearchCtrl.text.trim().toLowerCase();

    List<OrderEntity> displayOrders = all;
    if (_branchOrderFilter == 'APP') {
      displayOrders = appOrders;
    } else if (_branchOrderFilter == 'POS') {
      displayOrders = walkInOrders;
    }

    if (query.isNotEmpty) {
      displayOrders = displayOrders.where((o) {
        final matchesOrderNum = o.orderNumber.toLowerCase().contains(query);
        final matchesPhone = o.customerPhone.toLowerCase().contains(query);
        final matchesName = o.customerName.toLowerCase().contains(query);
        final matchesTable = o.tableNumber.toLowerCase().contains(query);
        return matchesOrderNum || matchesPhone || matchesName || matchesTable;
      }).toList();
    }

    return Column(
      children: [
        // Search & Filter Header
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          color: Colors.grey.shade50,
          child: Column(
            children: [
              TextField(
                controller: _branchOrderSearchCtrl,
                decoration: InputDecoration(
                  hintText: 'Ask customer for Order # (e.g. PRM-SGH-01-...) or Phone...',
                  prefixIcon: const Icon(Icons.search, size: 20),
                  suffixIcon: _branchOrderSearchCtrl.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear, size: 18),
                          onPressed: () => setState(() => _branchOrderSearchCtrl.clear()),
                        )
                      : null,
                  isDense: true,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  filled: true,
                  fillColor: Colors.white,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: BorderSide(color: Colors.grey.shade300),
                  ),
                ),
                onChanged: (_) => setState(() {}),
              ),
              const SizedBox(height: 8),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    ChoiceChip(
                      label: Text('All Orders (${all.length})'),
                      selected: _branchOrderFilter == 'ALL',
                      onSelected: (_) => setState(() => _branchOrderFilter = 'ALL'),
                    ),
                    const SizedBox(width: 8),
                    ChoiceChip(
                      avatar: const Icon(Icons.phone_android, size: 16),
                      label: Text('📱 Customer App (${appOrders.length})'),
                      selected: _branchOrderFilter == 'APP',
                      selectedColor: AppColors.primaryContainer,
                      onSelected: (_) => setState(() => _branchOrderFilter = 'APP'),
                    ),
                    const SizedBox(width: 8),
                    ChoiceChip(
                      avatar: const Icon(Icons.point_of_sale, size: 16),
                      label: Text('🏢 Walk-in POS (${walkInOrders.length})'),
                      selected: _branchOrderFilter == 'POS',
                      onSelected: (_) => setState(() => _branchOrderFilter = 'POS'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const Divider(height: 1),

        // Order list
        Expanded(
          child: displayOrders.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        _branchOrderFilter == 'APP' ? Icons.phone_android : Icons.receipt_long_outlined,
                        size: 48,
                        color: Colors.grey.shade400,
                      ),
                      const SizedBox(height: 8),
                      Text(
                        _branchOrderSearchCtrl.text.isNotEmpty
                            ? 'No orders found matching "${_branchOrderSearchCtrl.text}"'
                            : (_branchOrderFilter == 'APP'
                                ? 'No incoming customer app orders yet'
                                : 'No orders found'),
                        style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey),
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(12),
                  itemCount: displayOrders.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                  itemBuilder: (context, index) {
                    final order = displayOrders[index];
                    final isApp = !order.isWalkIn;
                    final isReceived = order.status == 'RECEIVED';
                    final isPreparing = order.status == 'PREPARING';
                    final isCancelled = order.status == 'CANCELLED';

                    return Card(
                      elevation: isApp ? 2 : 1,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: BorderSide(
                          color: isCancelled
                              ? Colors.grey.shade300
                              : (isApp ? AppColors.pureVegGreen.withValues(alpha: 0.5) : Colors.grey.shade300),
                          width: isApp && !isCancelled ? 1.5 : 1.0,
                        ),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Row(
                                  children: [
                                    Text(
                                      '#${order.orderNumber}',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w900,
                                        fontSize: 15,
                                        decoration: isCancelled ? TextDecoration.lineThrough : null,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: isApp ? Colors.green.shade50 : Colors.grey.shade100,
                                        borderRadius: BorderRadius.circular(6),
                                        border: Border.all(
                                          color: isApp ? Colors.green.shade400 : Colors.grey.shade400,
                                        ),
                                      ),
                                      child: Row(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Icon(
                                            isApp ? Icons.phone_android : Icons.point_of_sale,
                                            size: 11,
                                            color: isApp ? Colors.green.shade800 : Colors.black54,
                                          ),
                                          const SizedBox(width: 4),
                                          Text(
                                            isApp ? 'CUSTOMER APP' : 'COUNTER POS',
                                            style: TextStyle(
                                              fontSize: 9,
                                              fontWeight: FontWeight.bold,
                                              color: isApp ? Colors.green.shade800 : Colors.black54,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                                _buildStatusChip(order.status),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Row(
                              children: [
                                const Icon(Icons.person, size: 14, color: Colors.grey),
                                const SizedBox(width: 4),
                                Text(
                                  order.customerName.isNotEmpty ? order.customerName : 'Walk-in Guest',
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                                ),
                                if (order.customerPhone.isNotEmpty) ...[
                                  const SizedBox(width: 8),
                                  Text(
                                    '📞 ${order.customerPhone}',
                                    style: const TextStyle(fontSize: 12, color: Colors.black87),
                                  ),
                                ],
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Type: ${order.orderType.replaceAll('_', ' ')} ${order.tableNumber.isNotEmpty ? "• Table " + order.tableNumber : ""}',
                              style: TextStyle(
                                fontSize: 12,
                                color: isCancelled ? Colors.grey : AppColors.primary,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 8),
                            const Divider(height: 1),
                            const SizedBox(height: 6),
                            // Items breakdown
                            ...order.items.map((i) => Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 1.5),
                                  child: Row(
                                    children: [
                                      Text('${i.quantity}x ', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                                      Expanded(
                                        child: Text(
                                          i.name + (i.isAppended ? ' [Appended]' : ''),
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: i.isAppended ? Colors.blue.shade800 : Colors.black87,
                                          ),
                                        ),
                                      ),
                                      Text(Formatters.formatCurrency(i.itemTotal), style: const TextStyle(fontSize: 12)),
                                    ],
                                  ),
                                )),
                            const SizedBox(height: 8),
                            const Divider(height: 1),
                            const SizedBox(height: 6),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Paid via ${order.paymentMethod} • ${order.paymentStatus}',
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    color: isCancelled
                                        ? Colors.grey
                                        : (order.paymentStatus == 'PAID' ? AppColors.pureVegGreen : Colors.orange),
                                  ),
                                ),
                                Text(
                                  'Total: ${Formatters.formatCurrency(order.totalAmount)}',
                                  style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),

                            // Cashier Order Cancellation Action Section
                            if (isReceived) ...[
                              SizedBox(
                                width: double.infinity,
                                child: OutlinedButton.icon(
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: Colors.red.shade700,
                                    side: BorderSide(color: Colors.red.shade300, width: 1.2),
                                    backgroundColor: Colors.red.shade50.withValues(alpha: 0.4),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                    padding: const EdgeInsets.symmetric(vertical: 10),
                                  ),
                                  icon: const Icon(Icons.cancel_outlined, size: 16),
                                  label: const Text(
                                    'Cancel Order (Customer Counter Request)',
                                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                                  ),
                                  onPressed: () async {
                                    final confirmed = await showDialog<bool>(
                                      context: context,
                                      builder: (ctx) => AlertDialog(
                                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                                        title: Row(
                                          children: [
                                            const Icon(Icons.warning_amber_rounded, color: Colors.red),
                                            const SizedBox(width: 8),
                                            Text('Cancel Order #${order.orderNumber}?'),
                                          ],
                                        ),
                                        content: Column(
                                          mainAxisSize: MainAxisSize.min,
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              'Customer: ${order.customerName.isNotEmpty ? order.customerName : "Guest"}'
                                              '${order.customerPhone.isNotEmpty ? " (📞 ${order.customerPhone})" : ""}',
                                              style: const TextStyle(fontWeight: FontWeight.bold),
                                            ),
                                            if (order.tableNumber.isNotEmpty) ...[
                                              const SizedBox(height: 4),
                                              Text('Table: ${order.tableNumber}', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold)),
                                            ],
                                            const SizedBox(height: 10),
                                            const Text(
                                              'Customer has visited the cashier counter to request manual cancellation. '
                                              'Because the kitchen has NOT started preparation yet, this order can be safely cancelled. '
                                              'The associated table will be unlocked and freed immediately.',
                                              style: TextStyle(fontSize: 13, color: Colors.black87),
                                            ),
                                          ],
                                        ),
                                        actions: [
                                          TextButton(
                                            onPressed: () => Navigator.pop(ctx, false),
                                            child: const Text('Back'),
                                          ),
                                          ElevatedButton(
                                            style: ElevatedButton.styleFrom(
                                              backgroundColor: Colors.red.shade700,
                                              foregroundColor: Colors.white,
                                            ),
                                            onPressed: () => Navigator.pop(ctx, true),
                                            child: const Text('Confirm Cancellation'),
                                          ),
                                        ],
                                      ),
                                    );

                                    if (confirmed == true && context.mounted) {
                                      final success = await orderProv.updateOrderStatus(
                                        order.id,
                                        'CANCELLED',
                                        note: 'Customer manual cancellation request at cashier counter',
                                      );
                                      if (context.mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          SnackBar(
                                            content: Text(
                                              success
                                                  ? 'Order #${order.orderNumber} successfully cancelled. Table released.'
                                                  : (orderProv.errorMessage ?? 'Failed to cancel order.'),
                                            ),
                                            backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                                          ),
                                        );
                                      }
                                    }
                                  },
                                ),
                              ),
                            ] else if (isPreparing) ...[
                              Container(
                                width: double.infinity,
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                decoration: BoxDecoration(
                                  color: Colors.amber.shade50,
                                  borderRadius: BorderRadius.circular(8),
                                  border: Border.all(color: Colors.amber.shade300),
                                ),
                                child: const Row(
                                  children: [
                                    Icon(Icons.lock_clock, size: 14, color: Colors.amber),
                                    SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        '🔒 Kitchen is preparing dishes — order cannot be cancelled.',
                                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.black87),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ] else if (isCancelled) ...[
                              Container(
                                width: double.infinity,
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                decoration: BoxDecoration(
                                  color: Colors.red.shade50,
                                  borderRadius: BorderRadius.circular(8),
                                  border: Border.all(color: Colors.red.shade200),
                                ),
                                child: const Row(
                                  children: [
                                    Icon(Icons.cancel, size: 14, color: Colors.red),
                                    SizedBox(width: 6),
                                    Text(
                                      'Order Cancelled at Counter • Table Released',
                                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.red),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildDailyBalancingSection() {
    final adminProv = Provider.of<AdminProvider>(context);
    final summary = adminProv.cashierDailySummary;

    if (summary == null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const CircularProgressIndicator(),
            const SizedBox(height: 12),
            const Text('Loading daily counter figures...', style: TextStyle(color: Colors.grey)),
            const SizedBox(height: 12),
            ElevatedButton.icon(
              icon: const Icon(Icons.refresh, size: 16),
              label: const Text('Fetch Figures'),
              onPressed: () {
                final branchProv = Provider.of<BranchProvider>(context, listen: false);
                if (branchProv.selectedBranch != null) {
                  adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
                }
              },
            ),
          ],
        ),
      );
    }

    final totalOrders = summary['totalOrders'] ?? 0;
    final totalRevenue = summary['totalRevenue'] ?? 0;
    final breakdown = summary['breakdown'] ?? {};

    final cashAmount = (breakdown['cash'] as num?)?.toDouble() ?? 0.0;
    final upiAmount = (breakdown['upi'] as num?)?.toDouble() ?? 0.0;
    final cardAmount = (breakdown['card'] as num?)?.toDouble() ?? 0.0;
    final razorpayAmount = (breakdown['razorpay'] as num?)?.toDouble() ?? 0.0;
    final upiDirectAmount = (breakdown['upiDirect'] as num?)?.toDouble() ?? 0.0;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Daily Counter Balancing', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  Text('Date: ${summary['date']} • Live Register', style: const TextStyle(color: Colors.grey)),
                ],
              ),
              IconButton(
                icon: const Icon(Icons.refresh, color: AppColors.primary),
                tooltip: 'Refresh Counter Stats',
                onPressed: () {
                  final branchProv = Provider.of<BranchProvider>(context, listen: false);
                  if (branchProv.selectedBranch != null) {
                    adminProv.loadCashierDailySummary(branchProv.selectedBranch!.id);
                  }
                },
              ),
            ],
          ),
          const SizedBox(height: 16),
          Card(
            color: AppColors.primaryContainer.withValues(alpha: 0.3),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Total Revenue Collected', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                      Text(Formatters.formatCurrency(totalRevenue), style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.primaryDark)),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      const Text('Total Orders', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                      Text('$totalOrders', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          const Text('Payment Method Breakdown', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
          const SizedBox(height: 8),
          ListTile(
            leading: const CircleAvatar(backgroundColor: Colors.green, child: Icon(Icons.payments_outlined, color: Colors.white, size: 18)),
            title: const Text('Cash in Register', style: TextStyle(fontWeight: FontWeight.w600)),
            subtitle: const Text('Physical Drawer Cash', style: TextStyle(fontSize: 11, color: Colors.grey)),
            trailing: Text(Formatters.formatCurrency(cashAmount), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          ),
          ListTile(
            leading: const CircleAvatar(backgroundColor: Colors.blue, child: Icon(Icons.qr_code, color: Colors.white, size: 18)),
            title: const Text('UPI Digital Payments', style: TextStyle(fontWeight: FontWeight.w600)),
            subtitle: Text(
              (razorpayAmount > 0 && upiDirectAmount > 0)
                  ? 'Counter QR: ${Formatters.formatCurrency(upiDirectAmount)} • Online / App: ${Formatters.formatCurrency(razorpayAmount)}'
                  : (razorpayAmount > 0 ? 'Dynamic QR & Razorpay Gateway' : 'Counter Dynamic QR'),
              style: const TextStyle(fontSize: 11, color: Colors.grey),
            ),
            trailing: Text(Formatters.formatCurrency(upiAmount), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Colors.blue)),
          ),
          ListTile(
            leading: const CircleAvatar(backgroundColor: Colors.purple, child: Icon(Icons.credit_card, color: Colors.white, size: 18)),
            title: const Text('Card POS Terminal', style: TextStyle(fontWeight: FontWeight.w600)),
            subtitle: const Text('Swipe / Chip EDC Terminal', style: TextStyle(fontSize: 11, color: Colors.grey)),
            trailing: Text(Formatters.formatCurrency(cardAmount), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusChip(String status) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(color: Colors.grey.shade100, borderRadius: BorderRadius.circular(4)),
      child: Text(status, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
    );
  }
}

class _UpiAppBadge extends StatelessWidget {
  final String name;
  final Color color;

  const _UpiAppBadge({required this.name, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.08),
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Text(
        name,
        style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: color),
      ),
    );
  }
}
