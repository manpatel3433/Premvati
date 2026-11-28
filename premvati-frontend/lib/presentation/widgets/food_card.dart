import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/formatters.dart';
import '../../domain/entities/menu_item_entity.dart';
import 'dietary_badge.dart';
import 'add_on_modal.dart';
import 'dish_detail_modal.dart';

class FoodCard extends StatelessWidget {
  final MenuItemEntity item;
  final Function(MenuItemEntity item, List<MenuItemAddOn> addOns, String instructions) onAddToCart;

  const FoodCard({
    super.key,
    required this.item,
    required this.onAddToCart,
  });

  void _showDishDetail(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => DishDetailModal(
        item: item,
        onAddToCart: onAddToCart,
      ),
    );
  }

  void _showAddModal(BuildContext context) {
    if (item.addOns.isNotEmpty) {
      _showDishDetail(context);
    } else {
      onAddToCart(item, [], '');
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('✅ Added "${item.name}" to cart'),
          duration: const Duration(seconds: 1),
          backgroundColor: AppColors.pureVegGreen,
        ),
      );
    }
  }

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
    } else if (clean.contains('kheer')) {
      return 'assets/images/dishes/moraiya_kheer.jpg';
    } else if (clean.contains('khichdi') || clean.contains('kadhi')) {
      return 'assets/images/dishes/vagharli_khichdi_kadhi.jpg';
    }
    return 'assets/images/premvati_logo.png';
  }

  ImageProvider _resolveDishImage(String url, String itemName) {
    final trimmed = url.trim();

    // 1. If explicit image URL or path is present, use it!
    if (trimmed.isNotEmpty) {
      if (trimmed.startsWith('assets/')) {
        return AssetImage(trimmed);
      }
      if (trimmed.startsWith('/uploads/dishes/')) {
        final filename = trimmed.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(filename)) {
          return AssetImage(_bundledDishAssets[filename]!);
        }
      }
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return NetworkImage(trimmed);
      }
      return NetworkImage('${AppConstants.defaultSocketUrl}${trimmed.startsWith('/') ? '' : '/'}$trimmed');
    }

    // 2. Only if url is empty, fallback to dish name matching
    return AssetImage(_fallbackAssetForName(itemName));
  }

  Widget _buildDishImageWidget(String url, String itemName) {
    final trimmed = url.trim();

    if (trimmed.isNotEmpty) {
      if (trimmed.startsWith('assets/')) {
        return Image.asset(
          trimmed,
          fit: BoxFit.cover,
          width: 105,
          height: 95,
          errorBuilder: (_, __, ___) => _buildFallbackWidget(itemName),
        );
      }

      if (trimmed.startsWith('/uploads/dishes/')) {
        final filename = trimmed.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(filename)) {
          return Image.asset(
            _bundledDishAssets[filename]!,
            fit: BoxFit.cover,
            width: 105,
            height: 95,
            errorBuilder: (_, __, ___) => _buildFallbackWidget(itemName),
          );
        }
      }

      final fullUrl = (trimmed.startsWith('http://') || trimmed.startsWith('https://'))
          ? trimmed
          : '${AppConstants.defaultSocketUrl}${trimmed.startsWith('/') ? '' : '/'}$trimmed';

      return Image.network(
        fullUrl,
        fit: BoxFit.cover,
        width: 105,
        height: 95,
        errorBuilder: (_, __, ___) => _buildFallbackWidget(itemName),
      );
    }

    return _buildFallbackWidget(itemName);
  }

  Widget _buildFallbackWidget(String itemName) {
    final assetPath = _fallbackAssetForName(itemName);
    return Image.asset(
      assetPath,
      fit: assetPath.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
      width: 105,
      height: 95,
      errorBuilder: (_, __, ___) => Container(
        width: 105,
        height: 95,
        color: const Color(0xFFFBF4ED),
        child: const Icon(Icons.restaurant, color: AppColors.primary, size: 28),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final bool isOrderable = item.isAvailable && item.isMealSlotActive;

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider, width: 1),
        boxShadow: const [
          BoxShadow(
            color: Color(0x08000000),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(16),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () => _showDishDetail(context),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Left Info Details (Name, Price, Badges, Prep Time)
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          DietaryBadge(isFarali: item.isFarali, compact: true),
                          if (item.rating > 0) ...[
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: Colors.amber.shade50,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(Icons.star, size: 12, color: Colors.amber),
                                  const SizedBox(width: 2),
                                  Text(
                                    item.rating.toStringAsFixed(1),
                                    style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.black87),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        item.name,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        Formatters.formatCurrency(item.price),
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.primary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Row(
                        children: [
                          const Icon(Icons.timer_outlined, size: 12, color: AppColors.textTertiary),
                          const SizedBox(width: 4),
                          Text(
                            '${item.preparationTimeMinutes} mins',
                            style: const TextStyle(fontSize: 11, color: AppColors.textTertiary),
                          ),
                          if (item.addOns.isNotEmpty) ...[
                            const SizedBox(width: 8),
                            const Text('• Customisable', style: TextStyle(fontSize: 11, color: AppColors.primary, fontWeight: FontWeight.w500)),
                          ],
                        ],
                      ),
                      // Out of stock or meal slot cutoff banner
                      if (!item.isAvailable) ...[
                        const SizedBox(height: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.red.shade50,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Text(
                            'OUT OF STOCK',
                            style: TextStyle(color: Colors.red, fontSize: 10, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ] else if (!item.isMealSlotActive) ...[
                        const SizedBox(height: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.orange.shade50,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            item.mealSlotReason ?? 'Outside Ordering Hours',
                            style: const TextStyle(color: Colors.deepOrange, fontSize: 10, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                // Right Image & Add Button
                SizedBox(
                  width: 105,
                  height: 114,
                  child: Stack(
                    alignment: Alignment.topCenter,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Container(
                          width: 105,
                          height: 95,
                          color: Colors.grey.shade100,
                          child: _buildDishImageWidget(item.imageUrl, item.name),
                        ),
                      ),
                      Positioned(
                        bottom: 0,
                        child: isOrderable
                            ? ElevatedButton(
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: Colors.white,
                                  foregroundColor: AppColors.primary,
                                  elevation: 2,
                                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 6),
                                  side: const BorderSide(color: AppColors.primary, width: 1.5),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                ),
                                onPressed: () => _showAddModal(context),
                                child: const Text(
                                  'ADD',
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: 0.5,
                                  ),
                                ),
                              )
                            : Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: Colors.grey.shade300,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: const Text(
                                  'Unavailable',
                                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54),
                                ),
                              ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
