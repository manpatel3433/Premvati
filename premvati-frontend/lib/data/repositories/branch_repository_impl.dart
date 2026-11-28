import '../../core/network/api_client.dart';
import '../../domain/entities/branch_entity.dart';
import '../../domain/repositories/branch_repository.dart';
import '../dtos/branch_dto.dart';

class BranchRepositoryImpl implements IBranchRepository {
  final ApiClient _apiClient = ApiClient();

  @override
  Future<List<BranchEntity>> getBranches({String? city, bool? isActive}) async {
    final query = <String, String>{};
    if (city != null && city.isNotEmpty) query['city'] = city;
    if (isActive != null) query['isActive'] = isActive.toString();

    final response = await _apiClient.get('/branches', queryParams: query, requiresAuth: false);
    final branches = <BranchEntity>[];
    if (response['branches'] is List) {
      for (var b in response['branches']) {
        branches.add(BranchDto.fromJson(b));
      }
    }
    return branches;
  }

  @override
  Future<List<String>> getCities() async {
    final response = await _apiClient.get('/branches/cities', requiresAuth: false);
    final cities = <String>[];
    if (response['cities'] is List) {
      for (var c in response['cities']) {
        cities.add(c.toString());
      }
    }
    return cities;
  }

  @override
  Future<BranchEntity> getBranchById(String id) async {
    final response = await _apiClient.get('/branches/$id', requiresAuth: false);
    return BranchDto.fromJson(response['branch']);
  }

  @override
  Future<BranchEntity?> findNearestBranch(double lng, double lat) async {
    try {
      final response = await _apiClient.get(
        '/branches/nearest',
        queryParams: {'lng': lng.toString(), 'lat': lat.toString()},
        requiresAuth: false,
      );
      if (response['branch'] != null) {
        return BranchDto.fromJson(response['branch']);
      }
    } catch (_) {}
    return null;
  }

  @override
  Future<BranchEntity> toggleFarali(String branchId, bool isFastingFaraliActive) async {
    final response = await _apiClient.patch(
      '/branches/$branchId/farali',
      body: {'isFastingFaraliActive': isFastingFaraliActive},
    );
    return BranchDto.fromJson(response['branch']);
  }

  @override
  Future<BranchEntity> updateFloorSettings(
    String branchId, {
    bool? hasFloors,
    int? floorCount,
    List<Map<String, dynamic>>? floors,
    int? totalTables,
  }) async {
    final payload = <String, dynamic>{};
    if (hasFloors != null) payload['hasFloors'] = hasFloors;
    if (floorCount != null) payload['floorCount'] = floorCount;
    if (floors != null) payload['floors'] = floors;
    if (totalTables != null) payload['totalTables'] = totalTables;

    final response = await _apiClient.patch(
      '/branches/$branchId/floor-settings',
      body: payload,
    );
    return BranchDto.fromJson(response['branch']);
  }

  @override
  Future<BranchEntity> createBranch(Map<String, dynamic> branchData) async {
    final response = await _apiClient.post('/branches', body: branchData);
    return BranchDto.fromJson(response['branch']);
  }

  @override
  Future<BranchEntity> updateBranch(String id, Map<String, dynamic> branchData) async {
    final response = await _apiClient.put('/branches/$id', body: branchData);
    return BranchDto.fromJson(response['branch']);
  }

  @override
  Future<void> deleteBranch(String id) async {
    await _apiClient.delete('/branches/$id');
  }
}
