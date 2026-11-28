import '../../domain/entities/menu_item_entity.dart';

class MenuItemDto extends MenuItemEntity {
  const MenuItemDto({
    required super.id,
    required super.name,
    required super.description,
    required super.category,
    required super.price,
    super.branchId,
    required super.isFarali,
    required super.mealSlots,
    required super.isAvailable,
    required super.imageUrl,
    super.dietaryType = 'VEG',
    super.preparationTimeMinutes = 15,
    super.addOns = const [],
    super.rating = 4.8,
    super.isMealSlotActive = true,
    super.mealSlotReason,
  });

  factory MenuItemDto.fromJson(Map<String, dynamic> json) {
    final addOnsList = <MenuItemAddOn>[];
    if (json['addOns'] is List) {
      for (var a in json['addOns']) {
        if (a is Map) {
          addOnsList.add(
            MenuItemAddOn(
              id: a['_id']?.toString() ?? a['id']?.toString(),
              name: a['name']?.toString() ?? '',
              price: (a['price'] as num?)?.toDouble() ?? 0.0,
              quantity: (a['quantity'] as num?)?.toInt() ?? 1,
              isRequired: a['isRequired'] == true,
            ),
          );
        }
      }
    }

    final slots = <String>[];
    if (json['mealSlots'] is List) {
      for (var s in json['mealSlots']) {
        slots.add(s.toString());
      }
    }

    return MenuItemDto(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      category: json['category']?.toString() ?? 'Specialties',
      price: (json['price'] as num?)?.toDouble() ?? 0.0,
      branchId: json['branchId']?.toString(),
      isFarali: json['isFarali'] == true,
      mealSlots: slots,
      isAvailable: json['isAvailable'] != false,
      imageUrl: json['imageUrl']?.toString() ?? '',
      dietaryType: json['dietaryType']?.toString() ?? 'VEG',
      preparationTimeMinutes: (json['preparationTimeMinutes'] as num?)?.toInt() ?? 15,
      addOns: addOnsList,
      rating: (json['rating'] as num?)?.toDouble() ?? 4.8,
      isMealSlotActive: json['isMealSlotActive'] != false,
      mealSlotReason: json['mealSlotReason']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'category': category,
      'price': price,
      'branchId': branchId,
      'isFarali': isFarali,
      'mealSlots': mealSlots,
      'isAvailable': isAvailable,
      'imageUrl': imageUrl,
      'preparationTimeMinutes': preparationTimeMinutes,
      'addOns': addOns.map((a) => {'name': a.name, 'price': a.price, 'isRequired': a.isRequired}).toList(),
    };
  }
}
