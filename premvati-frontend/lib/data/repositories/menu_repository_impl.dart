import '../../core/network/api_client.dart';
import '../../domain/entities/menu_item_entity.dart';
import '../../domain/repositories/menu_repository.dart';
import '../dtos/menu_item_dto.dart';

class MenuRepositoryImpl implements IMenuRepository {
  final ApiClient _apiClient = ApiClient();

  @override
  Future<Map<String, dynamic>> getBranchMenu(
    String branchId, {
    String? category,
    String? search,
    bool includeAll = false,
  }) async {
    final query = <String, String>{};
    if (category != null && category.isNotEmpty && category != 'All') {
      query['category'] = category;
    }
    if (search != null && search.isNotEmpty) {
      query['search'] = search;
    }
    if (includeAll) {
      query['all'] = 'true';
    }

    final response = await _apiClient.get(
      '/menu/branch/$branchId',
      queryParams: query,
      requiresAuth: false,
    );

    final items = <MenuItemEntity>[];
    if (response['items'] is List) {
      for (var item in response['items']) {
        items.add(MenuItemDto.fromJson(item));
      }
    }

    return {
      'currentTime': response['currentTime']?.toString() ?? '',
      'isOpen': response['isOpen'] != false,
      'operatingStatus': response['operatingStatus'],
      'statusMessage': response['statusMessage']?.toString(),
      'isFastingFaraliActive': response['isFastingFaraliActive'] == true,
      'items': items,
    };
  }

  @override
  Future<List<String>> getCategories(String? branchId) async {
    final query = <String, String>{};
    if (branchId != null) query['branchId'] = branchId;

    final response = await _apiClient.get('/menu/categories', queryParams: query, requiresAuth: false);
    final list = <String>['All'];
    if (response['categories'] is List) {
      for (var c in response['categories']) {
        list.add(c.toString());
      }
    }
    return list;
  }

  @override
  Future<MenuItemEntity> toggleAvailability(String itemId, bool isAvailable) async {
    final response = await _apiClient.patch(
      '/menu/items/$itemId/availability',
      body: {'isAvailable': isAvailable},
    );
    return MenuItemDto.fromJson(response['item']);
  }

  @override
  Future<MenuItemEntity> createMenuItem(Map<String, dynamic> itemData) async {
    final response = await _apiClient.post('/menu/items', body: itemData);
    return MenuItemDto.fromJson(response['item']);
  }

  @override
  Future<MenuItemEntity> updateMenuItem(String itemId, Map<String, dynamic> itemData) async {
    final response = await _apiClient.put('/menu/items/$itemId', body: itemData);
    return MenuItemDto.fromJson(response['item']);
  }

  @override
  Future<void> deleteMenuItem(String itemId) async {
    await _apiClient.delete('/menu/items/$itemId');
  }
}
