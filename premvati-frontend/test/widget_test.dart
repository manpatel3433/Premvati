import 'package:flutter_test/flutter_test.dart';
import 'package:premvati_frontend/main.dart';

void main() {
  testWidgets('Premvati app smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const PremvatiApp());
    expect(find.byType(PremvatiApp), findsOneWidget);
  });
}
