import 'package:dio/dio.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart';

Future<void> main() async {
  final requests = <RequestOptions>[];
  final dio = Dio(BaseOptions(baseUrl: 'https://api.example.test/api/v1'));
  dio.interceptors.add(InterceptorsWrapper(onRequest: (options, handler) {
    requests.add(options);
    handler.reject(
        DioException(requestOptions: options, type: DioExceptionType.cancel));
  }));
  final api = VendorProductAnalyticsApi(dio, standardSerializers);
  Future<void> capture(Future<Object?> call) async {
    try {
      await call;
      throw StateError('The synthetic interceptor must cancel every request.');
    } on DioException catch (error) {
      if (error.type != DioExceptionType.cancel) rethrow;
    }
  }

  const listing = '019c6e27-e55b-73d1-87d8-4e01f1f75043';
  await capture(
      api.getVendorProductAnalytics(allTime: true, sort: 'orders', page: 2));
  await capture(
      api.getVendorProductAnalyticsDetail(listingId: listing, allTime: true));
  await capture(api.getVendorProductAnalytics(days: 90));
  if (requests.length != 3)
    throw StateError('Expected three analytics requests.');
  for (final request in requests.take(2)) {
    if (request.queryParameters['all_time'].toString() != 'true' ||
        ['days', 'from', 'to'].any(request.queryParameters.containsKey)) {
      throw StateError(
          'All must send all_time=true without a generated date limit.');
    }
  }
  if (requests.first.queryParameters['sort'] != 'orders' ||
      requests.first.queryParameters['page'].toString() != '2' ||
      !requests[1].path.endsWith('/listings/$listing') ||
      requests.last.queryParameters['days'].toString() != '90') {
    throw StateError(
        'Analytics must retain sort, pagination, listing scope and numeric periods.');
  }
  dio.close();
  print('Dart All product analytics transport checks passed (3 requests).');
}
