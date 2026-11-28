import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class DietaryBadge extends StatelessWidget {
  final bool isFarali;
  final bool compact;

  const DietaryBadge({
    super.key,
    required this.isFarali,
    this.compact = false,
  });

  @override
  Widget build(BuildContext context) {
    if (isFarali) {
      return Container(
        padding: EdgeInsets.symmetric(horizontal: compact ? 6 : 8, vertical: compact ? 2 : 4),
        decoration: BoxDecoration(
          color: AppColors.faraliSaffronLight,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: AppColors.faraliSaffron, width: 1),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.wb_sunny_rounded, size: 12, color: AppColors.faraliSaffron),
            const SizedBox(width: 4),
            Text(
              'FARALI',
              style: TextStyle(
                color: AppColors.faraliSaffron,
                fontSize: compact ? 10 : 11,
                fontWeight: FontWeight.w800,
                letterSpacing: 0.5,
              ),
            ),
          ],
        ),
      );
    }

    // Classic Indian Pure Veg Symbol: Square with Circle
    return Container(
      padding: EdgeInsets.symmetric(horizontal: compact ? 6 : 8, vertical: compact ? 2 : 4),
      decoration: BoxDecoration(
        color: AppColors.pureVegGreenLight,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: AppColors.pureVegGreen, width: 1),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 12,
            height: 12,
            decoration: BoxDecoration(
              border: Border.all(color: AppColors.pureVegGreen, width: 1.5),
              borderRadius: BorderRadius.circular(3),
            ),
            child: Center(
              child: Container(
                width: 6,
                height: 6,
                decoration: const BoxDecoration(
                  color: AppColors.pureVegGreen,
                  shape: BoxShape.circle,
                ),
              ),
            ),
          ),
          const SizedBox(width: 4),
          Text(
            'PURE VEG',
            style: TextStyle(
              color: AppColors.pureVegGreen,
              fontSize: compact ? 10 : 11,
              fontWeight: FontWeight.w800,
              letterSpacing: 0.5,
            ),
          ),
        ],
      ),
    );
  }
}
