import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync as writeFileOnce, renameSync } from "node:fs";
import { join, resolve } from "node:path";
import { normalizeDartPrimitiveSerializer } from "./normalize-dart-primitive-serializer.mjs";

// Windows indexers can temporarily map recently generated files. Replace the
// normalized output atomically instead of truncating a mapped file in place.
function writeFileSync(path, contents) {
  try { writeFileOnce(path, contents); }
  catch (error) {
    if (!['UNKNOWN', 'EBUSY', 'EPERM'].includes(error.code)) throw error;
    const temporary = `${path}.normalize-tmp`;
    writeFileOnce(temporary, contents);
    try { renameSync(temporary, path); }
    finally { if (existsSync(temporary)) unlinkSync(temporary); }
  }
}

const generator = join(
  process.cwd(),
  "node_modules",
  "@openapitools",
  "openapi-generator-cli",
  "main.js",
);
const generations = [
  [
    "generate",
    "--minimal-update",
    "-i", "openapi.yaml",
    "-g", "typescript-fetch",
    "-o", "generated/typescript",
    "--additional-properties", "npmName=@materyalph/api-client-ts",
    "--additional-properties", "supportsES6=true",
    "--additional-properties", "typescriptThreePlus=true",
  ],
  [
    "generate",
    "--minimal-update",
    "-i", "openapi.yaml",
    "-g", "dart-dio",
    "-o", "generated/dart",
    "--additional-properties", "pubName=materyalph_api_client",
    "--additional-properties", "pubVersion=1.0.0",
  ],
];
const repositoryOwnedDartTests = new Set();

for (const args of generations) {
  const outputFlag = args.indexOf("-o");
  const output = resolve(process.cwd(), args[outputFlag + 1]);
  const generatedRoot = resolve(process.cwd(), "generated");
  if (output !== generatedRoot && !output.startsWith(`${generatedRoot}\\`) && !output.startsWith(`${generatedRoot}/`)) {
    throw new Error(`Refusing to manage an output outside ${generatedRoot}`);
  }
  const manifest = join(output, ".openapi-generator", "FILES");
  const previousFiles = existsSync(manifest)
    ? new Set(readFileSync(manifest, "utf8").split(/\r?\n/u).filter(Boolean))
    : new Set();

  // Generator test scaffolds are skipped when they already exist, which makes
  // its FILES manifest depend on the previous run. Regenerate them consistently.
  const testDirectory = join(output, "test");
  if (existsSync(testDirectory)) {
    for (const entry of readdirSync(testDirectory)) {
      if (entry.endsWith(".dart") && !repositoryOwnedDartTests.has(`test/${entry}`)) {
        unlinkSync(join(testDirectory, entry));
      }
    }
  }

  const result = spawnSync(process.execPath, [generator, ...args], {
    cwd: process.cwd(),
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  const currentFiles = existsSync(manifest)
    ? new Set(readFileSync(manifest, "utf8").split(/\r?\n/u).filter(Boolean))
    : new Set();
  if (existsSync(join(output, ".openapi-generator-ignore"))) {
    currentFiles.add(".openapi-generator-ignore");
  }
  for (const relativePath of repositoryOwnedDartTests) {
    if (existsSync(join(output, relativePath))) currentFiles.add(relativePath);
  }
  writeFileSync(manifest, `${[...currentFiles].sort().join("\n")}\n`);
  // Normalize generator-owned text at the source of generation, never by hand.
  for (const relativePath of currentFiles) {
    if (!/\.(md|ts|dart|json|yaml|yml)$/u.test(relativePath)) continue;
    const generatedPath = resolve(output, relativePath);
    if (!generatedPath.startsWith(`${output}\\`) && !generatedPath.startsWith(`${output}/`)) {
      throw new Error("Generated manifest contains a path outside its output directory");
    }
    if (!existsSync(generatedPath)) continue;
    const originalContents = readFileSync(generatedPath, "utf8");
    let contents = originalContents;
    if (relativePath.endsWith(".dart") && relativePath.startsWith("lib/")) {
      if (relativePath === "lib/src/serializers.dart") {
        // dart-dio emits decimal enum wires as strings. Discovery ratings are
        // OpenAPI numbers; preserve the enum API but encode/decode numeric JSON.
        const ratingModel = readFileSync(resolve(output, "lib/src/model/discovery_search_request.dart"), "utf8");
        const ratingMembers = [...ratingModel.matchAll(/@BuiltValueEnumConst\(wireName: r'(-?\d+\.\d+)'\)\s+static const DiscoverySearchRequestDirectoryMinRatingEnum (\w+)/gu)];
        if (ratingMembers.length === 0) throw new Error("Directory rating enum normalization did not match generated members");
        const ratingValues = ratingMembers.map(([, value, member]) => `        DiscoverySearchRequestDirectoryMinRatingEnum.${member}: ${value},`).join("\n");
        contents = contents.replace('      ..add(const DateSerializer())', `      ..add(_NumericEnumSerializer<DiscoverySearchRequestDirectoryMinRatingEnum>({\n${ratingValues}\n      }))\n      ..add(const DateSerializer())`);
        contents += `
// Generated normalization for the numeric Directory minimum-rating enum.
class _NumericEnumSerializer<T> implements PrimitiveSerializer<T> {
  const _NumericEnumSerializer(this.values);

  final Map<T, num> values;

  @override
  Iterable<Type> get types => [T];

  @override
  String get wireName => T.toString();

  @override
  Object serialize(Serializers serializers, T object,
      {FullType specifiedType = FullType.unspecified}) {
    final value = values[object];
    if (value == null) throw ArgumentError('Invalid numeric enum value');
    return value;
  }

  @override
  T deserialize(Serializers serializers, Object serialized,
      {FullType specifiedType = FullType.unspecified}) {
    if (serialized is num) {
      for (final entry in values.entries) {
        if (entry.value == serialized) return entry.key;
      }
    }
    throw ArgumentError('Invalid numeric enum value');
  }
}
`;
        // dart-dio represents boolean const schemas as singleton EnumClass
        // values, but built_value's default enum serializer uses string wires.
        // Keep the generated public types and strict const validation while
        // registering serializers that read/write actual JSON booleans.
        const booleanConstants = [];
        for (const modelPath of currentFiles) {
          if (!/^lib\/src\/model\/.*\.dart$/u.test(modelPath)) continue;
          const model = readFileSync(resolve(output, modelPath), "utf8");
          const pattern = /class (\w+) extends EnumClass \{\s+@BuiltValueEnumConst\(wireName: r'(true|false)'\)\s+static const \1 (true_|false_) = [^;]+;\s+static Serializer<\1>/gu;
          for (const [, type, wire, member] of model.matchAll(pattern)) {
            booleanConstants.push(`      ..add(_BooleanConstSerializer<${type}>(${type}.${member}, ${wire}))`);
          }
        }
        if (booleanConstants.length > 0) {
          contents = contents.replace('      ..add(const DateSerializer())', `${booleanConstants.join("\n")}\n      ..add(const DateSerializer())`);
          contents += `
// Generated normalization for OpenAPI boolean const schemas.
class _BooleanConstSerializer<T> implements PrimitiveSerializer<T> {
  const _BooleanConstSerializer(this.value, this.wireValue);

  final T value;
  final bool wireValue;

  @override
  Iterable<Type> get types => [T];

  @override
  String get wireName => T.toString();

  @override
  Object serialize(Serializers serializers, T object,
      {FullType specifiedType = FullType.unspecified}) {
    if (object != value) throw ArgumentError('Invalid boolean constant');
    return wireValue;
  }

  @override
  T deserialize(Serializers serializers, Object serialized,
      {FullType specifiedType = FullType.unspecified}) {
    if (serialized is! bool || serialized != wireValue) {
      throw ArgumentError('Invalid boolean constant');
    }
    return value;
  }
}
`;
        }
      }
      // PHP requires bracketed multipart array keys for both values and uploads.
      if (["lib/src/api/buyer_reviews_api.dart", "lib/src/api/support_api.dart", "lib/src/api/buyer_disputes_api.dart", "lib/src/api/vendor_disputes_api.dart"].includes(relativePath)) {
        contents = contents.replaceAll("r'files': files.toList(),", "r'files[]': files.toList(),");
      }
      if (["lib/src/api/buyer_disputes_api.dart", "lib/src/api/vendor_disputes_api.dart"].includes(relativePath)) {
        contents = contents.replaceAll("r'affected_line_ids': encodeFormParameter", "r'affected_line_ids[]': encodeFormParameter");
      }
      if (relativePath === "lib/src/api/vendor_fulfillment_api.dart") {
        contents = contents.replace("r'additional_photos': additionalPhotos.toList(),", "r'additional_photos[]': additionalPhotos.toList(),");
      }
      // Nullable inline objects use nested built_value builders. dart-dio
      // currently assigns the deserialized value to the builder field directly.
      const nestedFields = {
        "lib/src/model/support_ticket_list_response.dart": ["meta"],
        "lib/src/model/support_entry_list_response.dart": ["meta"],
        "lib/src/model/support_handler_list_response.dart": ["meta"],
        "lib/src/model/support_entry.dart": ["details"],
        "lib/src/model/vendor_setup_draft.dart": ["delivery"],
        "lib/src/model/vendor_onboarding_snapshot.dart": ["setup"],
        "lib/src/model/vendor_verification_submit.dart": ["draft"],
        "lib/src/model/vendor_verification_draft.dart": ["legalIdentity", "taxProfile", "classification"],
        "lib/src/model/catalog_listing_summary_list_envelope.dart": ["meta"],
        "lib/src/model/geo_filter_options_envelope.dart": ["meta"],
        "lib/src/model/geo_demand.dart": ["columnPagination"],
        "lib/src/model/inventory_ledger_envelope.dart": ["meta"],
        "lib/src/model/inventory_movement_list_envelope.dart": ["meta"],
        "lib/src/model/fleet_vehicle_list_envelope.dart": ["meta"],
        "lib/src/model/order_list_envelope.dart": ["meta"],
        "lib/src/model/delivery_workspace_page.dart": ["meta"],
        "lib/src/model/directory_buyer_list_envelope.dart": ["meta"],
        "lib/src/model/directory_vendor_list_envelope.dart": ["meta"],
        "lib/src/model/directory_review_list_envelope.dart": ["meta"],
        "lib/src/model/directory_listing_list_envelope.dart": ["meta"],
      }[relativePath] ?? [];
      for (const field of nestedFields) {
        contents = contents.replace(`result.${field} = valueDes;`, `result.${field} = valueDes.toBuilder();`);
      }
      // The generator leaves raw nested maps in serializer builder factories.
      contents = contents.replaceAll('MapBuilder<String, BuiltMap>()', 'MapBuilder<String, BuiltMap<String, JsonObject>>()');
      if (relativePath.startsWith("lib/src/model/")) {
        contents = normalizeDartPrimitiveSerializer(contents);
      }
      // dart-dio emits imports for error responses and flattened allOf models
      // even when its generated implementation never references those types.
      const body = contents.replace(/^import .*;\r?\n/gmu, "");
      const retainedImports = new Set();
      contents = contents.replace(/^import '([^']+)';\r?\n/gmu, (line, uri) => {
        if (retainedImports.has(uri)) return "";
        let symbol;
        if (uri === "package:built_collection/built_collection.dart" && !/\b(?:BuiltList|BuiltMap|BuiltSet|BuiltListMultimap|BuiltSetMultimap|ListBuilder|MapBuilder|SetBuilder)\b/u.test(body)) return "";
        if (uri === "package:built_value/json_object.dart") symbol = "JsonObject";
        if (uri.startsWith("package:materyalph_api_client/src/model/")) {
          const importedPath = join(output, "lib", uri.slice("package:materyalph_api_client/".length));
          if (existsSync(importedPath)) symbol = readFileSync(importedPath, "utf8").match(/\bclass\s+(\w+)/u)?.[1];
        }
        if (symbol && !new RegExp(`\\b${symbol}\\b`, "u").test(body)) return "";
        retainedImports.add(uri);
        return line;
      });
    }
    if (["src/apis/BuyerReviewsApi.ts", "src/apis/SupportApi.ts", "src/apis/BuyerDisputesApi.ts", "src/apis/VendorDisputesApi.ts"].includes(relativePath)) {
      contents = contents.replaceAll("formParams.append('files', element as any);", "formParams.append('files[]', element as any);");
    }
    if (["src/apis/BuyerDisputesApi.ts", "src/apis/VendorDisputesApi.ts"].includes(relativePath)) {
      contents = contents.replaceAll(
        "formParams.append('affected_line_ids', requestParameters['affectedLineIds']!.join(runtime.COLLECTION_FORMATS[\"csv\"]));",
        "requestParameters['affectedLineIds']!.forEach((element) => {\n                formParams.append('affected_line_ids[]', element);\n            });",
      );
    }
    if (relativePath === "src/apis/VendorFulfillmentApi.ts") {
      contents = contents.replace("formParams.append('additional_photos', element as any);", "formParams.append('additional_photos[]', element as any);");
    }
    const normalized = contents.replace(/[\t ]+$/gmu, "").replace(relativePath === "lib/src/model/vendor_setup_complete.dart" ? /(?:\r?\n){2,}$/u : /$^/u, "\n");
    if (normalized !== originalContents) writeFileSync(generatedPath, normalized);
  }
  for (const relativePath of previousFiles) {
    if (currentFiles.has(relativePath)) continue;
    const stalePath = resolve(output, relativePath);
    if (stalePath.startsWith(`${output}\\`) || stalePath.startsWith(`${output}/`)) {
      if (existsSync(stalePath)) unlinkSync(stalePath);
    }
  }

  const dartModelDirectory = join(output, "lib", "src", "model");
  if (existsSync(dartModelDirectory)) {
    for (const entry of readdirSync(dartModelDirectory)) {
      if (!entry.endsWith(".g.dart")) continue;
      const source = join(dartModelDirectory, entry.replace(/\.g\.dart$/u, ".dart"));
      if (!existsSync(source)) unlinkSync(join(dartModelDirectory, entry));
    }
  }

  const dartTestDirectory = join(output, "test");
  if (existsSync(dartTestDirectory)) {
    for (const entry of readdirSync(dartTestDirectory)) {
      const relativePath = `test/${entry}`;
      if (entry.endsWith(".dart") && !currentFiles.has(relativePath)) {
        unlinkSync(join(dartTestDirectory, entry));
      }
    }
  }

  const legacyGeneratorBackup = join(output, ".openapi-generator", "lib");
  if (existsSync(legacyGeneratorBackup)) {
    rmSync(legacyGeneratorBackup, { recursive: true, force: true });
  }
}
