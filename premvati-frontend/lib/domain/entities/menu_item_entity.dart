class MenuItemAddOn {
  final String? id;
  final String name;
  final double price;
  final int quantity;
  final bool isRequired;

  const MenuItemAddOn({
    this.id,
    required this.name,
    required this.price,
    this.quantity = 1,
    this.isRequired = false,
  });
}

class MenuItemEntity {
  final String id;
  final String name;
  final String description;
  final String category;
  final double price;
  final String? branchId;
  final bool isFarali;
  final List<String> mealSlots;
  final bool isAvailable; // Out of stock (86) toggle
  final String imageUrl;
  final String dietaryType;
  final int preparationTimeMinutes;
  final List<MenuItemAddOn> addOns;
  final double rating;
  final bool isMealSlotActive;
  final String? mealSlotReason;

  const MenuItemEntity({
    required this.id,
    required this.name,
    required this.description,
    required this.category,
    required this.price,
    this.branchId,
    required this.isFarali,
    required this.mealSlots,
    required this.isAvailable,
    required this.imageUrl,
    this.dietaryType = 'VEG',
    this.preparationTimeMinutes = 15,
    this.addOns = const [],
    this.rating = 4.8,
    this.isMealSlotActive = true,
    this.mealSlotReason,
  });

  MenuItemEntity copyWith({
    bool? isAvailable,
    bool? isMealSlotActive,
    String? mealSlotReason,
  }) {
    return MenuItemEntity(
      id: id,
      name: name,
      description: description,
      category: category,
      price: price,
      branchId: branchId,
      isFarali: isFarali,
      mealSlots: mealSlots,
      isAvailable: isAvailable ?? this.isAvailable,
      imageUrl: imageUrl,
      dietaryType: dietaryType,
      preparationTimeMinutes: preparationTimeMinutes,
      addOns: addOns,
      rating: rating,
      isMealSlotActive: isMealSlotActive ?? this.isMealSlotActive,
      mealSlotReason: mealSlotReason ?? this.mealSlotReason,
    );
  }
}
