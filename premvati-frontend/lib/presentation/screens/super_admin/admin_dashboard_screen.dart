import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/formatters.dart';
import '../../state/branch_provider.dart';
import '../../state/admin_provider.dart';
import '../../state/order_provider.dart';
import '../../state/auth_provider.dart';
import '../../../domain/entities/order_entity.dart';
import '../../../domain/entities/branch_entity.dart';
import '../../../domain/entities/user_entity.dart';

class AdminDashboardScreen extends StatefulWidget {
  final Function(String key)? onNavigate;

  const AdminDashboardScreen({super.key, this.onNavigate});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  int _selectedNavIndex = 0; // 0: Live Orders, 1: Financials, 2: Branches, 3: Staff, 4: Moderation

  // Filter states for Live Orders
  String _orderStatusFilter = 'ALL';
  String? _selectedOrderBranchId;
  final TextEditingController _orderSearchCtrl = TextEditingController();

  // Filter states for User Moderation
  String _userRoleFilter = 'ALL'; // 'ALL', 'CHEF', 'CASHIER', 'CUSTOMER', 'SUPER_ADMIN'
  final TextEditingController _userSearchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadAdminData();
    });
  }

  @override
  void dispose() {
    _orderSearchCtrl.dispose();
    _userSearchCtrl.dispose();
    super.dispose();
  }

  void _loadAdminData() {
    final adminProv = Provider.of<AdminProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);

    adminProv.loadSuperAdminFinancials();
    adminProv.loadUsers();
    branchProv.refreshBranches();
    orderProv.loadAllOrders();
  }

  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final isWide = screenWidth >= 768;
    final authProv = Provider.of<AuthProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final user = authProv.currentUser;

    final displayCity = user?.branchCity ?? branchProv.selectedBranch?.city ?? "Ahmedabad";
    final displayBranchName = user?.branchName ?? branchProv.selectedBranch?.name ?? "Central";

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.admin_panel_settings, color: Colors.purple),
            const SizedBox(width: 8),
            Flexible(
              child: Text(
                screenWidth < 700 ? 'Super Admin' : 'Super Admin • 📍 $displayCity • $displayBranchName',
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Refresh All Data',
            onPressed: _loadAdminData,
          ),
        ],
      ),
      body: Row(
        children: [
          // Navigation Sidebar (for Desktop/Tablet)
          if (isWide)
            NavigationRail(
              selectedIndex: _selectedNavIndex,
              onDestinationSelected: (val) {
                setState(() => _selectedNavIndex = val);
                if (val == 0) {
                  Provider.of<OrderProvider>(context, listen: false).loadAllOrders(
                    branchId: _selectedOrderBranchId,
                    status: _orderStatusFilter == 'ALL' ? null : _orderStatusFilter,
                    search: _orderSearchCtrl.text.trim(),
                  );
                } else if (val == 1) {
                  Provider.of<AdminProvider>(context, listen: false).loadSuperAdminFinancials();
                } else if (val == 2) {
                  Provider.of<BranchProvider>(context, listen: false).refreshBranches();
                } else if (val == 3) {
                  Provider.of<AdminProvider>(context, listen: false).loadUsers();
                  Provider.of<BranchProvider>(context, listen: false).refreshBranches();
                } else if (val == 4) {
                  Provider.of<AdminProvider>(context, listen: false).loadUsers();
                }
              },
              labelType: NavigationRailLabelType.all,
              destinations: const [
                NavigationRailDestination(
                  icon: Icon(Icons.receipt_long_outlined),
                  selectedIcon: Icon(Icons.receipt_long),
                  label: Text('Live Orders'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.analytics_outlined),
                  selectedIcon: Icon(Icons.analytics),
                  label: Text('Financials'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.store_mall_directory_outlined),
                  selectedIcon: Icon(Icons.store_mall_directory),
                  label: Text('Branches'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.badge_outlined),
                  selectedIcon: Icon(Icons.badge),
                  label: Text('Staff Accounts'),
                ),
                NavigationRailDestination(
                  icon: Icon(Icons.manage_accounts_outlined),
                  selectedIcon: Icon(Icons.manage_accounts),
                  label: Text('User Moderation'),
                ),
              ],
            ),
          Expanded(
            child: _buildCurrentSection(),
          ),
        ],
      ),
      bottomNavigationBar: !isWide
          ? BottomNavigationBar(
              currentIndex: _selectedNavIndex,
              onTap: (val) {
                setState(() => _selectedNavIndex = val);
                if (val == 1) {
                  Provider.of<AdminProvider>(context, listen: false).loadSuperAdminFinancials();
                } else if (val == 2) {
                  Provider.of<BranchProvider>(context, listen: false).refreshBranches();
                } else if (val == 3) {
                  Provider.of<AdminProvider>(context, listen: false).loadUsers();
                  Provider.of<BranchProvider>(context, listen: false).refreshBranches();
                } else if (val == 4) {
                  Provider.of<AdminProvider>(context, listen: false).loadUsers();
                }
              },
              type: BottomNavigationBarType.fixed,
              selectedItemColor: Colors.purple,
              unselectedItemColor: Colors.grey,
              items: const [
                BottomNavigationBarItem(icon: Icon(Icons.receipt_long), label: 'Orders'),
                BottomNavigationBarItem(icon: Icon(Icons.analytics), label: 'Financials'),
                BottomNavigationBarItem(icon: Icon(Icons.store), label: 'Branches'),
                BottomNavigationBarItem(icon: Icon(Icons.badge), label: 'Staff'),
                BottomNavigationBarItem(icon: Icon(Icons.manage_accounts), label: 'Users'),
              ],
            )
          : null,
    );
  }

  Widget _buildCurrentSection() {
    switch (_selectedNavIndex) {
      case 0:
        return _buildLiveOrdersSection();
      case 1:
        return _buildFinancialsSection();
      case 2:
        return _buildBranchesSection();
      case 3:
        return _buildStaffSection();
      case 4:
      default:
        return _buildUserModerationSection();
    }
  }

  // =========================================================================
  // 1. ALL ORDERS & BRANCH ACTIVITIES (Super Admin Live Global Monitor)
  // =========================================================================
  Widget _buildLiveOrdersSection() {
    final orderProv = Provider.of<OrderProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final orders = orderProv.allOrders;

    return Column(
      children: [
        // Top filter bar
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 4, offset: const Offset(0, 2)),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('System-Wide Orders & Live Activities', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      Text('Real-time order statuses, customer details & item breakdowns across all branches', style: TextStyle(color: Colors.grey, fontSize: 12)),
                    ],
                  ),
                  const Spacer(),
                  // Branch dropdown
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    decoration: BoxDecoration(
                      border: Border.all(color: Colors.grey.shade300),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: DropdownButtonHideUnderline(
                      child: DropdownButton<String?>(
                        value: _selectedOrderBranchId,
                        hint: const Text('All Branches', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                        items: [
                          const DropdownMenuItem<String?>(
                            value: null,
                            child: Text('All Branches (Global)'),
                          ),
                          ...branchProv.branches.map(
                            (b) => DropdownMenuItem<String?>(
                              value: b.id,
                              child: Text('${b.name} (${b.city})'),
                            ),
                          ),
                        ],
                        onChanged: (val) {
                          setState(() => _selectedOrderBranchId = val);
                          orderProv.loadAllOrders(
                            branchId: val,
                            status: _orderStatusFilter == 'ALL' ? null : _orderStatusFilter,
                            search: _orderSearchCtrl.text.trim(),
                          );
                        },
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  // Search field
                  SizedBox(
                    width: 200,
                    height: 38,
                    child: TextField(
                      controller: _orderSearchCtrl,
                      decoration: InputDecoration(
                        hintText: 'Search order/phone...',
                        prefixIcon: const Icon(Icons.search, size: 16),
                        isDense: true,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      onSubmitted: (val) {
                        orderProv.loadAllOrders(
                          branchId: _selectedOrderBranchId,
                          status: _orderStatusFilter == 'ALL' ? null : _orderStatusFilter,
                          search: val.trim(),
                        );
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Status Filter Chips
              Wrap(
                spacing: 8,
                children: [
                  _buildStatusFilterChip('ALL', 'All Orders (${orders.length})'),
                  _buildStatusFilterChip(AppConstants.orderReceived, 'Received'),
                  _buildStatusFilterChip(AppConstants.orderPreparing, 'Preparing (KDS)'),
                  _buildStatusFilterChip(AppConstants.orderReady, 'Ready for Pickup'),
                  _buildStatusFilterChip(AppConstants.orderCompleted, 'Completed'),
                  _buildStatusFilterChip(AppConstants.orderCancelled, 'Cancelled'),
                ],
              ),
            ],
          ),
        ),

        // Orders List
        Expanded(
          child: orders.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.receipt_long, size: 48, color: Colors.grey.shade400),
                      const SizedBox(height: 12),
                      const Text('No orders found matching the filter criteria.', style: TextStyle(color: Colors.grey, fontSize: 14)),
                      const SizedBox(height: 8),
                      ElevatedButton.icon(
                        icon: const Icon(Icons.refresh, size: 16),
                        label: const Text('Reload All Orders'),
                        onPressed: () {
                          setState(() {
                            _orderStatusFilter = 'ALL';
                            _selectedOrderBranchId = null;
                            _orderSearchCtrl.clear();
                          });
                          orderProv.loadAllOrders();
                        },
                      ),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(20),
                  itemCount: orders.length,
                  itemBuilder: (context, index) {
                    final order = orders[index];
                    return _buildOrderCard(order);
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildStatusFilterChip(String statusKey, String label) {
    final isSelected = _orderStatusFilter == statusKey;
    return ChoiceChip(
      label: Text(label, style: TextStyle(fontSize: 11, fontWeight: isSelected ? FontWeight.bold : FontWeight.normal)),
      selected: isSelected,
      selectedColor: Colors.purple.shade100,
      onSelected: (val) {
        if (val) {
          setState(() => _orderStatusFilter = statusKey);
          Provider.of<OrderProvider>(context, listen: false).loadAllOrders(
            branchId: _selectedOrderBranchId,
            status: statusKey == 'ALL' ? null : statusKey,
            search: _orderSearchCtrl.text.trim(),
          );
        }
      },
    );
  }

  Widget _buildOrderCard(OrderEntity order) {
    Color statusColor;
    switch (order.status) {
      case AppConstants.orderReceived:
        statusColor = Colors.blue;
        break;
      case AppConstants.orderPreparing:
        statusColor = Colors.orange;
        break;
      case AppConstants.orderReady:
        statusColor = Colors.purple;
        break;
      case AppConstants.orderCompleted:
        statusColor = AppColors.pureVegGreen;
        break;
      default:
        statusColor = Colors.red;
    }

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: statusColor.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: statusColor),
                      ),
                      child: Text(
                        order.status,
                        style: TextStyle(color: statusColor, fontWeight: FontWeight.bold, fontSize: 11),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      '#${order.orderNumber}',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                    const SizedBox(width: 10),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(color: Colors.grey.shade100, borderRadius: BorderRadius.circular(4)),
                      child: Text(
                        order.orderType,
                        style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.black87),
                      ),
                    ),
                  ],
                ),
                Text(
                  Formatters.formatCurrency(order.totalAmount),
                  style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: AppColors.primary),
                ),
              ],
            ),
            const Divider(height: 18),
            Row(
              children: [
                Expanded(
                  flex: 3,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.person, size: 14, color: Colors.grey),
                          const SizedBox(width: 4),
                          Text(
                            order.customerName.isNotEmpty ? order.customerName : 'Guest Customer',
                            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                          ),
                          if (order.customerPhone.isNotEmpty) ...[
                            const SizedBox(width: 6),
                            Text('(${order.customerPhone})', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                          ],
                        ],
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          const Icon(Icons.storefront, size: 14, color: Colors.grey),
                          const SizedBox(width: 4),
                          Text(
                            'Branch: ${order.branchName?.isNotEmpty == true ? order.branchName! : order.branchId}',
                            style: const TextStyle(fontSize: 12, color: Colors.grey),
                          ),
                          if (order.tableNumber.isNotEmpty) ...[
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(color: Colors.amber.shade50, borderRadius: BorderRadius.circular(4), border: Border.all(color: Colors.amber)),
                              child: Text('Table: ${order.tableNumber}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.brown)),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
                Expanded(
                  flex: 2,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text('Payment: ${order.paymentMethod} • ${order.paymentStatus}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black87)),
                      const SizedBox(height: 2),
                      Text(Formatters.formatShortDate(order.createdAt), style: const TextStyle(fontSize: 11, color: Colors.grey)),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            // Items breakdown with Add-ons
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(color: const Color(0xFFF9FAFB), borderRadius: BorderRadius.circular(8)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Ordered Dishes & Add-ons:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.black54)),
                  const SizedBox(height: 6),
                  ...order.items.map((item) {
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: Row(
                        children: [
                          Text('${item.quantity}x ', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: AppColors.primary)),
                          Text(item.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          if (item.selectedAddOns.isNotEmpty) ...[
                            const SizedBox(width: 6),
                            Text(
                              '+[${item.selectedAddOns.map((a) => "${a.name} (₹${a.price})").join(", ")}]',
                              style: const TextStyle(fontSize: 11, color: Colors.deepOrange, fontStyle: FontStyle.italic),
                            ),
                          ],
                          const Spacer(),
                          Text(Formatters.formatCurrency(item.itemTotal), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                        ],
                      ),
                    );
                  }),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // 2. FLOOR & INFRASTRUCTURE MANAGEMENT (Super Admin & Cashier Setting)
  // =========================================================================
  void _showFloorSettingsDialog(BuildContext context, BranchEntity branch) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    bool hasFloors = branch.hasFloors;

    // Initialize editable floor list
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

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) {
          final totalCalcTables = floorList.fold<int>(0, (sum, f) => sum + ((f['tableCount'] as int?) ?? 10));

          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.layers, color: Colors.indigo),
                const SizedBox(width: 8),
                Expanded(
                  child: Text('Floor & Table Management • ${branch.name}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis),
                ),
              ],
            ),
            content: SizedBox(
              width: 520,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text('Enable Floors & Dine-In Tables', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      subtitle: Text(
                        hasFloors
                            ? 'Big Infrastructure: Multi-floor dine-in tables enabled'
                            : 'Small Infrastructure: Quick counter/takeaway only (Floors disabled)',
                        style: const TextStyle(fontSize: 12),
                      ),
                      value: hasFloors,
                      activeColor: AppColors.primary,
                      onChanged: (val) => setDialogState(() => hasFloors = val),
                    ),
                    if (hasFloors) ...[
                      const Divider(height: 20),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Configured Floors (${floorList.length}) • Total: $totalCalcTables Tables',
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.indigo)),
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
                                        const Text('Seats/Table: ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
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
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                onPressed: () async {
                  final success = await branchProv.updateFloorSettings(
                    branchId: branch.id,
                    hasFloors: hasFloors,
                    floorCount: hasFloors ? floorList.length : 0,
                    floors: hasFloors ? floorList : [],
                    totalTables: hasFloors ? totalCalcTables : 0,
                  );
                  if (context.mounted) {
                    Navigator.pop(ctx);
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(success ? 'Floor infrastructure & tables updated for ${branch.name}!' : (branchProv.errorMessage ?? 'Update failed.')),
                        backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                      ),
                    );
                  }
                },
                child: const Text('Save Floor Settings'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showEditBranchDialog(BuildContext context, BranchEntity b) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final nameCtrl = TextEditingController(text: b.name);
    final cityCtrl = TextEditingController(text: b.city);
    final stateCtrl = TextEditingController(text: b.state);
    final addressCtrl = TextEditingController(text: b.address);
    final contactCtrl = TextEditingController(text: b.contactNumber);
    bool isActive = b.isActive;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: Row(
            children: [
              const Icon(Icons.edit_note, color: Colors.indigo),
              const SizedBox(width: 8),
              Expanded(child: Text('Edit Branch • ${b.name}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold))),
            ],
          ),
          content: SizedBox(
            width: 440,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Branch Name *', border: OutlineInputBorder(), isDense: true)),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(child: TextField(controller: cityCtrl, decoration: const InputDecoration(labelText: 'City *', border: OutlineInputBorder(), isDense: true))),
                      const SizedBox(width: 10),
                      Expanded(child: TextField(controller: stateCtrl, decoration: const InputDecoration(labelText: 'State *', border: OutlineInputBorder(), isDense: true))),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextField(controller: addressCtrl, decoration: const InputDecoration(labelText: 'Full Address *', border: OutlineInputBorder(), isDense: true)),
                  const SizedBox(height: 12),
                  TextField(controller: contactCtrl, decoration: const InputDecoration(labelText: 'Contact Phone *', border: OutlineInputBorder(), isDense: true)),
                  const SizedBox(height: 12),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Branch Active Status', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    subtitle: Text(isActive ? 'Branch is OPEN for operations' : 'Branch is DEACTIVATED (Hidden from orders)', style: const TextStyle(fontSize: 11)),
                    value: isActive,
                    activeColor: AppColors.pureVegGreen,
                    onChanged: (val) => setDialogState(() => isActive = val),
                  ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
              onPressed: () async {
                final ok = await branchProv.updateBranch(b.id, {
                  'name': nameCtrl.text.trim(),
                  'city': cityCtrl.text.trim(),
                  'state': stateCtrl.text.trim(),
                  'address': addressCtrl.text.trim(),
                  'contactNumber': contactCtrl.text.trim(),
                  'isActive': isActive,
                });
                if (context.mounted) {
                  Navigator.pop(ctx);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(ok ? 'Branch details updated successfully!' : 'Failed to update branch.'),
                      backgroundColor: ok ? AppColors.pureVegGreen : Colors.red,
                    ),
                  );
                }
              },
              child: const Text('Save Changes'),
            ),
          ],
        ),
      ),
    );
  }




  // =========================================================================
  // 3. FINANCIALS SECTION
  // =========================================================================
  Widget _buildFinancialsSection() {
    final adminProv = Provider.of<AdminProvider>(context);
    final finData = adminProv.financials;

    final summary = finData != null ? finData['summary'] : null;
    final branchList = finData != null && finData['branches'] is List ? finData['branches'] as List : [];

    // Move the metric calculations here, outside the widget tree
    final num totalRev = summary != null
        ? (summary['totalRevenue'] ?? summary['grossRevenue'] ?? 0)
        : 0;
    final num totalOrders = summary != null ? (summary['totalOrders'] ?? 0) : 0;
    final num avgOrderVal = summary != null
        ? (summary['avgOrderValue'] ?? (totalOrders > 0 ? (totalRev / totalOrders) : 0))
        : (totalOrders > 0 ? (totalRev / totalOrders) : 0);
    final num taxCollected = summary != null ? (summary['taxCollected'] ?? 0) : 0;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Multi-Branch Financial Overview', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  Text('Consolidated revenue across all operational branches', style: TextStyle(color: Colors.grey, fontSize: 13)),
                ],
              ),
              ElevatedButton.icon(
                icon: const Icon(Icons.refresh, size: 16),
                label: const Text('Refresh Financials'),
                onPressed: () => adminProv.loadSuperAdminFinancials(),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Aggregate Metrics Cards (Now starts directly with the LayoutBuilder widget)
          LayoutBuilder(
            builder: (context, constraints) {
              final isNarrow = constraints.maxWidth < 750;
              final revCard = _buildMetricCard(
                'Total System Revenue',
                Formatters.formatCurrency(totalRev.toDouble()),
                Icons.payments,
                AppColors.pureVegGreen,
              );
              final ordersCard = _buildMetricCard(
                'Total Orders Processed',
                totalOrders.toString(),
                Icons.shopping_bag,
                AppColors.primary,
              );
              final aovCard = _buildMetricCard(
                'Average Order Value',
                Formatters.formatCurrency(avgOrderVal.toDouble()),
                Icons.trending_up,
                Colors.amber.shade800,
              );
              final gstCard = _buildMetricCard(
                'GST Tax Collected (5%)',
                Formatters.formatCurrency(taxCollected.toDouble()),
                Icons.account_balance,
                Colors.indigo,
              );

              if (isNarrow) {
                return Column(
                  children: [
                    Row(
                      children: [
                        Expanded(child: revCard),
                        const SizedBox(width: 12),
                        Expanded(child: ordersCard),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(child: aovCard),
                        const SizedBox(width: 12),
                        Expanded(child: gstCard),
                      ],
                    ),
                  ],
                );
              }

              return Row(
                children: [
                  Expanded(child: revCard),
                  const SizedBox(width: 14),
                  Expanded(child: ordersCard),
                  const SizedBox(width: 14),
                  Expanded(child: aovCard),
                  const SizedBox(width: 14),
                  Expanded(child: gstCard),
                ],
              );
            },
          ),

          const SizedBox(height: 28),
          const Text('Branch Financial Comparison Breakdown', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 10),

          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            child: branchList.isEmpty
                ? const Padding(
                    padding: EdgeInsets.all(32),
                    child: Center(child: Text('No historical order data available for this filter.')),
                  )
                : ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: branchList.length,
                    separatorBuilder: (_, __) => const Divider(height: 1),
                    itemBuilder: (context, index) {
                      final b = branchList[index];
                      return ListTile(
                        leading: CircleAvatar(
                          backgroundColor: Colors.purple.shade50,
                          child: const Icon(Icons.store, color: Colors.purple),
                        ),
                        title: Text(b['branchName'] ?? 'Branch', style: const TextStyle(fontWeight: FontWeight.bold)),
                        subtitle: Text('${b['branchCity'] ?? ""} • Code: ${b['branchCode'] ?? ""} • ${b['totalOrders']} Orders'),
                        trailing: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text(
                              Formatters.formatCurrency(b['totalRevenue'] ?? 0),
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppColors.pureVegGreen),
                            ),
                            Text(
                              'Avg: ${Formatters.formatCurrency(b['avgOrderValue'] ?? 0)}/order',
                              style: const TextStyle(fontSize: 11, color: Colors.grey),
                            ),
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

  Widget _buildMetricCard(String label, String value, IconData icon, Color color) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey, fontWeight: FontWeight.w600)),
                Icon(icon, color: color, size: 20),
              ],
            ),
            const SizedBox(height: 10),
            Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: color)),
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // 4. BRANCHES & CITIES DIRECTORY (Full Functional Branch CRUD)
  // =========================================================================
  Widget _buildBranchesSection() {
    final branchProv = Provider.of<BranchProvider>(context);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Branches & Operating Cities Management', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  Text('Manage multi-branch locations, daily Farali switch & tables', style: TextStyle(color: Colors.grey, fontSize: 13)),
                ],
              ),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                icon: const Icon(Icons.add_business, size: 18),
                label: const Text('Add New Branch'),
                onPressed: () => _showAddBranchDialog(context),
              ),
            ],
          ),
          const SizedBox(height: 20),

          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: branchProv.branches.length,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final b = branchProv.branches[index];
              return Card(
                elevation: 2,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      CircleAvatar(
                        backgroundColor: AppColors.primaryContainer,
                        foregroundColor: AppColors.primaryDark,
                        child: Text(b.code.split('-').last, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(b.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(color: Colors.grey.shade200, borderRadius: BorderRadius.circular(4)),
                                  child: Text(b.city, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text('${b.address} • Contact: ${b.contactNumber}', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                            const SizedBox(height: 6),
                            Row(
                              children: [
                                Text(
                                  'Farali Fasting Mode: ${b.isFastingFaraliActive ? "ACTIVE (Farali Only)" : "INACTIVE (Regular Menu)"}',
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.bold,
                                    color: b.isFastingFaraliActive ? AppColors.faraliSaffron : AppColors.pureVegGreen,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Switch(
                                  value: b.isFastingFaraliActive,
                                  activeColor: AppColors.faraliSaffron,
                                  onChanged: (val) async {
                                    branchProv.selectBranch(b);
                                    await branchProv.toggleFarali(val);
                                  },
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 10,
                              runSpacing: 6,
                              crossAxisAlignment: WrapCrossAlignment.center,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: b.hasFloors ? Colors.blue.shade50 : Colors.teal.shade50,
                                    borderRadius: BorderRadius.circular(6),
                                    border: Border.all(color: b.hasFloors ? Colors.blue.shade200 : Colors.teal.shade200),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(b.hasFloors ? Icons.layers : Icons.storefront, size: 14, color: b.hasFloors ? Colors.blue.shade800 : Colors.teal.shade800),
                                      const SizedBox(width: 4),
                                      Text(
                                        b.hasFloors ? '${b.floorCount} Floor(s) • ${b.totalTables} Tables' : 'Small Infra (No Floors / Quick Counter)',
                                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: b.hasFloors ? Colors.blue.shade900 : Colors.teal.shade900),
                                      ),
                                    ],
                                  ),
                                ),
                                OutlinedButton.icon(
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: Colors.indigo,
                                    side: const BorderSide(color: Colors.indigo),
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                    visualDensity: VisualDensity.compact,
                                  ),
                                  icon: const Icon(Icons.tune, size: 14),
                                  label: const Text('Manage Floors & Infra', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                                  onPressed: () => _showFloorSettingsDialog(context, b),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade50,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: Colors.grey.shade200),
                        ),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  b.isActive ? 'ACTIVE' : 'DEACTIVATED',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    color: b.isActive ? AppColors.pureVegGreen : Colors.red,
                                  ),
                                ),
                                const SizedBox(width: 4),
                                Switch(
                                  value: b.isActive,
                                  activeColor: AppColors.pureVegGreen,
                                  onChanged: (val) async {
                                    final ok = await branchProv.updateBranch(b.id, {'isActive': val});
                                    if (context.mounted) {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          content: Text(ok
                                              ? (val ? '✅ Branch "${b.name}" activated!' : '⚠️ Branch "${b.name}" deactivated.')
                                              : 'Failed to update branch status.'),
                                          backgroundColor: ok ? AppColors.pureVegGreen : Colors.red,
                                        ),
                                      );
                                    }
                                  },
                                ),
                              ],
                            ),
                            OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(
                                foregroundColor: Colors.indigo,
                                side: const BorderSide(color: Colors.indigo),
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                visualDensity: VisualDensity.compact,
                              ),
                              icon: const Icon(Icons.edit, size: 14),
                              label: const Text('Edit Branch', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                              onPressed: () => _showEditBranchDialog(context, b),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  void _showAddBranchDialog(BuildContext context) {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final nameCtrl = TextEditingController();
    final codeCtrl = TextEditingController();
    final cityCtrl = TextEditingController(text: 'Ahmedabad');
    final stateCtrl = TextEditingController(text: 'Gujarat');
    final addressCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    bool hasFloors = true;
    int floorCount = 1;
    final tablesCtrl = TextEditingController(text: '20');

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: const Text('Add New Premvati Branch'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Branch Name *', isDense: true, border: OutlineInputBorder())),
                const SizedBox(height: 10),
                TextField(controller: codeCtrl, decoration: const InputDecoration(labelText: 'Branch Code (e.g. PRM-VAD-01) *', isDense: true, border: OutlineInputBorder())),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(child: TextField(controller: cityCtrl, decoration: const InputDecoration(labelText: 'City *', isDense: true, border: OutlineInputBorder()))),
                    const SizedBox(width: 8),
                    Expanded(child: TextField(controller: stateCtrl, decoration: const InputDecoration(labelText: 'State *', isDense: true, border: OutlineInputBorder()))),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(controller: addressCtrl, decoration: const InputDecoration(labelText: 'Full Address *', isDense: true, border: OutlineInputBorder())),
                const SizedBox(height: 10),
                TextField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Contact Phone Number *', isDense: true, border: OutlineInputBorder())),
                const SizedBox(height: 12),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Enable Floors (Big Infrastructure)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  subtitle: Text(
                    hasFloors ? 'Multi-floor dine-in tables active' : 'Small Infrastructure: Quick counter/takeaway only',
                    style: const TextStyle(fontSize: 11),
                  ),
                  value: hasFloors,
                  activeColor: AppColors.primary,
                  onChanged: (val) => setDialogState(() => hasFloors = val),
                ),
                if (hasFloors) ...[
                  Row(
                    children: [
                      const Text('Floors:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                      const Spacer(),
                      IconButton(
                        icon: const Icon(Icons.remove_circle_outline),
                        onPressed: floorCount > 1 ? () => setDialogState(() => floorCount--) : null,
                      ),
                      Text('$floorCount', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      IconButton(
                        icon: const Icon(Icons.add_circle_outline),
                        onPressed: floorCount < 10 ? () => setDialogState(() => floorCount++) : null,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: tablesCtrl,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(labelText: 'Total Tables Across Floors', border: OutlineInputBorder(), isDense: true),
                  ),
                ],
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.pureVegGreen, foregroundColor: Colors.white),
              onPressed: () async {
                final name = nameCtrl.text.trim();
                final code = codeCtrl.text.trim();
                final city = cityCtrl.text.trim();
                final state = stateCtrl.text.trim();
                final address = addressCtrl.text.trim();
                final phone = phoneCtrl.text.trim();

                if (name.isEmpty || code.isEmpty || city.isEmpty || address.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Please fill all mandatory branch fields.')),
                  );
                  return;
                }

                final totalTables = int.tryParse(tablesCtrl.text.trim()) ?? (hasFloors ? 20 : 0);

                final success = await branchProv.createBranch({
                  'name': name,
                  'code': code,
                  'city': city,
                  'state': state,
                  'address': address,
                  'contactNumber': phone.isNotEmpty ? phone : '+91 79 2685 0000',
                  'coordinates': [72.5074, 23.0338],
                  'isActive': true,
                  'hasFloors': hasFloors,
                  'floorCount': hasFloors ? floorCount : 0,
                  'totalTables': hasFloors ? totalTables : 0,
                });

              if (context.mounted) {
                Navigator.pop(ctx);
                if (success) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Branch "$name" created successfully!'), backgroundColor: AppColors.pureVegGreen),
                  );
                } else {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(branchProv.errorMessage ?? 'Failed to create branch.'), backgroundColor: Colors.red),
                  );
                }
              }
            },
            child: const Text('Save Branch'),
          ),
        ],
      ),
    ),
  );
}

  // =========================================================================
  // 5. STAFF ACCOUNTS (Create Cashier & Chef Credentials)
  // =========================================================================
  Widget _buildStaffSection() {
    final adminProv = Provider.of<AdminProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);

    final staffUsers = adminProv.users.where((u) => u.isCashier || u.isChef).toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Staff Management & Credentials', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  Text('Provision Cashier and Chef accounts tied to specific branches', style: TextStyle(color: Colors.grey, fontSize: 13)),
                ],
              ),
              Wrap(
                spacing: 8,
                children: [
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.primary,
                      side: const BorderSide(color: AppColors.primary),
                    ),
                    icon: const Icon(Icons.refresh, size: 16),
                    label: const Text('Refresh'),
                    onPressed: () {
                      adminProv.loadUsers();
                      branchProv.refreshBranches();
                    },
                  ),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                    icon: const Icon(Icons.person_add, size: 18),
                    label: const Text('Create Staff Account'),
                    onPressed: () => _showCreateStaffDialog(context, branchProv),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),

          if (adminProv.isLoading)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(40),
                child: CircularProgressIndicator(),
              ),
            )
          else if (staffUsers.isEmpty)
            Card(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Center(
                  child: Column(
                    children: [
                      Icon(Icons.badge_outlined, size: 56, color: Colors.grey.shade400),
                      const SizedBox(height: 12),
                      const Text(
                        'No Staff Accounts Found',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Provision Cashier and Chef accounts tied to specific branches using the button above.',
                        style: TextStyle(color: Colors.grey, fontSize: 13),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        icon: const Icon(Icons.person_add, size: 16),
                        label: const Text('Create Staff Account'),
                        style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                        onPressed: () => _showCreateStaffDialog(context, branchProv),
                      ),
                    ],
                  ),
                ),
              ),
            )
          else
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: staffUsers.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final user = staffUsers[index];
                final branch = branchProv.branches.where((b) => b.id == user.branchId).firstOrNull;
                final bName = user.branchName ?? branch?.name ?? (user.branchId != null ? 'Branch #${user.branchId}' : 'Assigned Branch');
                final bCity = user.branchCity ?? branch?.city ?? '';
                final locationStr = bCity.isNotEmpty ? '$bName ($bCity)' : bName;
                final phoneStr = user.phone.isNotEmpty ? ' • 📞 ${user.phone}' : '';

                return Card(
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  child: ListTile(
                    leading: CircleAvatar(
                      backgroundColor: user.isCashier ? Colors.teal.shade50 : Colors.deepOrange.shade50,
                      child: Icon(
                        user.isCashier ? Icons.point_of_sale : Icons.soup_kitchen,
                        color: user.isCashier ? Colors.teal : Colors.deepOrange,
                      ),
                    ),
                    title: Row(
                      children: [
                        Text(user.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: user.isActive ? Colors.green.shade50 : Colors.red.shade50,
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(color: user.isActive ? Colors.green.shade300 : Colors.red.shade300),
                          ),
                          child: Text(
                            user.isActive ? 'ACTIVE' : 'DEACTIVATED',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              color: user.isActive ? Colors.green.shade800 : Colors.red.shade800,
                            ),
                          ),
                        ),
                      ],
                    ),
                    subtitle: Text('${user.email}$phoneStr\nAssigned to: $locationStr • Role: ${user.role}'),
                    isThreeLine: true,
                  trailing: Wrap(
                    spacing: 8,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      // Change Password Button
                      OutlinedButton.icon(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.purple,
                          side: const BorderSide(color: Colors.purple),
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                          visualDensity: VisualDensity.compact,
                        ),
                        icon: const Icon(Icons.key, size: 14),
                        label: const Text('Change Password', style: TextStyle(fontSize: 12)),
                        onPressed: () => _showChangeStaffPasswordDialog(context, user),
                      ),
                      // Deactivate / Activate Button
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: user.isActive ? Colors.red.shade700 : AppColors.pureVegGreen,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                          visualDensity: VisualDensity.compact,
                        ),
                        icon: Icon(user.isActive ? Icons.block : Icons.check_circle, size: 14),
                        label: Text(user.isActive ? 'Deactivate' : 'Activate', style: const TextStyle(fontSize: 12)),
                        onPressed: () async {
                          final confirm = await showDialog<bool>(
                            context: context,
                            builder: (ctx) => AlertDialog(
                              title: Text(user.isActive ? 'Deactivate Staff Account?' : 'Activate Staff Account?'),
                              content: Text(
                                user.isActive
                                    ? 'Are you sure you want to deactivate ${user.name} (${user.role})? They will be blocked from logging into the portal.'
                                    : 'Activate ${user.name} (${user.role}) and restore their portal access?',
                              ),
                              actions: [
                                TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
                                ElevatedButton(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: user.isActive ? Colors.red : AppColors.pureVegGreen,
                                    foregroundColor: Colors.white,
                                  ),
                                  onPressed: () => Navigator.pop(ctx, true),
                                  child: Text(user.isActive ? 'Deactivate' : 'Activate'),
                                ),
                              ],
                            ),
                          );

                          if (confirm == true && context.mounted) {
                            final success = await adminProv.toggleStaffStatus(
                              user.id,
                              !user.isActive,
                              reason: user.isActive ? 'Deactivated by Super Admin' : 'Reactivated by Super Admin',
                            );
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text(
                                    success
                                        ? '${user.name} has been ${user.isActive ? "deactivated" : "activated"} successfully.'
                                        : 'Failed to update staff status.',
                                  ),
                                  backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                                ),
                              );
                            }
                          }
                        },
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  void _showChangeStaffPasswordDialog(BuildContext context, UserEntity user) {
    final adminProv = Provider.of<AdminProvider>(context, listen: false);
    final passwordCtrl = TextEditingController();
    bool obscure = true;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                const Icon(Icons.lock_reset, color: Colors.purple),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Change Password: ${user.name}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('User: ${user.email} (${user.role})', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                const SizedBox(height: 14),
                TextField(
                  controller: passwordCtrl,
                  obscureText: obscure,
                  decoration: InputDecoration(
                    labelText: 'New Password *',
                    hintText: 'Minimum 6 characters',
                    isDense: true,
                    border: const OutlineInputBorder(),
                    suffixIcon: IconButton(
                      icon: Icon(obscure ? Icons.visibility_off : Icons.visibility, size: 18),
                      onPressed: () => setDialogState(() => obscure = !obscure),
                    ),
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.purple, foregroundColor: Colors.white),
                onPressed: () async {
                  final newPass = passwordCtrl.text.trim();
                  if (newPass.length < 6) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Password must be at least 6 characters long.')),
                    );
                    return;
                  }

                  Navigator.pop(ctx);
                  final success = await adminProv.adminResetStaffPassword(user.id, newPass);
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          success
                              ? 'Password for ${user.name} (${user.role}) changed successfully!'
                              : (adminProv.errorMessage ?? 'Failed to change password.'),
                        ),
                        backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                      ),
                    );
                  }
                },
                child: const Text('Save Password'),
              ),
            ],
          );
        },
      ),
    );
  }

  void _showCreateStaffDialog(BuildContext context, BranchProvider branchProv) {
    final adminProv = Provider.of<AdminProvider>(context, listen: false);
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final passCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    String role = AppConstants.roleCashier;
    String? selectedBranchId = branchProv.branches.isNotEmpty ? branchProv.branches.first.id : null;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: const Text('Create Staff Account'),
            content: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Staff Name *', isDense: true, border: OutlineInputBorder())),
                  const SizedBox(height: 10),
                  TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Staff Login Email *', isDense: true, border: OutlineInputBorder())),
                  const SizedBox(height: 10),
                  TextField(controller: passCtrl, obscureText: true, decoration: const InputDecoration(labelText: 'Password (min 6 chars) *', isDense: true, border: OutlineInputBorder())),
                  const SizedBox(height: 10),
                  TextField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Contact Phone', isDense: true, border: OutlineInputBorder())),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: role,
                    decoration: const InputDecoration(labelText: 'Role', isDense: true, border: OutlineInputBorder()),
                    items: const [
                      DropdownMenuItem(value: AppConstants.roleCashier, child: Text('Cashier (POS Counter)')),
                      DropdownMenuItem(value: AppConstants.roleChef, child: Text('Chef (Kitchen Display)')),
                    ],
                    onChanged: (val) {
                      if (val != null) setDialogState(() => role = val);
                    },
                  ),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: selectedBranchId,
                    decoration: const InputDecoration(labelText: 'Assigned Branch', isDense: true, border: OutlineInputBorder()),
                    items: branchProv.branches
                        .map((b) => DropdownMenuItem(value: b.id, child: Text('${b.name} (${b.city})')))
                        .toList(),
                    onChanged: (val) {
                      if (val != null) setDialogState(() => selectedBranchId = val);
                    },
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
              ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                onPressed: () async {
                  if (nameCtrl.text.isEmpty || emailCtrl.text.isEmpty || passCtrl.text.length < 6 || selectedBranchId == null) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Please fill all mandatory fields (Password min 6 chars).')),
                    );
                    return;
                  }

                  final success = await adminProv.createStaff(
                    name: nameCtrl.text.trim(),
                    email: emailCtrl.text.trim(),
                    password: passCtrl.text,
                    role: role,
                    branchId: selectedBranchId!,
                    phone: phoneCtrl.text.trim(),
                  );

                  if (context.mounted) {
                    Navigator.pop(ctx);
                    if (success) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('Staff account created for ${nameCtrl.text}!'), backgroundColor: AppColors.pureVegGreen),
                      );
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(adminProv.errorMessage ?? 'Failed to create staff.'), backgroundColor: Colors.red),
                      );
                    }
                  }
                },
                child: const Text('Create Account'),
              ),
            ],
          );
        },
      ),
    );
  }

  // =========================================================================
  // 6. USER MODERATION SECTION
  // =========================================================================
  Widget _buildUserModerationSection() {
    final adminProv = Provider.of<AdminProvider>(context);

    final allUsers = adminProv.users;
    final chefs = allUsers.where((u) => u.isChef).toList();
    final cashiers = allUsers.where((u) => u.isCashier).toList();
    final customers = allUsers.where((u) => u.isCustomer).toList();
    final superAdmins = allUsers.where((u) => u.isSuperAdmin).toList();

    final query = _userSearchCtrl.text.trim().toLowerCase();
    final filteredUsers = allUsers.where((u) {
      if (_userRoleFilter == 'CHEF' && !u.isChef) return false;
      if (_userRoleFilter == 'CASHIER' && !u.isCashier) return false;
      if (_userRoleFilter == 'CUSTOMER' && !u.isCustomer) return false;
      if (_userRoleFilter == 'SUPER_ADMIN' && !u.isSuperAdmin) return false;

      if (query.isNotEmpty) {
        final matchesName = u.name.toLowerCase().contains(query);
        final matchesEmail = u.email.toLowerCase().contains(query);
        final matchesPhone = u.phone.toLowerCase().contains(query);
        if (!matchesName && !matchesEmail && !matchesPhone) return false;
      }
      return true;
    }).toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('User Directory & Security Moderation', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  Text('Manage Chef, Cashier, Customer, and Administrator accounts with instant suspension and role filtering', style: TextStyle(color: Colors.grey, fontSize: 13)),
                ],
              ),
              ElevatedButton.icon(
                icon: const Icon(Icons.refresh, size: 16),
                label: const Text('Refresh Directory'),
                onPressed: () => adminProv.loadUsers(),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Search Bar
          TextField(
            controller: _userSearchCtrl,
            decoration: InputDecoration(
              hintText: 'Search by user name, email, or contact phone...',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: _userSearchCtrl.text.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.clear),
                      onPressed: () {
                        setState(() => _userSearchCtrl.clear());
                      },
                    )
                  : null,
              contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 14),

          // Role Filter Choice Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                ChoiceChip(
                  label: Text('All Users (${allUsers.length})'),
                  selected: _userRoleFilter == 'ALL',
                  onSelected: (_) => setState(() => _userRoleFilter = 'ALL'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  avatar: const Text('👨‍🍳', style: TextStyle(fontSize: 14)),
                  label: Text('Chefs (${chefs.length})'),
                  selected: _userRoleFilter == 'CHEF',
                  selectedColor: Colors.amber.shade100,
                  onSelected: (_) => setState(() => _userRoleFilter = 'CHEF'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  avatar: const Text('🧑‍💼', style: TextStyle(fontSize: 14)),
                  label: Text('Cashiers (${cashiers.length})'),
                  selected: _userRoleFilter == 'CASHIER',
                  selectedColor: Colors.blue.shade100,
                  onSelected: (_) => setState(() => _userRoleFilter = 'CASHIER'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  avatar: const Text('👥', style: TextStyle(fontSize: 14)),
                  label: Text('Customers (${customers.length})'),
                  selected: _userRoleFilter == 'CUSTOMER',
                  selectedColor: Colors.green.shade100,
                  onSelected: (_) => setState(() => _userRoleFilter = 'CUSTOMER'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  avatar: const Text('👑', style: TextStyle(fontSize: 14)),
                  label: Text('Super Admins (${superAdmins.length})'),
                  selected: _userRoleFilter == 'SUPER_ADMIN',
                  selectedColor: Colors.purple.shade100,
                  onSelected: (_) => setState(() => _userRoleFilter = 'SUPER_ADMIN'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Users List
          if (adminProv.isLoading)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(40),
                child: CircularProgressIndicator(),
              ),
            )
          else if (adminProv.errorMessage != null && allUsers.isEmpty)
            Container(
              padding: const EdgeInsets.all(16),
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.red.shade200),
              ),
              child: Row(
                children: [
                  const Icon(Icons.error_outline, color: Colors.red),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Failed to load directory: ${adminProv.errorMessage}',
                      style: const TextStyle(color: Colors.red),
                    ),
                  ),
                  ElevatedButton(
                    onPressed: () => adminProv.loadUsers(),
                    child: const Text('Retry'),
                  ),
                ],
              ),
            )
          else if (filteredUsers.isEmpty)
            Container(
              padding: const EdgeInsets.all(40),
              alignment: Alignment.center,
              child: Column(
                children: [
                  Icon(Icons.person_off_outlined, size: 48, color: Colors.grey.shade400),
                  const SizedBox(height: 10),
                  Text(
                    'No users found matching "${_userRoleFilter == 'ALL' ? '' : _userRoleFilter}" filter.',
                    style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey),
                  ),
                ],
              ),
            )
          else
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: filteredUsers.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final user = filteredUsers[index];

                Color roleColor = Colors.grey;
                String roleLabel = user.role;
                IconData roleIcon = Icons.person;
                if (user.isChef) {
                  roleColor = Colors.amber.shade800;
                  roleLabel = '👨‍🍳 CHEF';
                  roleIcon = Icons.restaurant;
                } else if (user.isCashier) {
                  roleColor = Colors.blue.shade800;
                  roleLabel = '🧑‍💼 CASHIER';
                  roleIcon = Icons.point_of_sale;
                } else if (user.isCustomer) {
                  roleColor = AppColors.pureVegGreen;
                  roleLabel = '👥 CUSTOMER';
                  roleIcon = Icons.person;
                } else if (user.isSuperAdmin) {
                  roleColor = Colors.purple.shade800;
                  roleLabel = '👑 SUPER ADMIN';
                  roleIcon = Icons.admin_panel_settings;
                }

                return Card(
                  elevation: 1,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: BorderSide(
                      color: user.isBanned ? Colors.red.shade300 : Colors.grey.shade200,
                      width: user.isBanned ? 1.5 : 1.0,
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        CircleAvatar(
                          radius: 24,
                          backgroundColor: user.isBanned ? Colors.red.shade100 : roleColor.withValues(alpha: 0.15),
                          child: Icon(
                            user.isBanned ? Icons.block : roleIcon,
                            color: user.isBanned ? Colors.red : roleColor,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Text(
                                    user.name,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: roleColor.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(6),
                                      border: Border.all(color: roleColor.withValues(alpha: 0.4)),
                                    ),
                                    child: Text(
                                      roleLabel,
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: roleColor,
                                      ),
                                    ),
                                  ),
                                  if (user.isBanned) ...[
                                    const SizedBox(width: 6),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: Colors.red.shade50,
                                        borderRadius: BorderRadius.circular(6),
                                        border: Border.all(color: Colors.red),
                                      ),
                                      child: const Text(
                                        'SUSPENDED',
                                        style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.red),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  const Icon(Icons.email_outlined, size: 13, color: Colors.grey),
                                  const SizedBox(width: 4),
                                  Text(user.email, style: const TextStyle(fontSize: 12, color: Colors.black87)),
                                  if (user.phone.isNotEmpty) ...[
                                    const SizedBox(width: 10),
                                    const Icon(Icons.phone_outlined, size: 13, color: Colors.grey),
                                    const SizedBox(width: 4),
                                    Text(user.phone, style: const TextStyle(fontSize: 12, color: Colors.black87)),
                                  ],
                                ],
                              ),
                              if (user.branchName != null && user.branchName!.isNotEmpty) ...[
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.storefront_outlined, size: 13, color: AppColors.primary),
                                    const SizedBox(width: 4),
                                    Text(
                                      'Branch: ${user.branchName}${user.branchCity != null ? " (${user.branchCity})" : ""}',
                                      style: const TextStyle(fontSize: 11, color: AppColors.primary, fontWeight: FontWeight.w600),
                                    ),
                                  ],
                                ),
                              ],
                              if (user.isBanned && user.banReason != null && user.banReason!.isNotEmpty) ...[
                                const SizedBox(height: 4),
                                Text(
                                  'Reason: ${user.banReason}',
                                  style: TextStyle(fontSize: 11, color: Colors.red.shade800, fontStyle: FontStyle.italic),
                                ),
                              ],
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        if (user.isSuperAdmin)
                          const Chip(
                            backgroundColor: Colors.purple,
                            label: Text('PROTECTED', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.white)),
                          )
                        else
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: user.isBanned ? AppColors.pureVegGreen : Colors.red.shade800,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                            ),
                            icon: Icon(user.isBanned ? Icons.check_circle_outline : Icons.block, size: 14),
                            label: Text(user.isBanned ? 'Unban Account' : 'Suspend Account', style: const TextStyle(fontSize: 12)),
                            onPressed: () async {
                              final action = user.isBanned ? 'Unban' : 'Suspend';
                              final confirmed = await showDialog<bool>(
                                context: context,
                                builder: (ctx) => AlertDialog(
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                                  title: Text('$action User: ${user.name}?'),
                                  content: Text(
                                    user.isBanned
                                        ? 'Are you sure you want to reactivate ${user.name} (${user.email})?'
                                        : 'Are you sure you want to suspend ${user.name} (${user.email})? They will immediately lose platform access.',
                                  ),
                                  actions: [
                                    TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
                                    ElevatedButton(
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: user.isBanned ? AppColors.pureVegGreen : Colors.red,
                                        foregroundColor: Colors.white,
                                      ),
                                      onPressed: () => Navigator.pop(ctx, true),
                                      child: Text('Confirm $action'),
                                    ),
                                  ],
                                ),
                              );

                              if (confirmed == true && context.mounted) {
                                final success = await adminProv.banUser(
                                  user.id,
                                  !user.isBanned,
                                  reason: user.isBanned ? null : 'Suspended by Super Administrator for audit review',
                                );
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(success ? 'User ${user.isBanned ? "reactivated" : "suspended"} successfully.' : 'Operation failed.'),
                                      backgroundColor: success ? AppColors.pureVegGreen : Colors.red,
                                    ),
                                  );
                                }
                              }
                            },
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
        ],
      ),
    );
  }
}
