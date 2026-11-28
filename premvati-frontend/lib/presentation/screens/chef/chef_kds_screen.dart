import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/network/socket_service.dart';
import '../../../core/utils/formatters.dart';
import '../../state/auth_provider.dart';
import '../../state/branch_provider.dart';
import '../../state/order_provider.dart';
import '../../state/menu_provider.dart';
import '../../../domain/entities/order_entity.dart';
import '../../widgets/dietary_badge.dart';
import '../../widgets/role_switcher_fab.dart';

enum ChefKdsView { activeQueue, completedOrders, stockList }

class ChefKdsScreen extends StatefulWidget {
  final Function(String key)? onNavigate;

  const ChefKdsScreen({super.key, this.onNavigate});

  @override
  State<ChefKdsScreen> createState() => _ChefKdsScreenState();
}

class _ChefKdsScreenState extends State<ChefKdsScreen> {
  ChefKdsView _activeView = ChefKdsView.activeQueue;

  Timer? _heartbeatTimer;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
    // Infallible heartbeat sync every 4 seconds
    _heartbeatTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!mounted) return;
      final authProv = Provider.of<AuthProvider>(context, listen: false);
      final branchProv = Provider.of<BranchProvider>(context, listen: false);
      final bId = authProv.currentUser?.branchId ?? branchProv.selectedBranch?.id;
      if (bId != null) {
        Provider.of<OrderProvider>(context, listen: false).loadKdsQueue(bId);
      }
    });
  }

  @override
  void dispose() {
    _heartbeatTimer?.cancel();
    super.dispose();
  }

  void _loadData() {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);

    // Auto-align Chef strictly to their assigned branch and city
    final user = authProv.currentUser;
    final bId = user?.branchId ?? branchProv.selectedBranch?.id;

    if (user?.branchId != null) {
      branchProv.selectBranchForUser(user!.branchId, userBranchCity: user.branchCity);
    }

    orderProv.initSocketListeners();
    menuProv.initSocketListener();

    if (bId != null) {
      SocketService().joinBranch(bId);
      orderProv.setCurrentBranch(bId);
      orderProv.loadKdsQueue(bId);
      orderProv.loadChefCompletedOrders(bId);
      menuProv.loadMenu(bId, includeAll: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final orderProv = Provider.of<OrderProvider>(context);
    final menuProv = Provider.of<MenuProvider>(context);
    final user = authProv.currentUser;

    final displayCity = user?.branchCity ?? branchProv.selectedBranch?.city ?? "Ahmedabad";
    final displayBranchName = user?.branchName ?? branchProv.selectedBranch?.name ?? "Kitchen";
    final tickets = orderProv.kdsQueue;

    return Scaffold(
      backgroundColor: const Color(0xFF1E2022), // Dark kitchen display mode for high contrast
        appBar: AppBar(
          backgroundColor: const Color(0xFF121212),
          foregroundColor: Colors.white,
          iconTheme: const IconThemeData(color: Colors.white),
          titleTextStyle: const TextStyle(
            color: Colors.white,
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
          title: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.soup_kitchen, color: AppColors.primary),
              const SizedBox(width: 8),
              Flexible(
                child: RichText(
                  overflow: TextOverflow.ellipsis,
                  text: TextSpan(
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                    children: MediaQuery.of(context).size.width < 800
                        ? [const TextSpan(text: 'Chef KDS')]
                        : [
                      const TextSpan(text: 'Chef KDS • '),
                      const TextSpan(text: '📍 '),
                      TextSpan(text: '$displayCity • $displayBranchName'),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 12),
              // Navbar Active Orders Display
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: tickets.isNotEmpty ? Colors.amber.shade900 : Colors.green.shade800,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: Colors.white24),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(tickets.isNotEmpty ? Icons.local_fire_department : Icons.check_circle, size: 14, color: Colors.white),
                    const SizedBox(width: 4),
                    Text(
                      '${tickets.length} Active Orders',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
                    ),
                  ],
                ),
              ),
            ],
          ),
          actions: [
            _buildNavButton(
              title: 'Active Queue (${tickets.length})',
              icon: Icons.local_fire_department,
              isSelected: _activeView == ChefKdsView.activeQueue,
              onTap: () => setState(() => _activeView = ChefKdsView.activeQueue),
            ),
            const SizedBox(width: 6),
            _buildNavButton(
              title: 'Previous Orders (${orderProv.chefCompletedOrders.length})',
              icon: Icons.history,
              isSelected: _activeView == ChefKdsView.completedOrders,
              onTap: () {
                final bId = authProv.currentUser?.branchId ?? branchProv.selectedBranch?.id;
                if (bId != null) {
                  orderProv.loadChefCompletedOrders(bId);
                }
                setState(() => _activeView = ChefKdsView.completedOrders);
              },
            ),
            const SizedBox(width: 6),
            _buildNavButton(
              title: '86 Stock List',
              icon: Icons.inventory_2,
              isSelected: _activeView == ChefKdsView.stockList,
              onTap: () => setState(() => _activeView = ChefKdsView.stockList),
            ),
            const SizedBox(width: 6),
            IconButton(
              icon: const Icon(Icons.refresh, size: 20, color: Colors.white70),
              tooltip: 'Refresh Tickets',
              onPressed: _loadData,
            ),
            const SizedBox(width: 12),
          ],
        ),
      body: _activeView == ChefKdsView.stockList
          ? _build86StockManagement(menuProv)
          : _activeView == ChefKdsView.completedOrders
              ? _buildCompletedOrdersGrid(orderProv.chefCompletedOrders)
              : _buildFifoTicketGrid(tickets, orderProv),
    );
  }

  Widget _buildNavButton({
    required String title,
    required IconData icon,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 14, color: isSelected ? Colors.white : Colors.white70),
            const SizedBox(width: 4),
            Text(
              title,
              style: TextStyle(
                fontSize: 12,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                color: isSelected ? Colors.white : Colors.white70,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFifoTicketGrid(List<OrderEntity> tickets, OrderProvider orderProv) {
    if (tickets.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.check_circle_outline, size: 72, color: Colors.green.shade400),
            const SizedBox(height: 16),
            const Text(
              'All Caught Up!',
              style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            const Text(
              'No pending orders in kitchen queue. Ready for next ticket.',
              style: TextStyle(color: Colors.white70, fontSize: 13),
            ),
            const SizedBox(height: 20),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2E7D32),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              icon: const Icon(Icons.history, size: 18),
              label: Text('View Previous Orders (${orderProv.chefCompletedOrders.length})'),
              onPressed: () {
                final authProv = Provider.of<AuthProvider>(context, listen: false);
                final branchProv = Provider.of<BranchProvider>(context, listen: false);
                final bId = authProv.currentUser?.branchId ?? branchProv.selectedBranch?.id;
                if (bId != null) {
                  orderProv.loadChefCompletedOrders(bId);
                }
                setState(() => _activeView = ChefKdsView.completedOrders);
              },
            ),
          ],
        ),
      );
    }

    return LayoutBuilder(
      builder: (context, constraints) {
        final crossAxisCount = constraints.maxWidth > 1200 ? 4 : constraints.maxWidth > 800 ? 3 : constraints.maxWidth > 550 ? 2 : 1;

        return GridView.builder(
          padding: const EdgeInsets.all(14),
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: crossAxisCount,
            childAspectRatio: 0.65,
            crossAxisSpacing: 14,
            mainAxisSpacing: 14,
          ),
          itemCount: tickets.length,
          itemBuilder: (context, index) {
            final order = tickets[index];
            return _buildKdsCard(order, index + 1, orderProv);
          },
        );
      },
    );
  }

  Widget _buildKdsCard(OrderEntity order, int queuePosition, OrderProvider orderProv) {
    final diffMinutes = DateTime.now().difference(order.createdAt).inMinutes;
    final isUrgent = diffMinutes >= 15;
    final isWarning = diffMinutes >= 10 && !isUrgent;
    final isNewOrder = queuePosition == 1 || diffMinutes <= 5;

    Color headerColor;
    if (order.status == 'RECEIVED') {
      headerColor = const Color(0xFF1976D2); // Blue
    } else if (order.status == 'PREPARING') {
      headerColor = const Color(0xFFE65100); // Orange
    } else {
      headerColor = const Color(0xFF2E7D32); // Green
    }

    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF2A2D32),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: isNewOrder ? Colors.pinkAccent : (isUrgent ? Colors.red : isWarning ? Colors.amber : Colors.transparent),
          width: isNewOrder || isUrgent || isWarning ? 2 : 0,
        ),
        boxShadow: const [
          BoxShadow(color: Colors.black38, blurRadius: 8, offset: Offset(0, 4)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Header Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            decoration: BoxDecoration(
              color: headerColor,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(14)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 12,
                      backgroundColor: Colors.white,
                      child: Text(
                        '$queuePosition',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 11, color: headerColor),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      '#${order.orderNumber.split('-').last}',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16),
                    ),
                  ],
                ),
                Row(
                  children: [
                    if (isNewOrder)
                      Container(
                        margin: const EdgeInsets.only(right: 6),
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: Colors.pinkAccent.shade700,
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.fiber_new, color: Colors.white, size: 14),
                            SizedBox(width: 2),
                            Text('NEW', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w900)),
                          ],
                        ),
                      ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: Colors.black26,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        '${diffMinutes}m ago',
                        style: TextStyle(
                          color: isUrgent ? Colors.yellowAccent : Colors.white,
                          fontWeight: FontWeight.bold,
                          fontSize: 11,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          // Subheader Info
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  order.tableNumber.isNotEmpty ? order.tableNumber : order.orderType,
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                ),
                Text(
                  order.customerName,
                  style: const TextStyle(color: Colors.white70, fontSize: 12),
                ),
              ],
            ),
          ),
          const Divider(height: 1, color: Colors.white12),

          // Items List
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(12),
              itemCount: order.items.length,
              separatorBuilder: (_, __) => const Divider(height: 12, color: Colors.white10),
              itemBuilder: (context, idx) {
                final item = order.items[idx];
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: Colors.white12,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        '${item.quantity}x',
                        style: const TextStyle(color: Colors.amberAccent, fontWeight: FontWeight.w900, fontSize: 14),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Text(
                                  item.name,
                                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                                ),
                              ),
                              if (item.isAppended)
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                                  decoration: BoxDecoration(
                                    color: Colors.red.shade900,
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: const Text('EXTRA ADDED', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold)),
                                ),
                            ],
                          ),
                          if (item.selectedAddOns.isNotEmpty)
                            Text(
                              item.selectedAddOns.map((a) => '+ ${a.name} x${a.quantity}').join(', '),
                              style: const TextStyle(color: Colors.lightGreenAccent, fontSize: 11),
                            ),
                          if (item.specialInstructions.isNotEmpty)
                            Text(
                              '⚠️ ${item.specialInstructions}',
                              style: const TextStyle(color: Colors.orangeAccent, fontSize: 11, fontStyle: FontStyle.italic),
                            ),
                        ],
                      ),
                    ),
                  ],
                );
              },
            ),
          ),

          // Unidirectional State Action Button
          Padding(
            padding: const EdgeInsets.all(10),
            child: _buildUnidirectionalActionButton(order, orderProv),
          ),
        ],
      ),
    );
  }

  // Completed Orders History Grid
  Widget _buildCompletedOrdersGrid(List<OrderEntity> completedOrders) {
    if (completedOrders.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.history, size: 72, color: Colors.grey.shade600),
            const SizedBox(height: 16),
            const Text(
              'No Completed Orders Yet',
              style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            const Text(
              'Completed kitchen tickets for this branch will appear here.',
              style: TextStyle(color: Colors.white70, fontSize: 13),
            ),
            const SizedBox(height: 18),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              ),
              icon: const Icon(Icons.soup_kitchen, size: 16),
              label: const Text('Back to Kitchen Queue'),
              onPressed: () => setState(() => _activeView = ChefKdsView.activeQueue),
            ),
          ],
        ),
      );
    }

    return LayoutBuilder(
      builder: (context, constraints) {
        final crossAxisCount = constraints.maxWidth > 1200 ? 4 : constraints.maxWidth > 800 ? 3 : constraints.maxWidth > 550 ? 2 : 1;

        return Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              decoration: const BoxDecoration(
                color: Color(0xFF16181B),
                border: Border(bottom: BorderSide(color: Colors.white12)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.history, color: Colors.amber, size: 20),
                  const SizedBox(width: 8),
                  Text(
                    'Previous Orders History (${completedOrders.length} tickets)',
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                  ),
                  const Spacer(),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white24),
                      visualDensity: VisualDensity.compact,
                    ),
                    icon: const Icon(Icons.arrow_back, size: 14),
                    label: const Text('Back to Active Queue', style: TextStyle(fontSize: 12)),
                    onPressed: () => setState(() => _activeView = ChefKdsView.activeQueue),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.refresh, size: 18, color: Colors.white70),
                    tooltip: 'Refresh Previous Orders',
                    onPressed: () {
                      final authProv = Provider.of<AuthProvider>(context, listen: false);
                      final branchProv = Provider.of<BranchProvider>(context, listen: false);
                      final bId = authProv.currentUser?.branchId ?? branchProv.selectedBranch?.id;
                      if (bId != null) {
                        Provider.of<OrderProvider>(context, listen: false).loadChefCompletedOrders(bId);
                      }
                    },
                  ),
                ],
              ),
            ),
            Expanded(
              child: GridView.builder(
                padding: const EdgeInsets.all(14),
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: crossAxisCount,
                  childAspectRatio: 0.75,
                  crossAxisSpacing: 14,
                  mainAxisSpacing: 14,
                ),
                itemCount: completedOrders.length,
                itemBuilder: (context, index) {
                  final order = completedOrders[index];
                  return Container(
                    decoration: BoxDecoration(
                      color: const Color(0xFF22252A),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: Colors.white12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          decoration: const BoxDecoration(
                            color: Color(0xFF1B5E20),
                            borderRadius: BorderRadius.vertical(top: Radius.circular(14)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                '#${order.orderNumber.split('-').last}',
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                decoration: BoxDecoration(
                                  color: Colors.black26,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(Icons.check_circle, size: 12, color: Colors.white),
                                    SizedBox(width: 4),
                                    Text('COMPLETED', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                order.tableNumber.isNotEmpty ? order.tableNumber : order.orderType,
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12),
                              ),
                              Text(
                                order.customerName,
                                style: const TextStyle(color: Colors.white70, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        const Divider(height: 1, color: Colors.white10),
                        Expanded(
                          child: ListView.separated(
                            padding: const EdgeInsets.all(12),
                            itemCount: order.items.length,
                            separatorBuilder: (_, __) => const Divider(height: 8, color: Colors.white10),
                            itemBuilder: (context, idx) {
                              final item = order.items[idx];
                              return Row(
                                children: [
                                  Text('${item.quantity}x ', style: const TextStyle(color: Colors.amberAccent, fontWeight: FontWeight.bold, fontSize: 13)),
                                  Expanded(
                                    child: Text(
                                      item.name,
                                      style: const TextStyle(color: Colors.white70, fontSize: 12),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              );
                            },
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: const BoxDecoration(
                            color: Colors.black12,
                            borderRadius: BorderRadius.vertical(bottom: Radius.circular(14)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Paid: ${Formatters.formatCurrency(order.totalAmount)}',
                                style: const TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.bold),
                              ),
                              Text(
                                '${order.items.length} items',
                                style: const TextStyle(color: Colors.white38, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
        );
      },
    );
  }

  // Unidirectional Progression: RECEIVED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED
  Widget _buildUnidirectionalActionButton(OrderEntity order, OrderProvider orderProv) {
    if (order.status == 'RECEIVED') {
      return ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: const Color(0xFFE65100),
          foregroundColor: Colors.white,
          minimumSize: const Size(double.infinity, 42),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
        onPressed: () {
          orderProv.updateOrderStatus(order.id, 'PREPARING', note: 'Chef started cooking');
        },
        child: const Text('Start Preparing ▶', style: TextStyle(fontWeight: FontWeight.bold)),
      );
    } else if (order.status == 'PREPARING') {
      return ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: const Color(0xFF2E7D32),
          foregroundColor: Colors.white,
          minimumSize: const Size(double.infinity, 42),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
        onPressed: () {
          orderProv.updateOrderStatus(order.id, 'READY_FOR_PICKUP', note: 'Cooked & Plated');
        },
        child: const Text('Mark Ready for Pickup ✔', style: TextStyle(fontWeight: FontWeight.bold)),
      );
    } else if (order.status == 'READY_FOR_PICKUP') {
      return ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: Colors.blueGrey,
          foregroundColor: Colors.white,
          minimumSize: const Size(double.infinity, 42),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
        onPressed: () {
          orderProv.updateOrderStatus(order.id, 'COMPLETED', note: 'Served to customer');
        },
        child: const Text('Complete & Clear Ticket 🏁', style: TextStyle(fontWeight: FontWeight.bold)),
      );
    }
    return const SizedBox.shrink();
  }

  // Out-of-Stock Toggle (86 List)
  Widget _build86StockManagement(MenuProvider menuProv) {
    return Container(
      color: Colors.white,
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
                  Text('Kitchen 86 List (Dish Availability Toggle)', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  SizedBox(height: 4),
                  Text(
                    'Toggle dishes as "Out of Stock". Updates propagate instantly via WebSockets.',
                    style: TextStyle(color: Colors.grey, fontSize: 12),
                  ),
                ],
              ),
              OutlinedButton.icon(
                icon: const Icon(Icons.arrow_back, size: 16),
                label: const Text('Back to Active Queue'),
                onPressed: () => setState(() => _activeView = ChefKdsView.activeQueue),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Expanded(
            child: ListView.separated(
              itemCount: menuProv.rawAllItems.length,
              separatorBuilder: (_, __) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final item = menuProv.rawAllItems[index];
                return SwitchListTile(
                  value: item.isAvailable,
                  activeColor: AppColors.pureVegGreen,
                  inactiveThumbColor: Colors.red,
                  title: Row(
                    children: [
                      DietaryBadge(isFarali: item.isFarali, compact: true),
                      const SizedBox(width: 8),
                      Text(item.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    ],
                  ),
                  subtitle: Text('${item.category} • ${Formatters.formatCurrency(item.price)}'),
                  secondary: item.isAvailable
                      ? const Icon(Icons.check_circle, color: AppColors.pureVegGreen)
                      : const Icon(Icons.do_not_disturb_on, color: Colors.red),
                  onChanged: (val) async {
                    await menuProv.toggleAvailability(item.id, val);
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
