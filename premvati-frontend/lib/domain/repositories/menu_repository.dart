import '../entities/menu_item_entity.dart';

abstract class IMenuRepository {
  Future<Map<String, dynamic>> getBranchMenu(
    String branchId, {
    String? category,
    String? search,
    bool includeAll = false,
  });
  Future<List<String>> getCategories(String? branchId);
  Future<MenuItemEntity> toggleAvailability(String itemId, bool isAvailable);
  Future<MenuItemEntity> createMenuItem(Map<String, dynamic> itemData);
  Future<MenuItemEntity> updateMenuItem(String itemId, Map<String, dynamic> itemData);
  Future<void> deleteMenuItem(String itemId);
}
