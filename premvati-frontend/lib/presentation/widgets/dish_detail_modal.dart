import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/formatters.dart';
import '../../domain/entities/menu_item_entity.dart';
import 'dietary_badge.dart';

class DishDetailModal extends StatefulWidget {
  final MenuItemEntity item;
  final Function(MenuItemEntity item, List<MenuItemAddOn> selectedAddOns, String instructions) onAddToCart;

  const DishDetailModal({
    super.key,
    required this.item,
    required this.onAddToCart,
  });

  @override
  State<DishDetailModal> createState() => _DishDetailModalState();
}

class _DishDetailModalState extends State<DishDetailModal> {
  final Map<String, int> _selectedAddOnQtys = {};
  final TextEditingController _notesController = TextEditingController();
  int _itemQuantity = 1;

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

  Widget _buildHeroImage(String url, String itemName) {
    final trimmed = url.trim();

    if (trimmed.isNotEmpty) {
      if (trimmed.startsWith('assets/')) {
        return Image.asset(
          trimmed,
          fit: BoxFit.cover,
          width: double.infinity,
          height: 210,
          errorBuilder: (_, __, ___) => _buildFallbackHero(itemName),
        );
      }

      if (trimmed.startsWith('/uploads/dishes/')) {
        final filename = trimmed.replaceFirst('/uploads/dishes/', '');
        if (_bundledDishAssets.containsKey(filename)) {
          return Image.asset(
            _bundledDishAssets[filename]!,
            fit: BoxFit.cover,
            width: double.infinity,
            height: 210,
            errorBuilder: (_, __, ___) => _buildFallbackHero(itemName),
          );
        }
      }

      final fullUrl = (trimmed.startsWith('http://') || trimmed.startsWith('https://'))
          ? trimmed
          : '${AppConstants.defaultSocketUrl}${trimmed.startsWith('/') ? '' : '/'}$trimmed';

      return Image.network(
        fullUrl,
        fit: BoxFit.cover,
        width: double.infinity,
        height: 210,
        errorBuilder: (_, __, ___) => _buildFallbackHero(itemName),
      );
    }

    return _buildFallbackHero(itemName);
  }

  Widget _buildFallbackHero(String itemName) {
    final assetPath = _fallbackAssetForName(itemName);
    return Image.asset(
      assetPath,
      fit: assetPath.contains('premvati_logo') ? BoxFit.contain : BoxFit.cover,
      width: double.infinity,
      height: 210,
      errorBuilder: (_, __, ___) => Container(
        height: 210,
        color: const Color(0xFFFBF4ED),
        child: const Center(
          child: Icon(Icons.restaurant, color: AppColors.primary, size: 48),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  double get unitPrice {
    double total = widget.item.price;
    for (var a in widget.item.addOns) {
      final qty = _selectedAddOnQtys[a.name] ?? 0;
      total += a.price * qty;
    }
    return total;
  }

  double get grandTotal => unitPrice * _itemQuantity;

  @override
  Widget build(BuildContext context) {
    final bool isOrderable = widget.item.isAvailable && widget.item.isMealSlotActive;

    return Container(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.90,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: [
          // Drag Handle & Close Button Row
          Container(
            padding: const EdgeInsets.fromLTRB(20, 10, 12, 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, size: 22),
                  onPressed: () => Navigator.pop(context),
                  tooltip: 'Close',
                ),
              ],
            ),
          ),

          // Scrollable Body
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Full Dish Image with Badge Overlay
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: Stack(
                      children: [
                        _buildHeroImage(widget.item.imageUrl, widget.item.name),
                        Positioned(
                          top: 12,
                          left: 12,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: widget.item.isFarali ? AppColors.faraliSaffron : AppColors.pureVegGreen,
                              borderRadius: BorderRadius.circular(20),
                              boxShadow: const [
                                BoxShadow(color: Colors.black26, blurRadius: 4, offset: Offset(0, 2)),
                              ],
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  widget.item.isFarali ? Icons.wb_sunny : Icons.eco,
                                  color: Colors.white,
                                  size: 14,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  widget.item.isFarali ? 'FARALI / FASTING' : '100% PURE SATTVIC',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    letterSpacing: 0.5,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Title, Category & Price Row
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              widget.item.name,
                              style: const TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                                color: AppColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFBF4ED),
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(color: AppColors.primaryLight.withOpacity(0.3)),
                              ),
                              child: Text(
                                widget.item.category,
                                style: const TextStyle(
                                  color: AppColors.primary,
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            Formatters.formatCurrency(widget.item.price),
                            style: const TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w800,
                              color: AppColors.primary,
                            ),
                          ),
                          const Text(
                            '(incl. taxes)',
                            style: TextStyle(fontSize: 10, color: Colors.grey),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // Quick Attributes Chips
                  Row(
                    children: [
                      if (widget.item.rating > 0) ...[
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(
                            color: Colors.amber.shade50,
                            borderRadius: BorderRadius.circular(6),
                            border: Border.all(color: Colors.amber.shade200),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.star, size: 14, color: Colors.amber),
                              const SizedBox(width: 4),
                              Text(
                                '${widget.item.rating.toStringAsFixed(1)} (120+ ratings)',
                                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.black87),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                      ],
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade100,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.timer_outlined, size: 14, color: AppColors.textTertiary),
                            const SizedBox(width: 4),
                            Text(
                              '${widget.item.preparationTimeMinutes} mins prep',
                              style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),

                  // Full Food Description Section
                  const SizedBox(height: 16),
                  const Text(
                    'About this Dish',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    widget.item.description.isNotEmpty
                        ? widget.item.description
                        : 'Authentic Swaminarayan preparation crafted with high-grade farm fresh ingredients, pure spices, and traditional recipes.',
                    style: const TextStyle(
                      fontSize: 14,
                      color: Color(0xFF4A4A4A),
                      height: 1.45,
                    ),
                  ),

                  // Sattvic Purity Assurance Card
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFBF8F3),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: const Color(0xFFE8DCCB)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Row(
                          children: [
                            Icon(Icons.verified, color: AppColors.pureVegGreen, size: 18),
                            SizedBox(width: 6),
                            Text(
                              'Premvati Sattvic Assurance',
                              style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          '• Strictly NO onion, garlic, or root vegetables\n'
                          '• Prepared in pure groundnut oil / pure desi ghee\n'
                          '• Seasoned with pure rock salt (Sendha Namak)',
                          style: TextStyle(fontSize: 12, color: Color(0xFF555555), height: 1.4),
                        ),
                        if (widget.item.isFarali) ...[
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.faraliSaffronLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              '☀️ Ekadashi & Fasting Approved: Made with pure Sabudana, Moraiyo & Rock Salt.',
                              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.faraliSaffron),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),

                  // Add-Ons Section (if any)
                  if (widget.item.addOns.isNotEmpty) ...[
                    const SizedBox(height: 18),
                    const Text(
                      'Customise Your Dish (Add-ons)',
                      style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 8),
                    ...widget.item.addOns.map((addon) {
                      final qty = _selectedAddOnQtys[addon.name] ?? 0;
                      return Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(
                          color: qty > 0 ? const Color(0xFFFBF4ED) : Colors.grey.shade50,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: qty > 0 ? AppColors.primary : Colors.grey.shade200),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(addon.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                                  Text('+ ${Formatters.formatCurrency(addon.price)}', style: const TextStyle(color: AppColors.primary, fontSize: 12, fontWeight: FontWeight.bold)),
                                ],
                              ),
                            ),
                            if (qty == 0)
                              OutlinedButton(
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: AppColors.primary,
                                  side: const BorderSide(color: AppColors.primary),
                                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                                  minimumSize: Size.zero,
                                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                ),
                                onPressed: () {
                                  setState(() {
                                    _selectedAddOnQtys[addon.name] = 1;
                                  });
                                },
                                child: const Text('Add', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                              )
                            else
                              Row(
                                children: [
                                  IconButton(
                                    icon: const Icon(Icons.remove_circle_outline, color: AppColors.primary, size: 20),
                                    onPressed: () {
                                      setState(() {
                                        if (qty > 1) {
                                          _selectedAddOnQtys[addon.name] = qty - 1;
                                        } else {
                                          _selectedAddOnQtys.remove(addon.name);
                                        }
                                      });
                                    },
                                  ),
                                  Text('$qty', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                  IconButton(
                                    icon: const Icon(Icons.add_circle, color: AppColors.primary, size: 20),
                                    onPressed: () {
                                      setState(() {
                                        _selectedAddOnQtys[addon.name] = qty + 1;
                                      });
                                    },
                                  ),
                                ],
                              ),
                          ],
                        ),
                      );
                    }),
                  ],

                  // Special Cooking Instructions
                  const SizedBox(height: 16),
                  const Text(
                    'Special Cooking Instructions (Optional)',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: 6),
                  TextField(
                    controller: _notesController,
                    maxLines: 2,
                    decoration: InputDecoration(
                      hintText: 'e.g. Less spicy, extra lemon, serve very chilled...',
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                      contentPadding: const EdgeInsets.all(12),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Bottom Action Bar: Quantity & Add to Cart
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              boxShadow: [
                BoxShadow(color: Colors.black.withOpacity(0.06), blurRadius: 8, offset: const Offset(0, -3)),
              ],
            ),
            child: Row(
              children: [
                // Quantity counter
                Container(
                  decoration: BoxDecoration(
                    color: Colors.grey.shade100,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.grey.shade300),
                  ),
                  child: Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove, size: 18),
                        onPressed: _itemQuantity > 1 ? () => setState(() => _itemQuantity--) : null,
                      ),
                      Text(
                        '$_itemQuantity',
                        style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                      ),
                      IconButton(
                        icon: const Icon(Icons.add, size: 18),
                        onPressed: () => setState(() => _itemQuantity++),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 14),

                // Big Add Button
                Expanded(
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: isOrderable ? AppColors.primary : Colors.grey,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      elevation: 2,
                    ),
                    onPressed: isOrderable
                        ? () {
                            final List<MenuItemAddOn> chosenAddOns = [];
                            for (var a in widget.item.addOns) {
                              final q = _selectedAddOnQtys[a.name] ?? 0;
                              if (q > 0) {
                                chosenAddOns.add(MenuItemAddOn(
                                  id: a.id,
                                  name: a.name,
                                  price: a.price,
                                  quantity: q,
                                  isRequired: a.isRequired,
                                ));
                              }
                            }

                            for (int i = 0; i < _itemQuantity; i++) {
                              widget.onAddToCart(
                                widget.item,
                                chosenAddOns,
                                _notesController.text.trim(),
                              );
                            }

                            Navigator.pop(context);
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('✅ Added $_itemQuantity x "${widget.item.name}" to cart!'),
                                duration: const Duration(seconds: 2),
                                backgroundColor: AppColors.pureVegGreen,
                              ),
                            );
                          }
                        : null,
                    child: Text(
                      isOrderable ? 'Add to Cart • ${Formatters.formatCurrency(grandTotal)}' : 'Currently Unavailable',
                      style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

