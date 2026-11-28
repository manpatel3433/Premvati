import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/network/api_client.dart';
import '../../../core/utils/formatters.dart';
import '../../state/branch_provider.dart';
import '../../state/menu_provider.dart';
import '../../state/cart_provider.dart';
import '../../state/auth_provider.dart';
import '../../widgets/farali_banner.dart';
import '../../widgets/food_card.dart';
import '../../widgets/daily_special_dialog.dart';
import 'cart_screen.dart';
import 'table_booking_screen.dart';
import 'order_tracking_screen.dart';

class CustomerHomeScreen extends StatefulWidget {
  final VoidCallback? onOpenMenuDrawer;

  const CustomerHomeScreen({super.key, this.onOpenMenuDrawer});

  @override
  State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen> {
  final TextEditingController _searchController = TextEditingController();
  Map<String, dynamic>? _todayOffer;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInitialData();
      _loadDailyOffer();
    });
  }

  Future<void> _loadDailyOffer() async {
    try {
      final res = await ApiClient().get('/offers/today', requiresAuth: false);
      if (res['success'] == true && res['offer'] != null) {
        if (mounted) {
          setState(() {
            _todayOffer = Map<String, dynamic>.from(res['offer']);
          });
          DailySpecialDialog.showIfEligible(context, _todayOffer!);
        }
      }
    } catch (_) {
      final localOffers = {
        0: {
          'dayName': 'Sunday',
          'title': 'Ravivar Swaminarayan Mahotsav',
          'tagline': 'Grand Sunday Family Dining Celebration',
          'discountHighlight': '15% OFF',
          'couponCode': 'RAVIVAR15',
          'description': 'Celebrate Sunday with your family! 15% discount on complete Sattvic meals and Gujarati Thalis.',
          'imageUrl': '/uploads/dishes/gujarati_thali.jpg',
          'badge': 'SUNDAY SPECIAL',
          'featuredDish': 'Premvati Special Gujarati Thali'
        },
        1: {
          'dayName': 'Monday',
          'title': 'Somvar Mahadev Special',
          'tagline': 'Fasting & Farali Delight',
          'discountHighlight': '10% OFF',
          'couponCode': 'SOMVAR10',
          'description': 'Special 10% discount on all authentic Farali items including Sabudana Khichdi, Farali Pattice, and Moraiya Kheer.',
          'imageUrl': '/uploads/dishes/sabudana_khichdi.jpg',
          'badge': 'MONDAY SPECIAL',
          'featuredDish': 'Farali Sabudana Khichdi'
        },
        2: {
          'dayName': 'Tuesday',
          'title': 'Mangalwar Khichdi & Chas Utsav',
          'tagline': 'Cooling Refreshment Combo',
          'discountHighlight': '5% OFF',
          'couponCode': 'MANGAL5',
          'description': 'Enjoy refreshing meals with 5% discount on Chilled Masala Chas, Vagharli Khichdi & Kadhi combos!',
          'imageUrl': '/uploads/dishes/masala_chas.jpg',
          'badge': 'TUESDAY SPECIAL',
          'featuredDish': 'Chilled Masala Chas (Buttermilk)'
        },
        3: {
          'dayName': 'Wednesday',
          'title': 'Budhwar Surati Farsan Feast',
          'tagline': 'Live Steamed Gujarati Delicacies',
          'discountHighlight': '10% OFF',
          'couponCode': 'BUDHWAR10',
          'description': '10% discount on fresh Surati Khaman, Dhokla, and Crispy Swaminarayan Handvo platters.',
          'imageUrl': '/uploads/dishes/khaman_dhokla.jpg',
          'badge': 'WEDNESDAY SPECIAL',
          'featuredDish': 'Surati Khaman & Dhokla Combo'
        },
        4: {
          'dayName': 'Thursday',
          'title': 'Guruwar Royal Thali Day',
          'tagline': 'Grand Sattvic Gujarati Feast',
          'discountHighlight': '15% OFF',
          'couponCode': 'GURUWAR15',
          'description': 'Experience our signature Premvati Special Gujarati Thali crafted with pure desi ghee at 15% discount.',
          'imageUrl': '/uploads/dishes/gujarati_thali.jpg',
          'badge': 'THURSDAY SPECIAL',
          'featuredDish': 'Premvati Special Gujarati Thali'
        },
        5: {
          'dayName': 'Friday',
          'title': 'Shukrawar Sweet Celebration',
          'tagline': 'Pure Desi Ghee Sweet Celebration',
          'discountHighlight': '5% OFF',
          'couponCode': 'SHUKRA5',
          'description': 'Celebrate Friday with 5% off traditional Kesar Mohanthal and Moraiya Kheer with any meal order.',
          'imageUrl': '/uploads/dishes/mohanthal.jpg',
          'badge': 'FRIDAY SPECIAL',
          'featuredDish': 'Kesar Mohanthal (200g)'
        },
        6: {
          'dayName': 'Saturday',
          'title': 'Shanivar Shahi Kaju Feast',
          'tagline': 'Chef\'s Weekend Curry Special',
          'discountHighlight': '10% OFF',
          'couponCode': 'SHANI10',
          'description': 'Enjoy rich Shahi Kaju Curry and butter tawa rotis with 10% discount.',
          'imageUrl': '/uploads/dishes/kaju_curry.jpg',
          'badge': 'SATURDAY SPECIAL',
          'featuredDish': 'Shahi Kaju Curry with 3 Butter Tawa Roti'
        }
      };
      final fallback = localOffers[DateTime.now().weekday % 7] ?? localOffers[5]!;
      if (mounted) {
        setState(() {
          _todayOffer = fallback;
        });
        DailySpecialDialog.showIfEligible(context, _todayOffer!);
      }
    }
  }

  void _loadInitialData() {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);

    final user = authProv.currentUser;
    final bId = user?.branchId ?? branchProv.selectedBranch?.id;
    if (user?.branchId != null) {
      branchProv.selectBranchForUser(user!.branchId, userBranchCity: user.branchCity);
    }

    menuProv.initSocketListener();
    menuProv.setDietaryFilter('ALL');

    if (bId != null && bId.isNotEmpty) {
      menuProv.loadMenu(bId, includeAll: true);
    } else if (branchProv.selectedBranch != null) {
      menuProv.loadMenu(branchProv.selectedBranch!.id, includeAll: true);
    } else {
      branchProv.autoDetectNearestLocation().then((_) {
        if (branchProv.selectedBranch != null) {
          menuProv.loadMenu(branchProv.selectedBranch!.id, includeAll: true);
        }
      });
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _showBranchPicker() {
    final branchProv = Provider.of<BranchProvider>(context, listen: false);
    final menuProv = Provider.of<MenuProvider>(context, listen: false);

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Container(
              padding: const EdgeInsets.all(20),
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.75,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Select Premvati Branch',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(ctx),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  // GPS Auto-detect button
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.primary,
                      side: const BorderSide(color: AppColors.primary),
                      minimumSize: const Size(double.infinity, 44),
                    ),
                    icon: const Icon(Icons.my_location, size: 18),
                    label: const Text('Auto-detect Closest Location via GPS'),
                    onPressed: () async {
                      Navigator.pop(ctx);
                      await branchProv.autoDetectNearestLocation();
                      if (branchProv.selectedBranch != null) {
                        menuProv.loadMenu(branchProv.selectedBranch!.id);
                      }
                    },
                  ),
                  const SizedBox(height: 16),
                  // City filter chips
                  const Text('Filter by City:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        ChoiceChip(
                          label: const Text('All Cities'),
                          selected: branchProv.selectedCity == 'All',
                          onSelected: (_) {
                            setModalState(() {
                              branchProv.selectCity('All');
                            });
                          },
                        ),
                        ...branchProv.cities.map((city) {
                          return Padding(
                            padding: const EdgeInsets.only(left: 8),
                            child: ChoiceChip(
                              label: Text(city),
                              selected: branchProv.selectedCity == city,
                              onSelected: (_) {
                                setModalState(() {
                                  branchProv.selectCity(city);
                                });
                              },
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Divider(),
                  // Branch list
                  Expanded(
                    child: ListView.separated(
                      itemCount: branchProv.filteredBranches.length,
                      separatorBuilder: (_, __) => const Divider(height: 1),
                      itemBuilder: (context, index) {
                        final b = branchProv.filteredBranches[index];
                        final isSelected = b.id == branchProv.selectedBranch?.id;
                        return ListTile(
                          contentPadding: const EdgeInsets.symmetric(vertical: 4),
                          leading: CircleAvatar(
                            backgroundColor: isSelected ? AppColors.primary : Colors.grey.shade200,
                            foregroundColor: isSelected ? Colors.white : Colors.black87,
                            child: const Icon(Icons.storefront, size: 20),
                          ),
                          title: Row(
                            children: [
                              Expanded(
                                child: Text(
                                  b.name,
                                  style: TextStyle(
                                    fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                                    color: isSelected ? AppColors.primary : Colors.black87,
                                  ),
                                ),
                              ),
                              if (b.isFastingFaraliActive)
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: AppColors.faraliSaffronLight,
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: const Text(
                                    'FARALI TODAY',
                                    style: TextStyle(
                                      color: AppColors.faraliSaffron,
                                      fontSize: 9,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          subtitle: Text(
                            '${b.city} • ${b.address}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 12),
                          ),
                          trailing: isSelected ? const Icon(Icons.check_circle, color: AppColors.primary) : null,
                          onTap: () {
                            branchProv.selectBranch(b);
                            menuProv.loadMenu(b.id, includeAll: true);
                            Navigator.pop(ctx);
                          },
                        );
                      },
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

  void _showProfileSheet(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final user = authProv.currentUser;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) {
        return Container(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(context).size.height * 0.85,
          ),
          padding: const EdgeInsets.all(24),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Row(
                children: [
                  CircleAvatar(
                    radius: 28,
                    backgroundColor: AppColors.primary,
                    child: Text(
                      user?.name.isNotEmpty == true ? user!.name[0].toUpperCase() : 'C',
                      style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          user?.name ?? 'Customer',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                        ),
                        if (user?.phone.isNotEmpty == true)
                          Text(user!.phone, style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                        Text(user?.email ?? '', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.primaryContainer,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: const Text('CUSTOMER', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.primary)),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              const Divider(),
              ListTile(
                leading: const Icon(Icons.edit_outlined, color: AppColors.primary),
                title: const Text('Edit Profile'),
                subtitle: const Text('Update name & mobile phone', style: TextStyle(fontSize: 11, color: Colors.grey)),
                trailing: const Icon(Icons.chevron_right),
                onTap: () {
                  Navigator.pop(ctx);
                  _showEditProfileDialog(context);
                },
              ),
              ListTile(
                leading: const Icon(Icons.receipt_long, color: AppColors.primary),
                title: const Text('My Active Orders & Live Tracking'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () {
                  Navigator.pop(ctx);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const OrderTrackingScreen()));
                },
              ),
              ListTile(
                leading: const Icon(Icons.history, color: AppColors.primary),
                title: const Text('All Old & Past Orders'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () {
                  Navigator.pop(ctx);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const OrderTrackingScreen()));
                },
              ),
              ListTile(
                leading: const Icon(Icons.table_restaurant_outlined, color: AppColors.primary),
                title: const Text('My Table Reservations'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () {
                  Navigator.pop(ctx);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const TableBookingScreen()));
                },
              ),
              const Divider(),
              ListTile(
                leading: const Icon(Icons.logout, color: Colors.red),
                title: const Text('Sign Out', style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
                onTap: () async {
                  Navigator.pop(ctx);
                  await authProv.logout();
                },
              ),
            ],
          ),
          ),
        );
      },
    );
  }

  void _showEditProfileDialog(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final user = authProv.currentUser;
    final nameCtrl = TextEditingController(text: user?.name ?? '');
    final phoneCtrl = TextEditingController(text: user?.phone ?? '');
    bool isSaving = false;
    String? err;

    showDialog(
      context: context,
      builder: (dCtx) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: const Text('Edit Customer Profile', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (err != null) ...[
                  Text(err!, style: const TextStyle(color: Colors.red, fontSize: 12)),
                  const SizedBox(height: 8),
                ],
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Full Name',
                    prefixIcon: Icon(Icons.person, color: AppColors.primary),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Mobile Phone',
                    prefixIcon: Icon(Icons.phone, color: AppColors.primary),
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dCtx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: isSaving
                  ? null
                  : () async {
                      final newName = nameCtrl.text.trim();
                      final newPhone = phoneCtrl.text.trim();
                      if (newName.isEmpty) {
                        setDialogState(() => err = 'Name cannot be empty');
                        return;
                      }
                      setDialogState(() {
                        isSaving = true;
                        err = null;
                      });
                      final ok = await authProv.updateProfile(name: newName, phone: newPhone);
                      if (ok && mounted) {
                        Navigator.pop(dCtx);
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Profile updated successfully!'),
                            backgroundColor: AppColors.pureVegGreen,
                          ),
                        );
                      } else {
                        setDialogState(() {
                          isSaving = false;
                          err = authProv.errorMessage ?? 'Update failed';
                        });
                      }
                    },
              child: isSaving
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Text('Save Changes'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDietaryFilterChip(String filter, String label, IconData icon, MenuProvider menuProv) {
    final isSelected = menuProv.dietaryFilter == filter;
    final Color activeColor = filter == 'FARALI' ? AppColors.faraliSaffron : AppColors.primary;

    return Expanded(
      child: InkWell(
        onTap: () => menuProv.setDietaryFilter(filter),
        borderRadius: BorderRadius.circular(10),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: isSelected ? activeColor : Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: isSelected ? activeColor : Colors.grey.shade300,
              width: isSelected ? 1.5 : 1.0,
            ),
            boxShadow: isSelected
                ? [BoxShadow(color: activeColor.withOpacity(0.25), blurRadius: 4, offset: const Offset(0, 2))]
                : null,
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 14, color: isSelected ? Colors.white : Colors.grey.shade700),
              const SizedBox(width: 4),
              Flexible(
                child: Text(
                  label,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: isSelected ? FontWeight.bold : FontWeight.w600,
                    color: isSelected ? Colors.white : Colors.grey.shade800,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final branchProv = Provider.of<BranchProvider>(context);
    final menuProv = Provider.of<MenuProvider>(context);
    final cartProv = Provider.of<CartProvider>(context);
    final authProv = Provider.of<AuthProvider>(context);

    final selectedBranch = branchProv.selectedBranch;
    final isClosed = !menuProv.isBranchOpen || (selectedBranch != null && !selectedBranch.isOperatingNow);

    // Guarantee dishes are loaded once branch resolves
    if (selectedBranch != null && menuProv.items.isEmpty && !menuProv.isLoading) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        menuProv.loadMenu(selectedBranch.id, includeAll: true);
      });
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.white,
        titleSpacing: 12,
        title: InkWell(
          onTap: _showBranchPicker,
          borderRadius: BorderRadius.circular(8),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.location_on, color: AppColors.primary, size: 20),
                const SizedBox(width: 6),
                Flexible(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Flexible(
                            child: Text(
                              selectedBranch?.name ?? 'Select Branch',
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textPrimary,
                              ),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          const Icon(Icons.keyboard_arrow_down, size: 18, color: AppColors.primary),
                        ],
                      ),
                      Text(
                        selectedBranch != null ? '📍 ${selectedBranch.city} • Tap to change location' : 'Auto-detecting...',
                        style: const TextStyle(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.bold),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        actions: [
          IconButton(
            tooltip: 'Book Table',
            icon: const Icon(Icons.table_restaurant_outlined, color: AppColors.primary),
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const TableBookingScreen()),
              );
            },
          ),
          IconButton(
            tooltip: 'My Orders',
            icon: const Icon(Icons.receipt_long_outlined),
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const OrderTrackingScreen()),
              );
            },
          ),
          IconButton(
            tooltip: 'Customer Account',
            icon: CircleAvatar(
              radius: 14,
              backgroundColor: AppColors.primaryContainer,
              child: Text(
                authProv.currentUser?.name.isNotEmpty == true
                    ? authProv.currentUser!.name[0].toUpperCase()
                    : 'C',
                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.primary),
              ),
            ),
            onPressed: () => _showProfileSheet(context),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          if (selectedBranch != null) {
            await branchProv.refreshBranches();
            await menuProv.loadMenu(selectedBranch.id, includeAll: true);
          }
        },
        child: ListView(
          padding: const EdgeInsets.only(bottom: 100),
          children: [
            // Welcoming Customer Greeting Banner
            Container(
              margin: const EdgeInsets.fromLTRB(16, 12, 16, 4),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF8B1E0F), Color(0xFFB52B18)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(16),
                boxShadow: const [
                  BoxShadow(color: Color(0x188B1E0F), blurRadius: 10, offset: Offset(0, 4)),
                ],
              ),
              child: Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: Container(
                      color: Colors.white,
                      padding: const EdgeInsets.all(4),
                      child: Image.asset(
                        'assets/images/premvati_logo.png',
                        height: 38,
                        fit: BoxFit.contain,
                        errorBuilder: (_, __, ___) => CircleAvatar(
                          backgroundColor: Colors.white.withOpacity(0.2),
                          radius: 19,
                          child: Text(
                            authProv.currentUser?.name.isNotEmpty == true
                                ? authProv.currentUser!.name[0].toUpperCase()
                                : '🙏',
                            style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Namaste, ${authProv.currentUser?.name ?? "Customer"}! 🙏',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          'Customer: ${authProv.currentUser?.phone.isNotEmpty == true ? authProv.currentUser!.phone : authProv.currentUser?.email ?? "Pure Sattvic Dining"}',
                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                  InkWell(
                    onTap: () => _showProfileSheet(context),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text('My Orders', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),

            // Daily Special Offer Quick Banner (Click to view full pop-up)
            if (_todayOffer != null) ...[
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 6, 16, 4),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(14),
                    onTap: () {
                      DailySpecialDialog.showIfEligible(context, _todayOffer!, force: true);
                    },
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFFFFF9EE), Color(0xFFFFF0D6)],
                          begin: Alignment.centerLeft,
                          end: Alignment.centerRight,
                        ),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: Colors.amber.shade300, width: 1.2),
                        boxShadow: const [
                          BoxShadow(color: Color(0x0A000000), blurRadius: 6, offset: Offset(0, 2)),
                        ],
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(7),
                            decoration: BoxDecoration(
                              color: Colors.amber.shade400,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.local_offer, color: Color(0xFF8B1E0F), size: 18),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Wrap(
                                  crossAxisAlignment: WrapCrossAlignment.center,
                                  spacing: 6,
                                  runSpacing: 2,
                                  children: [
                                    Text(
                                      '🎁 ${_todayOffer!['badge'] ?? "TODAY'S SPECIAL"}:',
                                      style: const TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w900,
                                        color: Color(0xFF8B1E0F),
                                        letterSpacing: 0.5,
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                                      decoration: BoxDecoration(
                                        color: AppColors.primary,
                                        borderRadius: BorderRadius.circular(4),
                                      ),
                                      child: Text(
                                        _todayOffer!['discountHighlight'] ?? 'OFFER',
                                        style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  _todayOffer!['title'] ?? 'Premvati Special Offer',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            decoration: BoxDecoration(
                              color: AppColors.primary,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text('View Offer', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                                SizedBox(width: 2),
                                Icon(Icons.chevron_right, size: 14, color: Colors.white),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],

            if (isClosed) ...[
              _buildPremvatiClosedView(context, menuProv, branchProv),
            ] else ...[
              // Fasting (Farali) Banner
              FaraliBanner(isFaraliActive: branchProv.isFaraliActive),

              // Search Bar
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: TextField(
                  controller: _searchController,
                  onChanged: (val) => menuProv.setSearchQuery(val),
                  decoration: InputDecoration(
                    hintText: 'Search dishes, sweets, farali items...',
                    prefixIcon: const Icon(Icons.search, color: AppColors.textTertiary),
                    suffixIcon: _searchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear, size: 18),
                            onPressed: () {
                              _searchController.clear();
                              menuProv.setSearchQuery('');
                            },
                          )
                        : null,
                    fillColor: Colors.white,
                    filled: true,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                      borderSide: BorderSide.none,
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                      borderSide: const BorderSide(color: AppColors.divider),
                    ),
                  ),
                ),
              ),

              // Dietary Filter Selector (Default: All Dishes)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                child: Row(
                  children: [
                    _buildDietaryFilterChip('ALL', 'All Dishes', Icons.restaurant_menu, menuProv),
                    const SizedBox(width: 8),
                    _buildDietaryFilterChip('REGULAR', 'Regular Only', Icons.lunch_dining, menuProv),
                    const SizedBox(width: 8),
                    _buildDietaryFilterChip('FARALI', 'Farali (Fasting)', Icons.eco, menuProv),
                  ],
                ),
              ),

              // Category Carousel
              if (menuProv.categories.isNotEmpty) ...[
                Container(
                  height: 44,
                  margin: const EdgeInsets.symmetric(vertical: 4),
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
                          color: isSelected ? Colors.white : AppColors.textPrimary,
                          fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                          fontSize: 13,
                        ),
                        backgroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(20),
                          side: BorderSide(
                            color: isSelected ? AppColors.primary : AppColors.divider,
                          ),
                        ),
                        onSelected: (_) {
                          menuProv.selectCategory(cat);
                        },
                      );
                    },
                  ),
                ),
              ],

              const SizedBox(height: 4),

              // Food Items List
              if (menuProv.isLoading) ...[
                const Center(
                  child: Padding(
                    padding: EdgeInsets.all(40),
                    child: CircularProgressIndicator(),
                  ),
                ),
              ] else if (menuProv.items.isEmpty) ...[
                Center(
                  child: Padding(
                    padding: const EdgeInsets.all(40),
                    child: Column(
                      children: [
                        Icon(Icons.no_meals_outlined, size: 64, color: Colors.grey.shade400),
                        const SizedBox(height: 12),
                        const Text(
                          'No dishes found in this category',
                          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.grey),
                        ),
                        if (branchProv.isFaraliActive) ...[
                          const SizedBox(height: 6),
                          const Text(
                            'Tip: Special Farali items and regular dishes are both served today! Select "All Dishes" or switch category above.',
                            textAlign: TextAlign.center,
                            style: TextStyle(fontSize: 12, color: AppColors.faraliSaffron),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              ] else ...[
                ...menuProv.items.map((item) {
                  return FoodCard(
                    item: item,
                    onAddToCart: (dish, addOns, instructions) {
                      cartProv.addItem(dish, addOns: addOns, specialInstructions: instructions);
                    },
                  );
                }),
              ],
            ],
          ],
        ),
      ),
      // Floating Bottom Cart Bar
      bottomSheet: cartProv.totalItemCount > 0 && !isClosed
          ? Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              decoration: const BoxDecoration(
                color: Colors.white,
                boxShadow: [
                  BoxShadow(color: Color(0x18000000), blurRadius: 12, offset: Offset(0, -3)),
                ],
              ),
              child: SafeArea(
                child: Row(
                  children: [
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${cartProv.totalItemCount} ${cartProv.totalItemCount == 1 ? 'ITEM' : 'ITEMS'} ADDED',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.primary),
                        ),
                        Text(
                          Formatters.formatCurrency(cartProv.grandTotal),
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                        ),
                      ],
                    ),
                    const Spacer(),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      icon: const Icon(Icons.shopping_bag_outlined, size: 18),
                      label: const Text('View Cart', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
                      onPressed: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(builder: (_) => const CartScreen()),
                        );
                      },
                    ),
                  ],
                ),
              ),
            )
          : null,
    );
  }

  Widget _buildPremvatiClosedView(BuildContext context, MenuProvider menuProv, BranchProvider branchProv) {
    final branch = branchProv.selectedBranch;
    final statusMsg = menuProv.statusMessage ?? branch?.closedReason ?? 'Operating meal slot hours have ended.';
    final nextSlot = branch?.nextMealSlotName ?? menuProv.operatingStatus?['nextSlotName'] ?? 'Next Service';
    final nextSlotTime = branch?.nextMealSlotTime ?? menuProv.operatingStatus?['nextSlotTime'] ?? 'soon';

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.red.shade100, width: 1.5),
        boxShadow: [
          BoxShadow(
            color: Colors.red.withOpacity(0.06),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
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
                  style: TextStyle(
                    color: Colors.red,
                    fontSize: 12,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 0.8,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Premvati is Closed',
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
          // Next Service Box
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [Colors.orange.shade50, Colors.amber.shade50],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: Colors.orange.shade200),
            ),
            child: Row(
              children: [
                const Icon(Icons.restaurant, color: Colors.deepOrange, size: 24),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Next Ordering Service',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.deepOrange),
                      ),
                      Text(
                        '$nextSlot opens at $nextSlotTime',
                        style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: Colors.black87),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          const Divider(),
          const SizedBox(height: 12),
          const Text(
            'Daily Meal Service Schedule',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
          ),
          const SizedBox(height: 10),
          _buildMealSlotScheduleRow('Breakfast', '07:00 AM - 11:00 AM', Icons.wb_sunny_outlined),
          const SizedBox(height: 6),
          _buildMealSlotScheduleRow('Lunch', '11:30 AM - 03:30 PM', Icons.lunch_dining_outlined),
          const SizedBox(height: 6),
          _buildMealSlotScheduleRow('Snacks', '04:00 PM - 06:30 PM', Icons.coffee_outlined),
          const SizedBox(height: 6),
          _buildMealSlotScheduleRow('Dinner', '07:00 PM - 10:30 PM', Icons.dinner_dining_outlined),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: Colors.grey.shade100,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              children: [
                Icon(Icons.info_outline, size: 16, color: Colors.grey.shade600),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Dishes are not displayed for order creation while Premvati is closed.',
                    style: TextStyle(fontSize: 11, color: Colors.grey.shade700),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMealSlotScheduleRow(String title, String timing, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Icon(icon, size: 16, color: AppColors.primary),
          const SizedBox(width: 10),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
          const Spacer(),
          Text(timing, style: TextStyle(color: Colors.grey.shade700, fontSize: 12, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}
