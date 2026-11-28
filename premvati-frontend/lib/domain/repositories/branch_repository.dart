import '../entities/branch_entity.dart';

abstract class IBranchRepository {
  Future<List<BranchEntity>> getBranches({String? city, bool? isActive});
  Future<List<String>> getCities();
  Future<BranchEntity> getBranchById(String id);
  Future<BranchEntity?> findNearestBranch(double lng, double lat);
  Future<BranchEntity> toggleFarali(String branchId, bool isFastingFaraliActive);
  Future<BranchEntity> updateFloorSettings(
    String branchId, {
    bool? hasFloors,
    int? floorCount,
    List<Map<String, dynamic>>? floors,
    int? totalTables,
  });
  Future<BranchEntity> createBranch(Map<String, dynamic> branchData);
  Future<BranchEntity> updateBranch(String id, Map<String, dynamic> branchData);
  Future<void> deleteBranch(String id);
}
