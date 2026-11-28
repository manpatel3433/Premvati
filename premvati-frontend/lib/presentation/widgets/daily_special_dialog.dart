import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../domain/entities/menu_item_entity.dart';
import '../state/cart_provider.dart';
import '../state/menu_provider.dart';
import '../screens/customer/cart_screen.dart';

class DailySpecialDialog extends StatefulWidget {
  final Map<String, dynamic> offer;
  final VoidCallback? onClaim;

  const DailySpecialDialog({
    super.key,
    required this.offer,
    this.onClaim,
  });

  static Future<void> showIfEligible(BuildContext context, Map<String, dynamic> offer, {bool force = false}) async {
    if (!force) {
      final prefs = await SharedPreferences.getInstance();
      final todayStr = DateTime.now().toIso8601String().split('T')[0];
      final lastShown = prefs.getString('premvati_daily_offer_shown_date');
      if (lastShown == todayStr) {
        return; // Already shown today
      }
      await prefs.setString('premvati_daily_offer_shown_date', todayStr);
    }

    if (!context.mounted) return;
    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (dialogCtx) => DailySpecialDialog(
        offer: offer,
      ),
    );
  }

  static Future<void> claimOfferAndGoToCart(BuildContext context, Map<String, dynamic> offer) async {
    // 1. Dismiss the dialog safely (single pop)
    Navigator.of(context, rootNavigator: true).pop();

    final menuProv = Provider.of<MenuProvider>(context, listen: false);
    final cartProv = Provider.of<CartProvider>(context, listen: false);

    // 2. Identify featured dish from active branch menu
    final featuredName = (offer['featuredDish'] ?? '').toString().trim();
    MenuItemEntity? matchedDish;

    final pool = menuProv.rawAllItems.isNotEmpty ? menuProv.rawAllItems : menuProv.items;
    if (featuredName.isNotEmpty && pool.isNotEmpty) {
      final fLower = featuredName.toLowerCase();
      // First try exact or substring match
      for (final item in pool) {
        final iname = item.name.toLowerCase();
        if (iname.contains(fLower) || fLower.contains(iname)) {
          matchedDish = item;
          break;
        }
      }

      // Fallback keyword matching
      if (matchedDish == null) {
        for (final item in pool) {
          final iname = item.name.toLowerCase();
          if (fLower.contains('thali') && iname.contains('thali')) { matchedDish = item; break; }
          if (fLower.contains('chas') && (iname.contains('chas') || iname.contains('buttermilk'))) { matchedDish = item; break; }
          if (fLower.contains('khichdi') && iname.contains('khichdi')) { matchedDish = item; break; }
          if (fLower.contains('khaman') && (iname.contains('khaman') || iname.contains('dhokla'))) { matchedDish = item; break; }
          if (fLower.contains('mohanthal') && iname.contains('mohanthal')) { matchedDish = item; break; }
          if (fLower.contains('kaju') && iname.contains('kaju')) { matchedDish = item; break; }
          if (fLower.contains('sabudana') && iname.contains('sabudana')) { matchedDish = item; break; }
          if (fLower.contains('handvo') && iname.contains('handvo')) { matchedDish = item; break; }
        }
      }
    }

    if (matchedDish == null && pool.isNotEmpty) {
      matchedDish = pool.first;
    }

    // 3. Add to cart if found
    if (matchedDish != null) {
      cartProv.addItem(matchedDish);
    }

    // 4. Auto apply promo code
    final couponCode = (offer['couponCode'] ?? '').toString().trim();
    if (couponCode.isNotEmpty) {
      await cartProv.applyCoupon(couponCode);
    }

    // 5. Navigate to CartScreen
    if (context.mounted) {
      Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => const CartScreen()),
      );
    }
  }

  @override
  State<DailySpecialDialog> createState() => _DailySpecialDialogState();
}

class _DailySpecialDialogState extends State<DailySpecialDialog> {
  bool _copied = false;
  bool _isClaiming = false;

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
    } else if (clean.contains('khaman') || clean.contains('dhokla')) {
      return 'assets/images/dishes/khaman_dhokla.jpg';
    } else if (clean.contains('thali')) {
      return 'assets/images/dishes/gujarati_thali.jpg';
    } else if (clean.contains('handvo')) {
      return 'assets/images/dishes/handvo.jpg';
    } else if (clean.contains('kaju')) {
      return 'assets/images/dishes/kaju_curry.jpg';
    } else if (clean.contains('mohanthal')) {
      return 'assets/images/dishes/mohanthal.jpg';
    } else if (clean.contains('sabudana khichdi')) {
      return 'assets/images/dishes/sabudana_khichdi.jpg';
    } else if (clean.contains('vada')) {
      return 'assets/images/dishes/sabudana_vada.jpg';
    } else if (clean.contains('pattice')) {
      return 'assets/images/dishes/farali_pattice.jpg';
    } else if (clean.contains('kheer') || clean.contains('moraiya')) {
      return 'assets/images/dishes/moraiya_kheer.jpg';
    } else if (clean.contains('khichdi') || clean.contains('kadhi')) {
      return 'assets/images/dishes/vagharli_khichdi_kadhi.jpg';
    }
    return 'assets/images/premvati_logo.png';
  }

  Widget _resolveDishImage(String? url, {String? dishName}) {
    String? resolvedUrl = url?.trim();

    // If url is empty or fallback, cross-reference with active dishes added via cashier dashboard
    if ((resolvedUrl == null || resolvedUrl.isEmpty) && dishName != null && dishName.isNotEmpty) {
      try {
        final menuProv = Provider.of<MenuProvider>(context, listen: false);
        final pool = menuProv.rawAllItems.isNotEmpty ? menuProv.rawAllItems : menuProv.items;
        final dLower = dishName.toLowerCase();
        for (final item in pool) {
          if (item.name.toLowerCase().contains(dLower) || dLower.contains(item.name.toLowerCase())) {
            if (item.imageUrl.isNotEmpty) {
              resolvedUrl = item.imageUrl.trim();
              break;
            }
          }
        }
      } catch (_) {}
    }

    final fallbackAsset = _fallbackAssetForName(dishName ?? '');

    if (resolvedUrl != null && resolvedUrl.isNotEmpty) {
      if (resolvedUrl.startsWith('assets/')) {
        return Image.asset(
          resolvedUrl,
          fit: BoxFit.cover,
          height: 160,
          width: double.infinity,
          errorBuilder: (_, __, ___) => Image.asset(
            fallbackAsset,
            height: 160,
            width: double.infinity,
            fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
          ),
        );
      }
      if (resolvedUrl.startsWith('/uploads/dishes/')) {
        final fn = resolvedUrl.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(fn)) {
          return Image.asset(_bundledDishAssets[fn]!, fit: BoxFit.cover, height: 160, width: double.infinity);
        }
      }
      final fullUrl = (resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://'))
          ? resolvedUrl
          : '${AppConstants.defaultSocketUrl}${resolvedUrl.startsWith('/') ? '' : '/'}$resolvedUrl';
      return Image.network(
        fullUrl,
        fit: BoxFit.cover,
        height: 160,
        width: double.infinity,
        errorBuilder: (_, __, ___) => Image.asset(
          fallbackAsset,
          height: 160,
          width: double.infinity,
          fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
        ),
      );
    }

    return Image.asset(
      fallbackAsset,
      height: 160,
      width: double.infinity,
      fit: fallbackAsset.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
    );
  }

  @override
  Widget build(BuildContext context) {
    final offer = widget.offer;
    final dayName = offer['dayName'] ?? 'Today';
    final title = offer['title'] ?? 'Today\'s Special Offer';
    final tagline = offer['tagline'] ?? 'Sattvic Pure Dining';
    final discountHighlight = offer['discountHighlight'] ?? 'SPECIAL OFFER';
    final couponCode = offer['couponCode'] ?? 'PREMVATI15';
    final description = offer['description'] ?? 'Enjoy special discounts on our authentic sattvic dishes!';
    final imageUrl = offer['imageUrl']?.toString();
    final badge = offer['badge'] ?? 'TODAY\'S SPECIAL';

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      elevation: 16,
      clipBehavior: Clip.antiAlias,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 420),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Festive Gradient Top Banner with Close Button
              Stack(
                children: [
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.fromLTRB(16, 20, 16, 16),
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        colors: [Color(0xFF8B1E0F), Color(0xFFC0392B), Color(0xFFD35400)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                    ),
                    child: Column(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                          decoration: BoxDecoration(
                            color: Colors.amber.shade400,
                            borderRadius: BorderRadius.circular(20),
                            boxShadow: const [
                              BoxShadow(color: Colors.black26, blurRadius: 4, offset: Offset(0, 2)),
                            ],
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.stars_rounded, size: 14, color: Color(0xFF8B1E0F)),
                              const SizedBox(width: 4),
                              Text(
                                '$badge • $dayName'.toUpperCase(),
                                style: const TextStyle(
                                  color: Color(0xFF8B1E0F),
                                  fontWeight: FontWeight.w900,
                                  fontSize: 11,
                                  letterSpacing: 0.5,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 10),
                        Text(
                          title,
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                            shadows: [Shadow(color: Colors.black38, blurRadius: 4)],
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          tagline,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: Colors.amber.shade200,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Positioned(
                    top: 8,
                    right: 8,
                    child: IconButton(
                      icon: const CircleAvatar(
                        radius: 14,
                        backgroundColor: Colors.black38,
                        child: Icon(Icons.close, size: 16, color: Colors.white),
                      ),
                      onPressed: () => Navigator.of(context, rootNavigator: true).pop(),
                    ),
                  ),
                ],
              ),

              // Dish Image Graphic
              _resolveDishImage(imageUrl, dishName: offer['featuredDish']?.toString()),

              // Offer Details Content
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 20),
                child: Column(
                  children: [
                    // Big Discount Highlight Badge
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFBF4ED),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.primaryLight.withOpacity(0.4)),
                      ),
                      child: Text(
                        discountHighlight,
                        style: const TextStyle(
                          color: AppColors.primary,
                          fontSize: 16,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.8,
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Description
                    Text(
                      description,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 13,
                        color: Color(0xFF4A4A4A),
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Promo Code Box with 1-Click Copy
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      decoration: BoxDecoration(
                        color: Colors.grey.shade50,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.amber.shade400, width: 1.5, style: BorderStyle.solid),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.local_offer, color: AppColors.primary, size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('USE PROMO CODE', style: TextStyle(fontSize: 10, color: Colors.grey, fontWeight: FontWeight.bold)),
                                Text(
                                  couponCode,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w900,
                                    color: AppColors.primary,
                                    letterSpacing: 1.2,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: _copied ? AppColors.pureVegGreen : AppColors.primary,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              elevation: 0,
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            ),
                            icon: Icon(_copied ? Icons.check : Icons.copy, size: 14),
                            label: Text(_copied ? 'Copied!' : 'Copy', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                            onPressed: () {
                              Clipboard.setData(ClipboardData(text: couponCode));
                              setState(() => _copied = true);
                              Future.delayed(const Duration(seconds: 2), () {
                                if (mounted) setState(() => _copied = false);
                              });
                            },
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Primary Action Button: Adds Featured Dish, Auto-Applies Coupon & Goes to Cart
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          elevation: 3,
                        ),
                        onPressed: _isClaiming
                            ? null
                            : () async {
                                setState(() => _isClaiming = true);
                                if (widget.onClaim != null) {
                                  widget.onClaim!();
                                } else {
                                  await DailySpecialDialog.claimOfferAndGoToCart(context, widget.offer);
                                }
                              },
                        child: _isClaiming
                            ? const SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                              )
                            : const Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.shopping_bag_outlined, size: 18),
                                  SizedBox(width: 8),
                                  Text(
                                    'Order Now & Use Offer',
                                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                                  ),
                                ],
                              ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Terms: Valid for today only on active Premvati dishes.',
                      style: TextStyle(fontSize: 10, color: Colors.grey.shade500),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
