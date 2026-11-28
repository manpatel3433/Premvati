import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/formatters.dart';
import '../../domain/entities/menu_item_entity.dart';
import 'dietary_badge.dart';

class AddOnModal extends StatefulWidget {
  final MenuItemEntity item;
  final Function(List<MenuItemAddOn> selectedAddOns, String instructions) onAddToCart;

  const AddOnModal({
    super.key,
    required this.item,
    required this.onAddToCart,
  });

  @override
  State<AddOnModal> createState() => _AddOnModalState();
}

class _AddOnModalState extends State<AddOnModal> {
  // Map of Add-on to its selected quantity
  final Map<String, int> _quantities = {};
  final TextEditingController _notesController = TextEditingController();

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  double get currentTotal {
    double total = widget.item.price;
    for (var a in widget.item.addOns) {
      final qty = _quantities[a.name] ?? 0;
      total += a.price * qty;
    }
    return total;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.88,
      ),
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        left: 20,
        right: 20,
        top: 20,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
              DietaryBadge(isFarali: widget.item.isFarali),
              const Spacer(),
              IconButton(
                icon: const Icon(Icons.close),
                onPressed: () => Navigator.pop(context),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            widget.item.name,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          Text(
            Formatters.formatCurrency(widget.item.price),
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: AppColors.primary,
            ),
          ),
          if (widget.item.addOns.isNotEmpty) ...[
            const SizedBox(height: 16),
            const Text(
              'Custom Add-ons & Accompaniments',
              style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            const Text(
              'Use + and - to select quantity for each extra item',
              style: TextStyle(fontSize: 11, color: Colors.grey),
            ),
            const SizedBox(height: 10),
            ...widget.item.addOns.map((addOn) {
              final qty = _quantities[addOn.name] ?? 0;
              final isSelected = qty > 0;

              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: isSelected ? Colors.orange.shade50 : Colors.grey.shade50,
                  borderRadius: BorderRadius.circular(12),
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
                              fontSize: 14,
                              fontWeight: isSelected ? FontWeight.bold : FontWeight.w600,
                              color: isSelected ? AppColors.primary : Colors.black87,
                            ),
                          ),
                          Text(
                            '+${Formatters.formatCurrency(addOn.price)} each',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: Colors.green.shade700,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (isSelected)
                      Text(
                        '+${Formatters.formatCurrency(addOn.price * qty)}',
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primaryDark,
                        ),
                      ),
                    const SizedBox(width: 8),
                    // Quantity Stepper with Minus and Plus (No checkboxes!)
                    Container(
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: Colors.grey.shade300),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          InkWell(
                            onTap: qty > 0
                                ? () {
                                    setState(() {
                                      if (qty > 1) {
                                        _quantities[addOn.name] = qty - 1;
                                      } else {
                                        _quantities.remove(addOn.name);
                                      }
                                    });
                                  }
                                : null,
                            borderRadius: const BorderRadius.horizontal(left: Radius.circular(8)),
                            child: Padding(
                              padding: const EdgeInsets.all(6),
                              child: Icon(
                                Icons.remove,
                                size: 18,
                                color: qty > 0 ? AppColors.primary : Colors.grey.shade400,
                              ),
                            ),
                          ),
                          Container(
                            constraints: const BoxConstraints(minWidth: 28),
                            alignment: Alignment.center,
                            child: Text(
                              '$qty',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                                color: isSelected ? AppColors.primary : Colors.grey,
                              ),
                            ),
                          ),
                          InkWell(
                            onTap: () {
                              setState(() {
                                _quantities[addOn.name] = qty + 1;
                              });
                            },
                            borderRadius: const BorderRadius.horizontal(right: Radius.circular(8)),
                            child: Padding(
                              padding: const EdgeInsets.all(6),
                              child: const Icon(Icons.add, size: 18, color: AppColors.primary),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }),
          ],
          const SizedBox(height: 12),
          const Text(
            'Special Cooking Instructions (Optional)',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 6),
          TextField(
            controller: _notesController,
            decoration: const InputDecoration(
              hintText: 'e.g., Less spicy, extra crisp, sweet dal...',
              contentPadding: EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: () {
                final selectedList = <MenuItemAddOn>[];
                for (var a in widget.item.addOns) {
                  final qty = _quantities[a.name] ?? 0;
                  if (qty > 0) {
                    selectedList.add(
                      MenuItemAddOn(
                        id: a.id,
                        name: a.name,
                        price: a.price,
                        quantity: qty,
                        isRequired: a.isRequired,
                      ),
                    );
                  }
                }
                widget.onAddToCart(selectedList, _notesController.text.trim());
                Navigator.pop(context);
              },
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Add Item • ${Formatters.formatCurrency(currentTotal)}'),
                  const Icon(Icons.arrow_forward_rounded, size: 18),
                ],
              ),
            ),
          ),
        ],
      ),
    ),
  );
  }
}
